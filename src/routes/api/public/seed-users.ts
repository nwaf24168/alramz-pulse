import { createFileRoute } from "@tanstack/react-router";

type SeedUser = {
  username: string;
  full_name_ar: string;
  full_name_en?: string;
  role: "system_admin" | "nps_after_year" | "maintenance" | "customer_service" | "social_media" | "nps_new" | "delivery";
  extra_roles?: Array<"system_admin" | "nps_after_year" | "maintenance" | "customer_service" | "social_media" | "nps_new" | "delivery">;
  zendesk_assignee_name?: string;
};

const USERS: SeedUser[] = [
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

const DEFAULT_PASSWORD = "Alramz2026";
const DOMAIN = "alramz.local";

export const Route = createFileRoute("/api/public/seed-users")({
  server: {
    handlers: {
      POST: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const created: string[] = [];
        const skipped: string[] = [];
        const errors: Array<{ username: string; error: string }> = [];

        for (const u of USERS) {
          const email = `${u.username}@${DOMAIN}`;
          try {
            // Check if exists by listing users with that email
            const { data: existing } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
            const found = existing?.users.find((x) => x.email === email);
            let userId = found?.id;
            if (!userId) {
              const { data, error } = await supabaseAdmin.auth.admin.createUser({
                email,
                password: DEFAULT_PASSWORD,
                email_confirm: true,
                user_metadata: {
                  username: u.username,
                  full_name_ar: u.full_name_ar,
                  full_name_en: u.full_name_en ?? u.full_name_ar,
                  zendesk_assignee_name: u.zendesk_assignee_name ?? null,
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

            // Ensure profile fields
            await supabaseAdmin.from("profiles").upsert({
              id: userId,
              username: u.username,
              full_name_ar: u.full_name_ar,
              full_name_en: u.full_name_en ?? u.full_name_ar,
              zendesk_assignee_name: u.zendesk_assignee_name ?? null,
              is_active: true,
            }, { onConflict: "id" });

            // Roles
            const allRoles = [u.role, ...(u.extra_roles ?? [])];
            for (const role of allRoles) {
              await supabaseAdmin.from("user_roles").upsert(
                { user_id: userId, role },
                { onConflict: "user_id,role" }
              );
            }
          } catch (e) {
            errors.push({ username: u.username, error: e instanceof Error ? e.message : String(e) });
          }
        }

        return Response.json({ ok: true, created, skipped, errors, default_password: DEFAULT_PASSWORD });
      },
    },
  },
});
