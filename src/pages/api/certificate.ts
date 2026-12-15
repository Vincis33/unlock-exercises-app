import type { APIRoute } from "astro";
import { db, json, bad, body, hit, sha } from "../../lib/api";
const MIN = 70;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alike characters
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(12));
  const c = [...b].map((x) => ALPHABET[x % ALPHABET.length]).join("");
  return `UNL-${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8, 12)}`;
}
// Issues (or returns) the certificate of the attempt's exercise. Needs the best score to be at least 70%.
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await hit("cert:" + (await sha(ip)), 30, 60))) return bad("Too many requests. Please wait a few minutes.", 429);
  const D = db();
  const sc = await D.prepare("SELECT exercise_id, participant_id FROM attempt_scores WHERE attempt_id=?").bind(String(b.attemptId ?? "")).first<any>();
  if (!sc) return bad("Attempt not found.", 404);
  const best = await D.prepare("SELECT percent FROM attempt_scores WHERE exercise_id=? AND participant_id=? ORDER BY percent DESC, attempt_no DESC LIMIT 1").bind(sc.exercise_id, sc.participant_id).first<any>();
  if (best.percent < MIN) return bad(`A score of ${MIN}% or more is needed for the certificate.`, 403);
  const p = await D.prepare("SELECT name FROM participants WHERE id=?").bind(sc.participant_id).first<any>();
  const ex = await D.prepare("SELECT title, level FROM exercises WHERE id=?").bind(sc.exercise_id).first<any>();
  let c = await D.prepare("SELECT code, issued_at FROM certificates WHERE exercise_id=? AND participant_id=?").bind(sc.exercise_id, sc.participant_id).first<any>();
  if (c) await D.prepare("UPDATE certificates SET name=?, percent=? WHERE code=?").bind(p.name, best.percent, c.code).run();
  else {
    const code = newCode();
    await D.prepare("INSERT INTO certificates (code,exercise_id,participant_id,name,percent) VALUES (?,?,?,?,?)").bind(code, sc.exercise_id, sc.participant_id, p.name, best.percent).run();
    c = await D.prepare("SELECT code, issued_at FROM certificates WHERE code=?").bind(code).first<any>();
  }
  return json({ code: c.code, name: p.name, title: ex.title, level: ex.level ?? "", percent: best.percent, issuedAt: c.issued_at });
};
