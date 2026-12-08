import { env } from "cloudflare:workers";
export const db = () => (env as any).DB as D1Database;
export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
export const bad = (msg: string, status = 400) => json({ error: msg }, status);
export async function body(req: Request): Promise<any> {
  try { const t = await req.text(); return t.length > 2000 ? {} : JSON.parse(t); } catch { return {}; }
}
export const emailOk = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export async function sha(t: string) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Counts hits per key inside a time window; returns false when the limit is reached.
export async function hit(key: string, max: number, minutes: number) {
  const D = db();
  await D.prepare("DELETE FROM rate_limits WHERE at<datetime('now','-1 day')").run();
  const r = await D.prepare("SELECT COUNT(*) n FROM rate_limits WHERE k=? AND at>datetime('now',?)").bind(key, `-${minutes} minutes`).first<any>();
  if (r.n >= max) return false;
  await D.prepare("INSERT INTO rate_limits (k) VALUES (?)").bind(key).run();
  return true;
}
