import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Phone, Star, Ticket, Wrench, TrendingUp, Activity } from "lucide-react";
import { PageHeader } from "@/components/page-shell";
import { KpiCard, KpiGrid } from "@/components/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { fmt, calcNPS, avg } from "@/lib/format";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/_app/")({ component: DashboardPage });

type Src = "all" | "calls" | "nps_ay" | "nps_new" | "maint" | "zendesk";

function DashboardPage() {
  const [src, setSrc] = useState<Src>("all");

  const q = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [calls, npsAy, npsNew, maint, zen] = await Promise.all([
        supabase.from("call_logs").select("answered,ringing_seconds").limit(20000),
        supabase.from("nps_after_year_responses").select("nps_score,csat_facilities,csat_maintenance_speed").limit(20000),
        supabase.from("nps_new_responses").select("nps_score,csat_delivery").limit(20000),
        supabase.from("maintenance_tickets").select("status,service_rating").limit(20000),
        supabase.from("zendesk_tickets").select("flag_tickets,flag_solved,first_reply_hrs,satisfaction_score,ticket_category").limit(20000),
      ]);
      return {
        calls: calls.data ?? [],
        npsAy: npsAy.data ?? [],
        npsNew: npsNew.data ?? [],
        maint: maint.data ?? [],
        zen: zen.data ?? [],
      };
    },
  });

  const d = q.data;
  const loading = q.isLoading;

  const callsTotal = d?.calls.length ?? 0;
  const answerRate = d ? (d.calls.filter((c) => c.answered).length / Math.max(d.calls.length, 1)) * 100 : null;
  const npsAyVal = d ? calcNPS(d.npsAy.map((r) => r.nps_score)) : null;
  const npsNewVal = d ? calcNPS(d.npsNew.map((r) => r.nps_score)) : null;
  const openTickets = d?.maint.filter((t) => /open|in_progress|new|scheduled/i.test(t.status ?? "")).length ?? 0;
  const zenTotal = d?.zen.reduce((a, r) => a + (Number(r.flag_tickets) || 0), 0) ?? 0;
  const zenAvgFirst = d ? avg(d.zen.map((r) => (r.first_reply_hrs == null ? null : Number(r.first_reply_hrs)))) : null;

  const catData = d
    ? Object.entries(
        d.zen.reduce<Record<string, number>>((m, r) => {
          const k = r.ticket_category ?? "Other";
          m[k] = (m[k] ?? 0) + (Number(r.flag_tickets) || 1);
          return m;
        }, {}),
      ).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <>
      <PageHeader
        title="لوحة القيادة"
        subtitle="نظرة شاملة على كل مؤشرات راحة العميل"
        actions={
          <Tabs value={src} onValueChange={(v) => setSrc(v as Src)}>
            <TabsList>
              <TabsTrigger value="all">الكل</TabsTrigger>
              <TabsTrigger value="calls">الاتصالات</TabsTrigger>
              <TabsTrigger value="nps_ay">NPS بعد عام</TabsTrigger>
              <TabsTrigger value="nps_new">NPS جدد</TabsTrigger>
              <TabsTrigger value="maint">صيانة</TabsTrigger>
              <TabsTrigger value="zendesk">Zendesk</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <KpiGrid cols={6}>
        {(src === "all" || src === "calls") && <>
          <KpiCard label="مكالمات" value={fmt.num(callsTotal)} icon={Phone} accent="gold" loading={loading} />
          <KpiCard label="معدل الرد" value={fmt.pct(answerRate)} icon={Activity} accent="success" loading={loading} />
        </>}
        {(src === "all" || src === "nps_ay") && (
          <KpiCard label="NPS بعد عام" value={npsAyVal == null ? "—" : npsAyVal.toFixed(1)} icon={Star} accent="gold" loading={loading} />
        )}
        {(src === "all" || src === "nps_new") && (
          <KpiCard label="NPS جدد" value={npsNewVal == null ? "—" : npsNewVal.toFixed(1)} icon={TrendingUp} accent="gold" loading={loading} />
        )}
        {(src === "all" || src === "maint") && (
          <KpiCard label="صيانة مفتوحة" value={fmt.num(openTickets)} icon={Wrench} accent="warning" loading={loading} />
        )}
        {(src === "all" || src === "zendesk") && <>
          <KpiCard label="Zendesk تذاكر" value={fmt.num(zenTotal)} icon={Ticket} loading={loading} />
          <KpiCard label="أول رد (س)" value={zenAvgFirst == null ? "—" : zenAvgFirst.toFixed(1)} icon={Activity} accent="success" loading={loading} />
        </>}
      </KpiGrid>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>توزيع تذاكر Zendesk حسب الفئة</CardTitle></CardHeader>
          <CardContent className="h-72">
            {catData.length === 0 ? (
              <p className="text-sm text-muted-foreground">لا توجد بيانات بعد.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>ملخص سريع</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              المنصة جاهزة لاستقبال البيانات. ابدأ بزيارة كل صفحة واستيراد ملفها لرؤية المؤشرات.
            </p>
            <ul className="list-disc pr-5 space-y-1">
              <li>مركز الاتصالات — 6 مؤشرات</li>
              <li>NPS بعد عام — 6 مؤشرات</li>
              <li>NPS جدد — 4 مؤشرات</li>
              <li>الصيانة — 3 تبويبات (مؤشرات/طلبات/فنيون)</li>
              <li>Zendesk — 12 مؤشرًا + جدول الموظفين + تصنيف ذكي</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
