import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/reports")({ component: ReportsPage });

async function exportCsv(table: string) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await supabase.from(table as any).select("*").limit(10000);
    if (error) throw error;
    if (!data || data.length === 0) { toast.info("لا توجد بيانات للتصدير."); return; }
    const headers = Object.keys(data[0]);
    const rows = data.map((r) => headers.map((h) => JSON.stringify((r as unknown as Record<string, unknown>)[h] ?? "")).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${table}-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success("تم التصدير");
  } catch (e) {
    toast.error("فشل التصدير: " + (e as Error).message);
  }
}

const REPORTS = [
  { table: "call_logs", title: "مكالمات مركز الاتصالات" },
  { table: "nps_after_year_responses", title: "ردود NPS بعد عام" },
  { table: "nps_new_responses", title: "ردود NPS العملاء الجدد" },
  { table: "maintenance_tickets", title: "طلبات الصيانة" },
  { table: "zendesk_tickets", title: "تذاكر Zendesk" },
];

function ReportsPage() {
  return (
    <>
      <PageHeader title="التقارير" subtitle="تصدير البيانات وجدولة التقارير الدورية" />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {REPORTS.map((r) => (
          <Card key={r.table}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                {r.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" onClick={() => exportCsv(r.table)} className="gap-2">
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button size="sm" variant="outline" disabled className="gap-2">
                <Calendar className="h-4 w-4" /> جدولة
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
