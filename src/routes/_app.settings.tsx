import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-shell";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyData } from "@/components/import-wizard";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_app/settings")({ component: SettingsPage });

function SettingsPage() {
  const users = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });
  const roles = useQuery({
    queryKey: ["user_roles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("user_id,role");
      if (error) throw error;
      return data ?? [];
    },
  });
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*");
      if (error) throw error;
      return data ?? [];
    },
  });
  const perms = useQuery({
    queryKey: ["permissions_catalog"],
    queryFn: async () => {
      const { data, error } = await supabase.from("permissions_catalog").select("*").order("resource_type");
      if (error) throw error;
      return data ?? [];
    },
  });

  const rolesByUser = (uid: string) => roles.data?.filter((r) => r.user_id === uid).map((r) => r.role).join("، ") || "—";

  return (
    <>
      <PageHeader title="الإعدادات" subtitle="إدارة المستخدمين، الأدوار، المشاريع، الصلاحيات" />

      <Tabs defaultValue="users">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="users">المستخدمون</TabsTrigger>
          <TabsTrigger value="roles">الأدوار</TabsTrigger>
          <TabsTrigger value="projects">المشاريع</TabsTrigger>
          <TabsTrigger value="permissions">الصلاحيات</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader><CardTitle>المستخدمون ({users.data?.length ?? 0})</CardTitle></CardHeader>
            <CardContent>
              {(users.data?.length ?? 0) === 0 ? <EmptyData /> : (
                <div className="overflow-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs">
                      <tr>
                        <th className="px-3 py-2 text-start">اسم المستخدم</th>
                        <th className="px-3 py-2 text-start">الاسم العربي</th>
                        <th className="px-3 py-2 text-start">الاسم الإنجليزي</th>
                        <th className="px-3 py-2 text-start">الأدوار</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.data?.map((u) => (
                        <tr key={u.id} className="border-t">
                          <td className="px-3 py-2 font-mono text-xs">{u.username}</td>
                          <td className="px-3 py-2">{u.full_name_ar ?? "—"}</td>
                          <td className="px-3 py-2">{u.full_name_en ?? "—"}</td>
                          <td className="px-3 py-2">{rolesByUser(u.id)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-4">
          <Card>
            <CardHeader><CardTitle>الأدوار</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {[...new Set(roles.data?.map((r) => r.role) ?? [])].map((r) => (
                  <Badge key={r} variant="secondary" className="text-sm">{r}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects" className="mt-4">
          <Card>
            <CardHeader><CardTitle>المشاريع</CardTitle></CardHeader>
            <CardContent>
              {(projects.data?.length ?? 0) === 0 ? <EmptyData /> : (
                <ul className="space-y-1 text-sm">
                  {projects.data?.map((p) => <li key={p.id} className="border rounded px-3 py-2">{p.name_ar}{p.project_type ? ` — ${p.project_type}` : ""}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="mt-4">
      <Card>
            <CardHeader><CardTitle>سجل الصلاحيات</CardTitle></CardHeader>
            <CardContent>
              {(perms.data?.length ?? 0) === 0 ? <EmptyData /> : (
                <div className="overflow-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-xs">
                      <tr>
                        <th className="px-3 py-2 text-start">المفتاح</th>
                        <th className="px-3 py-2 text-start">الوحدة</th>
                        <th className="px-3 py-2 text-start">الوصف</th>
                      </tr>
                    </thead>
                    <tbody>
                      {perms.data?.map((p) => (
                        <tr key={p.id} className="border-t">
                          <td className="px-3 py-2 font-mono text-xs">{p.resource_key}</td>
                          <td className="px-3 py-2">{p.resource_type}</td>
                          <td className="px-3 py-2 text-muted-foreground">{p.resource_label_ar ?? "—"}</td>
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
