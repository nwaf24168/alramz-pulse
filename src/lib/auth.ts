import { supabase } from "@/integrations/supabase/client";

export const USERNAME_DOMAIN = "alramz.local";

export function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@${USERNAME_DOMAIN}`;
}

export async function signInWithUsername(username: string, password: string) {
  return supabase.auth.signInWithPassword({
    email: usernameToEmail(username),
    password,
  });
}

export async function signOut() {
  return supabase.auth.signOut();
}
