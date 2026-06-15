import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-shell";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmt } from "@/lib/format";
import { EmptyData } from "@/components/import-wizard";

export const Route = createFileRoute("/_app/audit-log")({ component: AuditPage });

function AuditPage() {
  const uploads = useQuery({
    queryKey: ["uploads_log"],
    queryFn: async () => {
      const { data, error } = await supabase.from("uploads_log").select("*").order("uploaded_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  const audit = useQuery({
    queryKey: ["audit_log"],
    queryFn: async () => {
      const { data, error } = await supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <>
      <PageHeader title="سجل التدقيق" subtitle="جميع عمليات الاستيراد والتعديلات على المنصة" />

      <div className="space-y-4">
        <Card>
          <CardHeader><CardTitle>عمليات الاستيراد</CardTitle></CardHeader>
          <CardContent>
            {(uploads.data?.length ?? 0) === 0 ? <EmptyData message="لا توجد عمليات استيراد." /> : (
              <div className="overflow-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-xs">
                    <tr>
                      <th className="px-3 py-2 text-start">الوقت</th>
                      <th className="px-3 py-2 text-start">الجدول</th>
                      <th className="px-3 py-2 text-start">الملف</th>
                      <th className="px-3 py-2 text-start">إجمالي</th>
                      <th className="px-3 py-2 text-start">مدرج</th>
                      <th className="px-3 py-2 text-start">مكرر</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uploads.data?.map((u) => (
                      <tr key={u.id} className="border-t">
                        <td className="px-3 py-2">{fmt.date(u.uploaded_at)}</td>
                        <td className="px-3 py-2"><Badge variant="secondary">{u.target_table}</Badge></td>
                        <td className="px-3 py-2 truncate max-w-[240px]">{u.file_name}</td>
                        <td className="px-3 py-2 tabular-nums">{u.rows_total ?? 0}</td>
                        <td className="px-3 py-2 tabular-nums">{u.rows_inserted ?? 0}</td>
                        <td className="px-3 py-2 tabular-nums">{u.rows_skipped_duplicates ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>سجل التغييرات</CardTitle></CardHeader>
          <CardContent>
            {(audit.data?.length ?? 0) === 0 ? <EmptyData message="لا توجد تغييرات." /> : (
              <ul className="space-y-2 text-sm">
                {audit.data?.map((a) => (
                  <li key={a.id} className="rounded-md border p-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{a.action}</span>
                      <span className="text-xs text-muted-foreground">{fmt.date(a.created_at)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{a.entity_type} — {a.entity_id}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
