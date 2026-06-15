import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  Ticket, CheckCircle2, XCircle, Plus, FolderOpen, Clock, Pause, RotateCw, RefreshCw, MailX, Timer, Smile,
} from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { ImportWizardButton, EmptyData } from "@/components/import-wizard";
import { supabase } from "@/integrations/supabase/client";
import { fmt, avg } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_app/zendesk")({ component: ZendeskPage });

function classify(subject: string | null | undefined): { cat: string; src: string } {
  const s = (subject ?? "").toLowerCase();
  if (/maintenan|صيان|leak|تسريب|broken|كسر/.test(s)) return { cat: "Maintenance", src: "keyword" };
  if (/payment|دفع|invoice|فاتور|سداد/.test(s)) return { cat: "Payments", src: "keyword" };
  if (/delivery|تسليم/.test(s)) return { cat: "Delivery", src: "keyword" };
  if (/complaint|شكو|سيئ/.test(s)) return { cat: "Complaint", src: "keyword" };
  if (/inquir|استفسار|سؤال/.test(s)) return { cat: "Inquiry", src: "keyword" };
  return { cat: "Other", src: "keyword" };
}

function ZendeskPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["zendesk_tickets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("zendesk_tickets").select("*").limit(10000);
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = data ?? [];
  const sum = (k: keyof typeof rows[number]) => rows.reduce((a, r) => a + (Number(r[k]) || 0), 0);

  const total = sum("flag_tickets") || rows.length;
  const solved = sum("flag_solved");
  const unsolved = sum("flag_unsolved");
  const newC = sum("flag_new");
  const open = sum("flag_open");
  const pending = sum("flag_pending");
  const onhold = sum("flag_onhold");
  const reassigned = sum("flag_reassigned");
  const reopened = sum("flag_reopened");
  const unreplied = sum("flag_unreplied");
  const avgFirst = avg(rows.map((r) => r.first_reply_hrs == null ? null : Number(r.first_reply_hrs)));
  const avgSat = avg(rows.map((r) => r.satisfaction_score == null ? null : Number(r.satisfaction_score)));

  const agents = useMemo(() => {
    const m = new Map<string, { name: string; total: number; solved: number; first: number[]; sat: number[] }>();
    for (const t of rows) {
      const name = t.assignee_name || "غير محدد";
      if (!m.has(name)) m.set(name, { name, total: 0, solved: 0, first: [], sat: [] });
      const e = m.get(name)!;
      e.total += Number(t.flag_tickets) || 1;
      e.solved += Number(t.flag_solved) || 0;
      if (t.first_reply_hrs != null) e.first.push(Number(t.first_reply_hrs));
      if (t.satisfaction_score != null) e.sat.push(Number(t.satisfaction_score));
    }
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [rows]);

  return (
    <>
      <PageHeader
        title="تذاكر Zendesk"
        subtitle="12 مؤشرًا + جدول الموظفين + تصنيف ذكي للتذاكر"
        actions={
          <ImportWizardButton
            label="استيراد تذاكر Zendesk"
            onDone={() => qc.invalidateQueries({ queryKey: ["zendesk_tickets"] })}
            config={{
              targetTable: "zendesk_tickets",
              onConflict: "ticket_id",
              fieldMap: {
                ticket_id: "Ticket ID",
                subject: "Subject",
                assignee_name: "Assignee Name",
                requester_name: "Requester Name",
                flag_tickets: (r) => Number(r["Tickets"] ?? 1) || 1,
                flag_solved: (r) => Number(r["Solved"] ?? 0) || 0,
                flag_unsolved: (r) => Number(r["Unsolved"] ?? 0) || 0,
                flag_new: (r) => Number(r["New"] ?? 0) || 0,
                flag_open: (r) => Number(r["Open"] ?? 0) || 0,
                flag_pending: (r) => Number(r["Pending"] ?? 0) || 0,
                flag_onhold: (r) => Number(r["On-hold"] ?? r["Onhold"] ?? 0) || 0,
                flag_reassigned: (r) => Number(r["Reassigned"] ?? 0) || 0,
                flag_reopened: (r) => Number(r["Reopened"] ?? 0) || 0,
                flag_unreplied: (r) => Number(r["Unreplied"] ?? 0) || 0,
                first_reply_hrs: (r) => Number(r["First Reply Hrs"] ?? r["First Reply"] ?? 0) || null,
                full_resolution_hrs: (r) => Number(r["Full Resolution Hrs"] ?? 0) || null,
                satisfaction_score: (r) => Number(r["Satisfaction"] ?? r["CSAT"] ?? 0) || null,
                derived_status: "Status",
                ticket_category: (r) => classify(r["Subject"]).cat,
                ticket_category_source: (r) => classify(r["Subject"]).src,
                ticket_category_confidence: () => 80,
              },
            }}
          />
        }
      />

      <KpiGrid cols={6}>
        <KpiCard label="إجمالي التذاكر" value={fmt.num(total)} icon={Ticket} accent="gold" loading={isLoading} />
        <KpiCard label="محلولة" value={fmt.num(solved)} icon={CheckCircle2} accent="success" loading={isLoading} />
        <KpiCard label="غير محلولة" value={fmt.num(unsolved)} icon={XCircle} accent="danger" loading={isLoading} />
        <KpiCard label="جديدة" value={fmt.num(newC)} icon={Plus} loading={isLoading} />
        <KpiCard label="مفتوحة" value={fmt.num(open)} icon={FolderOpen} accent="warning" loading={isLoading} />
        <KpiCard label="معلّقة" value={fmt.num(pending)} icon={Clock} loading={isLoading} />
        <KpiCard label="On-Hold" value={fmt.num(onhold)} icon={Pause} loading={isLoading} />
        <KpiCard label="معاد توزيعها" value={fmt.num(reassigned)} icon={RotateCw} loading={isLoading} />
        <KpiCard label="معاد فتحها" value={fmt.num(reopened)} icon={RefreshCw} loading={isLoading} />
        <KpiCard label="بدون رد" value={fmt.num(unreplied)} icon={MailX} accent="danger" loading={isLoading} />
        <KpiCard label="متوسط أول رد (س)" value={avgFirst == null ? "—" : avgFirst.toFixed(1)} icon={Timer} accent="gold" loading={isLoading} />
        <KpiCard label="متوسط الرضا" value={avgSat == null ? "—" : avgSat.toFixed(2)} icon={Smile} accent="success" loading={isLoading} />
      </KpiGrid>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>أداء الموظفين</CardTitle></CardHeader>
          <CardContent>
            {agents.length === 0 ? <EmptyData /> : (
              <div className="overflow-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-xs">
                    <tr>
                      <th className="px-3 py-2 text-start">الموظف</th>
                      <th className="px-3 py-2 text-start">إجمالي</th>
                      <th className="px-3 py-2 text-start">محلولة</th>
                      <th className="px-3 py-2 text-start">% الإغلاق</th>
                      <th className="px-3 py-2 text-start">أول رد (س)</th>
                      <th className="px-3 py-2 text-start">الرضا</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.slice(0, 20).map((a) => (
                      <tr key={a.name} className="border-t">
                        <td className="px-3 py-2">{a.name}</td>
                        <td className="px-3 py-2 tabular-nums">{a.total}</td>
                        <td className="px-3 py-2 tabular-nums">{a.solved}</td>
                        <td className="px-3 py-2 tabular-nums">{fmt.pct((a.solved / Math.max(a.total, 1)) * 100)}</td>
                        <td className="px-3 py-2 tabular-nums">{a.first.length ? (a.first.reduce((x,y)=>x+y,0)/a.first.length).toFixed(1) : "—"}</td>
                        <td className="px-3 py-2 tabular-nums">{a.sat.length ? (a.sat.reduce((x,y)=>x+y,0)/a.sat.length).toFixed(2) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>آخر التذاكر</CardTitle></CardHeader>
          <CardContent>
            {rows.length === 0 ? <EmptyData /> : (
              <div className="overflow-auto rounded-md border max-h-[480px]">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-xs sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-start">#</th>
                      <th className="px-3 py-2 text-start">الموضوع</th>
                      <th className="px-3 py-2 text-start">الموظف</th>
                      <th className="px-3 py-2 text-start">التصنيف</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 50).map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="px-3 py-2 font-mono text-xs">{r.ticket_id}</td>
                        <td className="px-3 py-2 max-w-[300px] truncate">{r.subject}</td>
                        <td className="px-3 py-2">{r.assignee_name ?? "—"}</td>
                        <td className="px-3 py-2"><Badge variant="secondary">{r.ticket_category ?? "—"}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
