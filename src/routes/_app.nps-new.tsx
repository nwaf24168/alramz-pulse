import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Truck, MessageCircle, Home } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { ImportWizardButton, EmptyData } from "@/components/import-wizard";
import { supabase } from "@/integrations/supabase/client";
import { fmt, calcNPS, calcCSAT } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_app/nps-new")({ component: NpsNewPage });

function NpsNewPage() {
  const qc = useQueryClient();
  const responses = useQuery({
    queryKey: ["nps_new_responses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("nps_new_responses").select("*").limit(5000);
      if (error) throw error;
      return data ?? [];
    },
  });
  const issues = useQuery({
    queryKey: ["nps_new_issues"],
    queryFn: async () => {
      const { data, error } = await supabase.from("nps_new_issues").select("id");
      if (error) throw error;
      return data ?? [];
    },
  });
  const delivered = useQuery({
    queryKey: ["nps_new_delivered_units"],
    queryFn: async () => {
      const { data, error } = await supabase.from("nps_new_delivered_units").select("id");
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = responses.data ?? [];
  const nps = calcNPS(rows.map((r) => r.nps_score));
  const csatDelivery = calcCSAT(rows.map((r) => r.csat_delivery));
  const inquiries = issues.data?.length ?? 0;
  const units = delivered.data?.length ?? 0;
  const loading = responses.isLoading || issues.isLoading || delivered.isLoading;

  return (
    <>
      <PageHeader
        title="NPS — عملاء جدد"
        subtitle="أربعة مؤشرات فقط — لا تُضاف أي كروت إضافية لهذه الصفحة"
        actions={
          <ImportWizardButton
            label="استيراد ردود NPS الجدد"
            onDone={() => qc.invalidateQueries({ queryKey: ["nps_new_responses"] })}
            config={{
              targetTable: "nps_new_responses",
              onConflict: "customer_number,unit_number,project_type,last_response_update",
              fieldMap: {
                project_type: "نوع المشروع",
                unit_number: "رقم الوحدة",
                customer_number: "رقم العميل",
                response_channel: "قناة الرد",
                employee: "الموظف",
                nps_score: (r) => Number(r["NPS"] ?? 0) || null,
                csat_delivery: (r) => Number(r["CSAT التسليم"] ?? r["التسليم"] ?? 0) || null,
                csat_maintenance: (r) => Number(r["CSAT الصيانة"] ?? 0) || null,
                comfort_notes: "ملاحظات الراحة",
                last_response_update: "آخر تحديث للرد",
              },
            }}
          />
        }
      />

      <KpiGrid cols={4}>
        <KpiCard label="NPS" value={nps == null ? "—" : nps.toFixed(1)} icon={Star} accent="gold" loading={loading} />
        <KpiCard label="CSAT التسليم" value={fmt.pct(csatDelivery)} icon={Truck} accent="success" loading={loading} />
        <KpiCard label="استفسارات العملاء الجدد" value={fmt.num(inquiries)} icon={MessageCircle} loading={loading} />
        <KpiCard label="عدد الوحدات المسلمة" value={fmt.num(units)} icon={Home} accent="gold" loading={loading} />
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
                    <th className="px-3 py-2 text-start">CSAT تسليم</th>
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
                      <td className="px-3 py-2 tabular-nums">{r.csat_delivery ?? "—"}</td>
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
