import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Phone, PhoneIncoming, MessageSquare, AlertOctagon, Users, Clock } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { ImportWizardButton, EmptyData } from "@/components/import-wizard";
import { supabase } from "@/integrations/supabase/client";
import { fmt, avg } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_app/call-center")({ component: CallCenterPage });

function CallCenterPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["call_logs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("call_logs").select("*").order("call_time", { ascending: false }).limit(2000);
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = data ?? [];
  const total = rows.length;
  const answered = rows.filter((r) => r.answered).length;
  const answerRate = total ? (answered / total) * 100 : null;
  const avgRing = avg(rows.map((r) => r.ringing_seconds));
  // Sentiment-based proxies for complaints / leads / social comments
  const complaints = rows.filter((r) => (r.sentiment ?? "").toLowerCase().includes("neg")).length;
  const leads = rows.filter((r) => (r.call_activity_details ?? "").includes("lead") || (r.summary ?? "").includes("استفسار")).length;
  const social = rows.filter((r) => (r.call_activity_details ?? "").toLowerCase().includes("social")).length;

  return (
    <>
      <PageHeader
        title="مركز الاتصالات"
        subtitle="ستة مؤشرات فقط — وفق المتطلب"
        actions={
          <ImportWizardButton
            label="استيراد سجل المكالمات"
            onDone={() => qc.invalidateQueries({ queryKey: ["call_logs"] })}
            config={{
              targetTable: "call_logs",
              onConflict: "call_id,call_time",
              fieldMap: {
                call_id: "Call ID",
                call_time: "Call Time",
                from_number: "From",
                to_party: "To",
                direction: "Direction",
                status: "Status",
                ringing: "Ringing",
                talking: "Talking",
                ringing_seconds: (r) => Number(r["Ringing (s)"] ?? r["Ringing Seconds"] ?? 0) || null,
                talking_seconds: (r) => Number(r["Talking (s)"] ?? r["Talking Seconds"] ?? 0) || null,
                cost: (r) => Number(r["Cost"] ?? 0) || null,
                call_activity_details: "Call Activity Details",
                sentiment: "Sentiment",
                summary: "Summary",
                transcription: "Transcription",
                agent_name: "Agent",
                answered: (r) => /yes|true|1|answered/i.test(r["Answered"] ?? ""),
                is_inbound: (r) => /inbound|incoming/i.test(r["Direction"] ?? ""),
              },
            }}
          />
        }
      />

      <KpiGrid cols={6}>
        <KpiCard label="متوسط ثواني الرد" value={fmt.sec(avgRing)} icon={Clock} accent="gold" loading={isLoading} />
        <KpiCard label="عدد المكالمات" value={fmt.num(total)} icon={Phone} loading={isLoading} />
        <KpiCard label="معدل الرد" value={fmt.pct(answerRate)} icon={PhoneIncoming} accent="success" loading={isLoading} />
        <KpiCard label="تعليقات السوشل" value={fmt.num(social)} icon={MessageSquare} loading={isLoading} />
        <KpiCard label="الشكاوي" value={fmt.num(complaints)} icon={AlertOctagon} accent="danger" loading={isLoading} />
        <KpiCard label="العملاء المحتملون" value={fmt.num(leads)} icon={Users} accent="gold" loading={isLoading} />
      </KpiGrid>

      <Card>
        <CardHeader><CardTitle>أحدث المكالمات</CardTitle></CardHeader>
        <CardContent>
          {rows.length === 0 ? <EmptyData /> : (
            <div className="overflow-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs">
                  <tr>
                    <th className="px-3 py-2 text-start">الوقت</th>
                    <th className="px-3 py-2 text-start">من</th>
                    <th className="px-3 py-2 text-start">إلى</th>
                    <th className="px-3 py-2 text-start">الاتجاه</th>
                    <th className="px-3 py-2 text-start">الحالة</th>
                    <th className="px-3 py-2 text-start">ثواني الرد</th>
                    <th className="px-3 py-2 text-start">الموظف</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 50).map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2">{fmt.date(r.call_time)}</td>
                      <td className="px-3 py-2 font-mono text-xs">{r.from_number}</td>
                      <td className="px-3 py-2 font-mono text-xs">{r.to_party}</td>
                      <td className="px-3 py-2">{r.direction}</td>
                      <td className="px-3 py-2">{r.status}</td>
                      <td className="px-3 py-2 tabular-nums">{r.ringing_seconds ?? "—"}</td>
                      <td className="px-3 py-2">{r.agent_name ?? "—"}</td>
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
