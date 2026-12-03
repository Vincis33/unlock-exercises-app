import { env } from "cloudflare:workers";
export const db = () => (env as any).DB as D1Database;
export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
export const bad = (msg: string, status = 400) => json({ error: msg }, status);
export async function body(req: Request): Promise<any> {
  try { const t = await req.text(); return t.length > 2000 ? {} : JSON.parse(t); } catch { return {}; }
}
export const emailOk = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
