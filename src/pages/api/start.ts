import type { APIRoute } from "astro";
import { db, json, bad, body, emailOk, hit, sha } from "../../lib/api";
import { getAdmin } from "../../lib/auth";
export const POST: APIRoute = async ({ request, cookies }) => {
  const b = await body(request);
  const name = String(b.name ?? "").trim().slice(0, 100);
  const email = String(b.email ?? "").trim().toLowerCase();
  if (b.website) return bad("Invalid request.");
  if (name.length < 2 || !emailOk(email)) return bad("Please enter a valid name and e-mail.");
  if (b.consent !== true) return bad("Please accept the privacy notice to continue.");
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  // generous limits: a whole class may share one school/company IP
  if (!(await hit("ip:" + (await sha(ip)), 60, 10)) || !(await hit("em:" + (await sha(email)), 15, 60))) return bad("Too many attempts. Please wait a few minutes and try again.", 429);
  const D = db();
  const preview = (await getAdmin(cookies)) ? 1 : 0; // logged-in teachers can open drafts
  const ex = await D.prepare("SELECT id, title, level FROM exercises WHERE slug=? AND (status='published' OR ?=1)").bind(String(b.slug ?? ""), preview).first<any>();
  if (!ex) return bad("Exercise not found.", 404);
  await D.prepare("INSERT INTO participants (email,name,consent_at) VALUES (?,?,datetime('now')) ON CONFLICT(email) DO UPDATE SET name=excluded.name").bind(email, name).run();
  const p = await D.prepare("SELECT id FROM participants WHERE email=?").bind(email).first<any>();
  // abandoned unfinished attempts are discarded
  await D.batch([
    D.prepare("DELETE FROM attempt_answers WHERE attempt_id IN (SELECT id FROM attempts WHERE exercise_id=? AND participant_id=? AND status='in_progress')").bind(ex.id, p.id),
    D.prepare("DELETE FROM attempts WHERE exercise_id=? AND participant_id=? AND status='in_progress'").bind(ex.id, p.id),
  ]);
  const attemptId = crypto.randomUUID();
  await D.prepare("INSERT INTO attempts (id,exercise_id,participant_id) VALUES (?,?,?)").bind(attemptId, ex.id, p.id).run();
  const { results } = await D.prepare("SELECT id, prompt, options_json FROM questions WHERE exercise_id=? ORDER BY position").bind(ex.id).all<any>();
  return json({ attemptId, title: ex.title, level: ex.level ?? "", questions: results.map((q) => ({ id: q.id, prompt: q.prompt, options: JSON.parse(q.options_json) })) });
};
