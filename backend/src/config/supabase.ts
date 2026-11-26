import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
export const configured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
export function database(token?: string) {
  if (!configured())
    throw Object.assign(
      new Error("Configure backend Supabase environment variables first."),
      { status: 503 },
    );
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined,
    },
  );
}
export function trustedDatabase() {
  if (!process.env.SUPABASE_SECRET_KEY)
    throw Object.assign(
      new Error("Backend trusted write key is not configured."),
      { status: 503 },
    );
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export function unwrap<T>(result: { data: T; error: any }): T {
  if (result.error)
    throw Object.assign(new Error(result.error.message), { status: 400 });
  return result.data;
}
