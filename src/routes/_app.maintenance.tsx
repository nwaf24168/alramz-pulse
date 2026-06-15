import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { Wrench, Clock, CheckCircle2, XCircle, Users, Star } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { ImportWizardButton, EmptyData } from "@/components/import-wizard";
import { supabase } from "@/integrations/supabase/client";
import { fmt, avg } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_app/maintenance")({ component: MaintenancePage });

function MaintenancePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["maintenance_tickets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("maintenance_tickets").select("*").order("creation_dt", { ascending: false }).limit(5000);
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = data ?? [];
  const total = rows.length;
  const open = rows.filter((t) => /open|in_progress|new|scheduled|assigned/i.test(t.status ?? "")).length;
  const closed = rows.filter((t) => /closed|resolved|solved|complete/i.test(t.status ?? "")).length;
  const cancelled = rows.filter((t) => /cancel/i.test(t.status ?? "")).length;
  const avgRating = avg(rows.map((t) => (t.service_rating != null ? Number(t.service_rating) : null)));

  const techs = useMemo(() => {
    const m = new Map<string, { name: string; total: number; closed: number; rating: number[] }>();
    for (const t of rows) {
      const name = t.assigned_professional || "—";
      if (!m.has(name)) m.set(name, { name, total: 0, closed: 0, rating: [] });
      const e = m.get(name)!;
      e.total++;
      if (/closed|resolved|solved|complete/i.test(t.status ?? "")) e.closed++;
      if (t.service_rating != null) e.rating.push(Number(t.service_rating));
    }
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [rows]);

  return (
    <>
      <PageHeader
        title="طلبات الصيانة — مركز آثار"
        actions={
          <ImportWizardButton
            label="استيراد طلبات الصيانة"
            onDone={() => qc.invalidateQueries({ queryKey: ["maintenance_tickets"] })}
            config={{
              targetTable: "maintenance_tickets",
              onConflict: "ticket_id",
              fieldMap: {
                ticket_id: "Ticket ID",
                category: "Category",
                subcategory: "Subcategory",
                type: "Type",
                unit_name: "Unit Name",
                building_name: "Building Name",
                community_name: "Community Name",
                district_name: "District Name",
                city_name: "City Name",
                creation_dt: "Creation Date",
                scheduled_dt: "Scheduled Date",
                assigned_dt: "Assigned Date",
                start_dt: "Start Date",
                closed_dt: "Closed Date",
                requested_by: "Requested By",
                requested_mobile: "Requested Mobile",
                requested_role: "Requester Role",
                assigned_by: "Assigned By",
                status: "Status",
                assigned_professional: "Assigned Professional",
                service_rating: (r) => Number(r["Service Rating"] ?? 0) || null,
                cancelled_by: "Cancelled By",
                cancellation_reason: "Cancellation Reason",
              },
            }}
          />
        }
      />

      <Tabs defaultValue="kpis">
        <TabsList>
          <TabsTrigger value="kpis">المؤشرات</TabsTrigger>
          <TabsTrigger value="tickets">الطلبات</TabsTrigger>
          <TabsTrigger value="techs">الفنيون</TabsTrigger>
        </TabsList>

        <TabsContent value="kpis" className="mt-4">
          <KpiGrid cols={6}>
            <KpiCard label="إجمالي الطلبات" value={fmt.num(total)} icon={Wrench} accent="gold" loading={isLoading} />
            <KpiCard label="مفتوحة" value={fmt.num(open)} icon={Clock} accent="warning" loading={isLoading} />
            <KpiCard label="مغلقة" value={fmt.num(closed)} icon={CheckCircle2} accent="success" loading={isLoading} />
            <KpiCard label="ملغاة" value={fmt.num(cancelled)} icon={XCircle} accent="danger" loading={isLoading} />
            <KpiCard label="عدد الفنيين" value={fmt.num(techs.length)} icon={Users} loading={isLoading} />
            <KpiCard label="متوسط التقييم" value={avgRating == null ? "—" : avgRating.toFixed(2)} icon={Star} accent="gold" loading={isLoading} />
          </KpiGrid>
        </TabsContent>

        <TabsContent value="tickets" className="mt-4">
          <Card>
            <CardHeader><CardTitle>قائمة الطلبات</CardTitle></CardHeader>
            <CardContent>
              {rows.length === 0 ? <EmptyData /> : (
                <div className="overflow-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs">
                      <tr>
                        <th className="px-3 py-2 text-start">رقم</th>
                        <th className="px-3 py-2 text-start">الفئة</th>
                        <th className="px-3 py-2 text-start">الوحدة</th>
                        <th className="px-3 py-2 text-start">المدينة</th>
                        <th className="px-3 py-2 text-start">الحالة</th>
                        <th className="px-3 py-2 text-start">الفني</th>
                        <th className="px-3 py-2 text-start">التقييم</th>
                        <th className="px-3 py-2 text-start">الإنشاء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 80).map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="px-3 py-2 font-mono text-xs">{r.ticket_id}</td>
                          <td className="px-3 py-2">{r.category ?? "—"}</td>
                          <td className="px-3 py-2">{r.unit_name ?? "—"}</td>
                          <td className="px-3 py-2">{r.city_name ?? "—"}</td>
                          <td className="px-3 py-2">{r.status ?? "—"}</td>
                          <td className="px-3 py-2">{r.assigned_professional ?? "—"}</td>
                          <td className="px-3 py-2 tabular-nums">{r.service_rating ?? "—"}</td>
                          <td className="px-3 py-2">{fmt.date(r.creation_dt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="techs" className="mt-4">
          <Card>
            <CardHeader><CardTitle>أداء الفنيين</CardTitle></CardHeader>
            <CardContent>
              {techs.length === 0 ? <EmptyData /> : (
                <div className="overflow-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs">
                      <tr>
                        <th className="px-3 py-2 text-start">الفني</th>
                        <th className="px-3 py-2 text-start">إجمالي</th>
                        <th className="px-3 py-2 text-start">مغلقة</th>
                        <th className="px-3 py-2 text-start">نسبة الإغلاق</th>
                        <th className="px-3 py-2 text-start">متوسط التقييم</th>
                      </tr>
                    </thead>
                    <tbody>
                      {techs.map((t) => (
                        <tr key={t.name} className="border-t">
                          <td className="px-3 py-2">{t.name}</td>
                          <td className="px-3 py-2 tabular-nums">{t.total}</td>
                          <td className="px-3 py-2 tabular-nums">{t.closed}</td>
                          <td className="px-3 py-2 tabular-nums">{fmt.pct((t.closed / t.total) * 100)}</td>
                          <td className="px-3 py-2 tabular-nums">{t.rating.length ? (t.rating.reduce((a,b)=>a+b,0)/t.rating.length).toFixed(2) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
