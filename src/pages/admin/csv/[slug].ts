import type { APIRoute } from "astro";
import { db } from "../../../lib/api";
import { getAdmin } from "../../../lib/auth";
const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export const GET: APIRoute = async ({ cookies, params }) => {
  if (!(await getAdmin(cookies))) return new Response("Unauthorized", { status: 401 });
  const { results } = await db().prepare(`SELECT p.name,p.email,s.correct,s.wrong,s.percent,(SELECT COUNT(*) FROM attempt_scores z WHERE z.exercise_id=s.exercise_id AND z.participant_id=s.participant_id) tries,s.finished_at FROM attempt_scores s
   JOIN participants p ON p.id=s.participant_id JOIN exercises e ON e.id=s.exercise_id
   WHERE e.slug=? AND s.attempt_no=(SELECT x.attempt_no FROM attempt_scores x WHERE x.exercise_id=s.exercise_id AND x.participant_id=s.participant_id ORDER BY x.percent DESC, x.attempt_no DESC LIMIT 1) ORDER BY p.name`).bind(params.slug ?? "").all<any>();
  const rows = [["name", "email", "correct", "wrong", "percent", "attempts", "date"], ...results.map((r) => [r.name, r.email, r.correct, r.wrong, r.percent, r.tries, r.finished_at])];
  return new Response("\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${params.slug}.csv"`, "Cache-Control": "no-store" } });
};
