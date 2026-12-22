// Creates an account for someone who holds an invitation code. Without a valid code nothing is created.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const say = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: cors });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return say(405, { error: "method" });
  let b: any; try { b = await req.json(); } catch { return say(400, { error: "form" }); }
  const email = String(b.email ?? "").trim().toLowerCase(), password = String(b.password ?? ""), code = String(b.code ?? "").slice(0, 40), name = String(b.name ?? "").trim().slice(0, 60);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return say(400, { error: "email" });
  if (password.length < 8 || password.length > 72) return say(400, { error: "password" });
  const c = await db.rpc("join_check", { p_code: code });
  if (c.error) return say(500, { error: "server" });
  if (!c.data) { await new Promise((r) => setTimeout(r, 1000)); return say(403, { error: "code" }); }
  const u = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
  if (u.error || !u.data.user) return say(409, { error: /already|exist/i.test(u.error?.message ?? "") ? "exists" : /password/i.test(u.error?.message ?? "") ? "password" : "server" });
  const j = await db.rpc("join_use", { p_user: u.data.user.id, p_code: code });
  if (j.error || !j.data) { await db.auth.admin.deleteUser(u.data.user.id); return say(403, { error: "code" }); }
  return say(200, { ok: true });
});
