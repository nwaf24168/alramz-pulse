import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const USERS = [
  { username: "nawaf", full_name_ar: "نواف", role: "system_admin" },
  { username: "sultan", full_name_ar: "سلطان", role: "system_admin" },
  { username: "abdulsalam", full_name_ar: "عبدالسلام الزهراني", role: "system_admin", zendesk_assignee_name: "عبدالسلام الزهراني" },
  { username: "kholoud", full_name_ar: "خلود العثيمين", role: "nps_after_year", extra_roles: ["maintenance"], zendesk_assignee_name: "خلود العثيمين" },
  { username: "abdulrahman", full_name_ar: "عبدالرحمن الزهراني", role: "nps_after_year", extra_roles: ["maintenance"], zendesk_assignee_name: "عبدالرحمن الزهراني" },
  { username: "faten", full_name_ar: "فاتن الحرقان", role: "customer_service", zendesk_assignee_name: "فاتن الحرقان" },
  { username: "razan", full_name_ar: "Razan Alshehri", full_name_en: "Razan Alshehri", role: "customer_service", zendesk_assignee_name: "Razan Alshehri" },
  { username: "lina", full_name_ar: "لينا البرغش", role: "customer_service", zendesk_assignee_name: "لينا البرغش" },
  { username: "nouf", full_name_ar: "Nouf Bahumayd", full_name_en: "Nouf Bahumayd", role: "social_media", zendesk_assignee_name: "Nouf Bahumayd" },
  { username: "abdulaziz", full_name_ar: "عبدالعزيز بن شريم", role: "nps_new", extra_roles: ["delivery"], zendesk_assignee_name: "عبدالعزيز بن شريم" },
  { username: "turki", full_name_ar: "تركي الرويس", role: "nps_new", extra_roles: ["delivery"], zendesk_assignee_name: "تركي الرويس" },
  { username: "hamad", full_name_ar: "حمد العبدالكريم", role: "nps_new", extra_roles: ["delivery"], zendesk_assignee_name: "حمد العبدالكريم" },
];

const PASSWORD = "Alramz2026";
const DOMAIN = "alramz.local";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const created: string[] = [];
  const skipped: string[] = [];
  const errors: Array<{ username: string; error: string }> = [];

  const { data: list } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  const existingByEmail = new Map((list?.users ?? []).map((u) => [u.email, u.id]));

  for (const u of USERS) {
    const email = `${u.username}@${DOMAIN}`;
    try {
      let userId = existingByEmail.get(email);
      if (!userId) {
        const { data, error } = await supabase.auth.admin.createUser({
          email,
          password: PASSWORD,
          email_confirm: true,
          user_metadata: {
            username: u.username,
            full_name_ar: u.full_name_ar,
            full_name_en: (u as any).full_name_en ?? u.full_name_ar,
            zendesk_assignee_name: (u as any).zendesk_assignee_name ?? null,
          },
        });
        if (error || !data.user) {
          errors.push({ username: u.username, error: error?.message ?? "unknown" });
          continue;
        }
        userId = data.user.id;
        created.push(u.username);
      } else {
        skipped.push(u.username);
      }

      await supabase.from("profiles").upsert({
        id: userId,
        username: u.username,
        full_name_ar: u.full_name_ar,
        full_name_en: (u as any).full_name_en ?? u.full_name_ar,
        zendesk_assignee_name: (u as any).zendesk_assignee_name ?? null,
        is_active: true,
      }, { onConflict: "id" });

      const roles = [u.role, ...((u as any).extra_roles ?? [])];
      for (const role of roles) {
        await supabase.from("user_roles").upsert(
          { user_id: userId, role },
          { onConflict: "user_id,role" }
        );
      }
    } catch (e) {
      errors.push({ username: u.username, error: e instanceof Error ? e.message : String(e) });
    }
  }

  return new Response(
    JSON.stringify({ ok: true, created, skipped, errors, default_password: PASSWORD }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
