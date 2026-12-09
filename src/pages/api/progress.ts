import type { APIRoute } from "astro";
import { db, json, bad, body, emailOk, hit, sha } from "../../lib/api";
// Returns ONLY which published exercises an e-mail has completed (never scores, names or answers).
// Unknown e-mails get the same shape of answer ({ done: [] }), so existence is not revealed.
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request);
  const email = String(b.email ?? "").trim().toLowerCase();
  if (!emailOk(email)) return bad("Please enter a valid e-mail.");
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await hit("pg:" + (await sha(ip)), 60, 10))) return bad("Too many attempts. Please wait a few minutes and try again.", 429);
  const { results } = await db().prepare("SELECT DISTINCT e.slug FROM attempt_scores s JOIN participants p ON p.id=s.participant_id JOIN exercises e ON e.id=s.exercise_id WHERE p.email=? AND e.status='published'").bind(email).all<any>();
  return json({ done: results.map((r) => r.slug) });
};
