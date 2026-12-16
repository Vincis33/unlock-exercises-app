import { env } from "cloudflare:workers";
import { db, emailOk } from "./api";
const enc = new TextEncoder();
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function kdf(pw: string, salt: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, k, 256));
}
async function hashPw(pw: string) { const s = crypto.getRandomValues(new Uint8Array(16)); return `${hex(s)}:${await kdf(pw, s)}`; }
async function checkPw(pw: string, stored: string) {
  const [s, h] = stored.split(":"); return (await kdf(pw, new Uint8Array(s.match(/../g)!.map((x) => parseInt(x, 16))))) === h;
}
const sha = async (t: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
export const sameOrigin = (r: Request) => { const o = r.headers.get("origin"); return !o || new URL(o).host === new URL(r.url).host; };

// First admin is created from the ADMIN_EMAIL / ADMIN_PASSWORD environment variables (only while no admin exists).
async function bootstrap() {
  const D = db(), e = env as any;
  if ((await D.prepare("SELECT COUNT(*) n FROM admin_users").first<any>()).n > 0 || !e.ADMIN_EMAIL || !e.ADMIN_PASSWORD) return;
  await D.prepare("INSERT OR IGNORE INTO admin_users (email,pw) VALUES (?,?)").bind(String(e.ADMIN_EMAIL).trim().toLowerCase(), await hashPw(String(e.ADMIN_PASSWORD))).run();
}
// One-time password reset: if the secret variable ADMIN_RESET_PASSWORD is set, logging in as ADMIN_EMAIL with exactly that
// value sets it as the new password. It works only ONCE per value (recorded in the flags table).
async function oneTimeReset(email: string, pw: string) {
  const e = env as any, D = db();
  if (!e.ADMIN_RESET_PASSWORD || !e.ADMIN_EMAIL || email !== String(e.ADMIN_EMAIL).trim().toLowerCase()) return;
  if ((await sha(pw)) !== (await sha(String(e.ADMIN_RESET_PASSWORD)))) return;
  const flag = "reset:" + (await sha(String(e.ADMIN_RESET_PASSWORD)));
  if (await D.prepare("SELECT 1 x FROM flags WHERE k=?").bind(flag).first()) return;
  const h = await hashPw(pw);
  await D.batch([
    D.prepare("INSERT OR IGNORE INTO admin_users (email,pw) VALUES (?,?)").bind(email, h),
    D.prepare("UPDATE admin_users SET pw=? WHERE email=?").bind(h, email),
    D.prepare("DELETE FROM login_failures WHERE email=?").bind(email),
    D.prepare("INSERT INTO flags (k) VALUES (?)").bind(flag),
  ]);
}
export async function login(email: string, pw: string, cookies: any, base: string) {
  const D = db(); email = email.trim().toLowerCase(); await bootstrap(); await oneTimeReset(email, pw);
  const f = await D.prepare("SELECT COUNT(*) n FROM login_failures WHERE email=? AND at>datetime('now','-15 minutes')").bind(email).first<any>();
  if (f.n >= 5) return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  const u = await D.prepare("SELECT id,pw FROM admin_users WHERE email=?").bind(email).first<any>();
  if (!u || !(await checkPw(pw, u.pw))) { await D.prepare("INSERT INTO login_failures (email) VALUES (?)").bind(email).run(); return { ok: false, error: "Invalid e-mail or password." }; }
  const token = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");
  await D.batch([
    D.prepare("DELETE FROM login_failures WHERE email=?").bind(email),
    D.prepare("DELETE FROM admin_sessions WHERE expires_at<datetime('now')"),
    D.prepare("INSERT INTO admin_sessions (id_hash,admin_id,expires_at) VALUES (?,?,datetime('now','+8 hours'))").bind(await sha(token), u.id),
  ]);
  cookies.set("adm", token, { httpOnly: true, secure: true, sameSite: "lax", path: base || "/", maxAge: 28800 });
  return { ok: true, error: "" };
}
export async function getAdmin(cookies: any) {
  const t = cookies.get("adm")?.value; if (!t) return null;
  return await db().prepare("SELECT u.id,u.email FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id WHERE s.id_hash=? AND s.expires_at>datetime('now')").bind(await sha(t)).first<any>();
}
export async function logout(cookies: any, base: string) {
  const t = cookies.get("adm")?.value; if (t) await db().prepare("DELETE FROM admin_sessions WHERE id_hash=?").bind(await sha(t)).run();
  cookies.delete("adm", { path: base || "/" });
}
export async function addAdmin(email: string, pw: string) {
  email = email.trim().toLowerCase();
  if (!emailOk(email)) return "Invalid e-mail."; if (pw.length < 10) return "Password must have at least 10 characters.";
  const r = await db().prepare("INSERT OR IGNORE INTO admin_users (email,pw) VALUES (?,?)").bind(email, await hashPw(pw)).run();
  return r.meta.changes ? "" : "This e-mail already exists.";
}
export async function changePw(id: number, cur: string, next: string) {
  const u = await db().prepare("SELECT pw FROM admin_users WHERE id=?").bind(id).first<any>();
  if (!u || !(await checkPw(cur, u.pw))) return "Current password is incorrect."; if (next.length < 10) return "New password must have at least 10 characters.";
  await db().prepare("UPDATE admin_users SET pw=? WHERE id=?").bind(await hashPw(next), id).run(); return "";
}
