import type { APIRoute } from "astro";
import { db, json, bad, body } from "../../lib/api";
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request);
  const D = db();
  const at = await D.prepare("SELECT exercise_id, participant_id FROM attempts WHERE id=? AND status='in_progress'").bind(String(b.attemptId ?? "")).first<any>();
  if (!at) return bad("Attempt not found.", 404);
  const total = (await D.prepare("SELECT COUNT(*) n FROM questions WHERE exercise_id=?").bind(at.exercise_id).first<any>()).n;
  const s = await D.prepare("SELECT COUNT(*) n, COALESCE(SUM(is_correct),0) c FROM attempt_answers WHERE attempt_id=?").bind(b.attemptId).first<any>();
  if (s.n < total) return bad("Please answer all questions first.");
  const wrong = total - s.c, percent = Math.round((s.c / total) * 1000) / 10;
  const no = ((await D.prepare("SELECT MAX(attempt_no) m FROM attempt_scores WHERE exercise_id=? AND participant_id=?").bind(at.exercise_id, at.participant_id).first<any>()).m ?? 0) + 1;
  await D.prepare("INSERT INTO attempt_scores (exercise_id,participant_id,attempt_no,correct,wrong,percent,attempt_id) VALUES (?,?,?,?,?,?,?)").bind(at.exercise_id, at.participant_id, no, s.c, wrong, percent, b.attemptId).run();
  await D.prepare("UPDATE attempts SET status='completed' WHERE id=?").bind(b.attemptId).run();
  // the official attempt is the one with the highest score (ties: the most recent); only its answers are kept
  const best = await D.prepare("SELECT attempt_id, percent FROM attempt_scores WHERE exercise_id=? AND participant_id=? ORDER BY percent DESC, attempt_no DESC LIMIT 1").bind(at.exercise_id, at.participant_id).first<any>();
  await D.batch([
    D.prepare("DELETE FROM attempt_answers WHERE attempt_id IN (SELECT id FROM attempts WHERE exercise_id=? AND participant_id=? AND id<>?)").bind(at.exercise_id, at.participant_id, best.attempt_id),
    D.prepare("DELETE FROM attempts WHERE exercise_id=? AND participant_id=? AND id<>?").bind(at.exercise_id, at.participant_id, best.attempt_id),
  ]);
  return json({ correct: s.c, wrong, total, percent, attemptNo: no, best: best.percent });
};
