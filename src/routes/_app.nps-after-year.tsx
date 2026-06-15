import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Wrench, Building2, AlertCircle, XCircle, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { ImportWizardButton, EmptyData } from "@/components/import-wizard";
import { supabase } from "@/integrations/supabase/client";
import { fmt, calcNPS, calcCSAT } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_app/nps-after-year")({ component: NpsAfterYearPage });

function NpsAfterYearPage() {
  const qc = useQueryClient();
  const responses = useQuery({
    queryKey: ["nps_after_year_responses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("nps_after_year_responses").select("*").limit(5000);
      if (error) throw error;
      return data ?? [];
    },
  });
  const maint = useQuery({
    queryKey: ["maint_after_year_summary"],
    queryFn: async () => {
      const { data, error } = await supabase.from("maintenance_tickets").select("status").limit(20000);
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = responses.data ?? [];
  const nps = calcNPS(rows.map((r) => r.nps_score));
  const csatMaint = calcCSAT(rows.map((r) => r.csat_maintenance_speed));
  const csatFac = calcCSAT(rows.map((r) => r.csat_facilities));
  const tickets = maint.data ?? [];
  const open = tickets.filter((t) => /open|in_progress|new|scheduled/i.test(t.status ?? "")).length;
  const cancelled = tickets.filter((t) => /cancel/i.test(t.status ?? "")).length;
  const solved = tickets.filter((t) => /closed|resolved|solved|complete/i.test(t.status ?? "")).length;

  const loading = responses.isLoading || maint.isLoading;

  return (
    <>
      <PageHeader
        title="NPS — بعد عام من الاستلام"
        subtitle="ستة مؤشرات فقط — لا تُضاف أي كروت إضافية لهذه الصفحة"
        actions={
          <ImportWizardButton
            label="استيراد ردود NPS بعد عام"
            onDone={() => qc.invalidateQueries({ queryKey: ["nps_after_year_responses"] })}
            config={{
              targetTable: "nps_after_year_responses",
              onConflict: "customer_number,unit_number,project_type,last_response_update",
              fieldMap: {
                project_type: "نوع المشروع",
                unit_number: "رقم الوحدة",
                customer_number: "رقم العميل",
                response_channel: "قناة الرد",
                employee: "الموظف",
                whatsapp_resent: "إعادة الإرسال واتساب",
                last_response_update: "آخر تحديث للرد",
                nps_score: (r) => Number(r["NPS"] ?? r["nps_score"] ?? 0) || null,
                finishing_quality: (r) => Number(r["جودة التشطيب"] ?? 0) || null,
                csat_maintenance_speed: (r) => Number(r["سرعة الصيانة"] ?? r["CSAT الصيانة"] ?? 0) || null,
                contact_ease: (r) => Number(r["سهولة التواصل"] ?? 0) || null,
                csat_facilities: (r) => Number(r["CSAT المرافق"] ?? r["المرافق"] ?? 0) || null,
                improvement_notes: "ملاحظات التحسين",
              },
            }}
          />
        }
      />

      <KpiGrid cols={6}>
        <KpiCard label="NPS" value={nps == null ? "—" : `${nps.toFixed(1)}`} icon={Star} accent="gold" loading={loading} />
        <KpiCard label="CSAT الصيانة" value={fmt.pct(csatMaint)} icon={Wrench} accent="success" loading={loading} />
        <KpiCard label="CSAT المرافق" value={fmt.pct(csatFac)} icon={Building2} accent="success" loading={loading} />
        <KpiCard label="طلبات صيانة مفتوحة" value={fmt.num(open)} icon={AlertCircle} accent="warning" loading={loading} />
        <KpiCard label="طلبات ملغاة" value={fmt.num(cancelled)} icon={XCircle} accent="danger" loading={loading} />
        <KpiCard label="طلبات محلولة" value={fmt.num(solved)} icon={CheckCircle2} accent="success" loading={loading} />
      </KpiGrid>

      <Card>
        <CardHeader><CardTitle>آخر الردود</CardTitle></CardHeader>
        <CardContent>
          {rows.length === 0 ? <EmptyData /> : (
            <div className="overflow-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs">
                  <tr>
                    <th className="px-3 py-2 text-start">المشروع</th>
                    <th className="px-3 py-2 text-start">الوحدة</th>
                    <th className="px-3 py-2 text-start">NPS</th>
                    <th className="px-3 py-2 text-start">صيانة</th>
                    <th className="px-3 py-2 text-start">مرافق</th>
                    <th className="px-3 py-2 text-start">الموظف</th>
                    <th className="px-3 py-2 text-start">آخر تحديث</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 50).map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{r.project_type}</td>
                      <td className="px-3 py-2">{r.unit_number}</td>
                      <td className="px-3 py-2 tabular-nums">{r.nps_score ?? "—"}</td>
                      <td className="px-3 py-2 tabular-nums">{r.csat_maintenance_speed ?? "—"}</td>
                      <td className="px-3 py-2 tabular-nums">{r.csat_facilities ?? "—"}</td>
                      <td className="px-3 py-2">{r.employee ?? "—"}</td>
                      <td className="px-3 py-2">{fmt.date(r.last_response_update)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
