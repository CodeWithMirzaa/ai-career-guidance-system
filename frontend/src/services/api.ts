import { supabase } from "./supabase";
export async function api<T = any>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const session = supabase
    ? (await supabase.auth.getSession()).data.session
    : null;
  const response = await fetch(
    `${import.meta.env.VITE_API_URL || ""}/api${path}`,
    {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
  );
  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(
      "The API is unavailable. Start the Express backend and check VITE_API_URL.",
    );
  }
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload.data;
}
