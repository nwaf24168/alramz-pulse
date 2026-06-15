import { useState } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export type FieldMap = Record<string, string | ((row: Record<string, string>) => unknown)>;

export type ImportConfig = {
  targetTable: string;
  /** Map of DB column -> CSV header name OR transform function */
  fieldMap: FieldMap;
  /** Columns forming the natural key (used for onConflict). Must match a UNIQUE constraint. */
  onConflict: string;
  /** Optional row-level pre-filter (return false to skip). */
  filter?: (row: Record<string, string>) => boolean;
};

async function hashFile(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function parseCsv(file: File): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => resolve(res.data),
      error: reject,
    });
  });
}

function applyMap(row: Record<string, string>, map: FieldMap): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [dbCol, src] of Object.entries(map)) {
    if (typeof src === "function") out[dbCol] = src(row);
    else {
      const v = row[src];
      out[dbCol] = v === "" || v == null ? null : v;
    }
  }
  return out;
}

export function ImportWizardButton({
  config,
  label = "استيراد ملف",
  onDone,
}: { config: ImportConfig; label?: string; onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<"pick" | "preview" | "running" | "done">("pick");
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ inserted: number; total: number } | null>(null);

  const reset = () => {
    setFile(null); setStep("pick"); setRows([]); setProgress(0); setResult(null);
  };

  const onPick = async (f: File) => {
    setFile(f);
    try {
      const parsed = await parseCsv(f);
      setRows(parsed);
      setStep("preview");
    } catch (e) {
      toast.error("تعذر قراءة الملف");
      console.error(e);
    }
  };

  const run = async () => {
    if (!file) return;
    setStep("running");
    try {
      const fileHash = await hashFile(file);
      const filtered = config.filter ? rows.filter(config.filter) : rows;
      const mapped = filtered.map((r) => applyMap(r, config.fieldMap));

      // Chunked upsert with onConflict to handle dedup
      const chunkSize = 500;
      let inserted = 0;
      for (let i = 0; i < mapped.length; i += chunkSize) {
        const chunk = mapped.slice(i, i + chunkSize);
        const { error, count } = await supabase
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .from(config.targetTable as any)
          .upsert(chunk, { onConflict: config.onConflict, count: "exact", ignoreDuplicates: false });
        if (error) throw error;
        inserted += count ?? chunk.length;
        setProgress(Math.round(((i + chunk.length) / mapped.length) * 100));
      }

      const { data: user } = await supabase.auth.getUser();
      await supabase.from("uploads_log").insert({
        file_name: file.name,
        file_hash: fileHash,
        target_table: config.targetTable,
        uploaded_by: user.user?.id,
        rows_total: rows.length,
        rows_inserted: inserted,
        rows_updated: 0,
        rows_skipped_duplicates: rows.length - mapped.length,
      });

      setResult({ inserted, total: rows.length });
      setStep("done");
      toast.success(`تم استيراد ${inserted} صف`);
      onDone?.();
    } catch (e) {
      console.error(e);
      toast.error("فشل الاستيراد: " + (e as Error).message);
      setStep("preview");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm" className="gap-2">
          <Upload className="h-4 w-4" /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>معالج الاستيراد — {config.targetTable}</DialogTitle>
        </DialogHeader>

        {step === "pick" && (
          <div className="space-y-3">
            <Label>اختر ملف CSV</Label>
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
            />
            <p className="text-xs text-muted-foreground">
              يستخدم Dedup تلقائي عبر مفتاح: <code>{config.onConflict}</code>
            </p>
          </div>
        )}

        {step === "preview" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
              <span>{file?.name}</span>
              <span className="text-muted-foreground">— {rows.length} صف</span>
            </div>
            <div className="rounded-md border max-h-64 overflow-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 sticky top-0">
                  <tr>{rows[0] && Object.keys(rows[0]).slice(0, 6).map((h) => (
                    <th key={h} className="px-2 py-1 text-start font-medium">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i} className="border-t">
                      {Object.keys(rows[0]).slice(0, 6).map((h) => (
                        <td key={h} className="px-2 py-1 truncate max-w-[140px]">{r[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={reset}>إلغاء</Button>
              <Button onClick={run}>تنفيذ الاستيراد</Button>
            </DialogFooter>
          </div>
        )}

        {step === "running" && (
          <div className="space-y-3 py-6">
            <p className="text-sm">جاري الاستيراد...</p>
            <Progress value={progress} />
            <p className="text-xs text-muted-foreground">{progress}%</p>
          </div>
        )}

        {step === "done" && result && (
          <div className="space-y-3 py-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <p className="font-medium">اكتمل الاستيراد</p>
            <p className="text-sm text-muted-foreground">
              تم إدراج/تحديث {result.inserted} من أصل {result.total} صف
            </p>
            <DialogFooter className="justify-center">
              <Button onClick={() => { setOpen(false); reset(); }}>تم</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function EmptyData({ message = "لا توجد بيانات بعد. ابدأ باستيراد ملف." }: { message?: string }) {
  return (
    <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
      <AlertCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
      {message}
    </div>
  );
}
