import type { APIRoute } from "astro";
import { db, json, bad, body } from "../../lib/api";
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request);
  const D = db();
  const at = await D.prepare("SELECT exercise_id FROM attempts WHERE id=? AND status='in_progress'").bind(String(b.attemptId ?? "")).first<any>();
  if (!at) return bad("Attempt not found.", 404);
  const q = await D.prepare("SELECT correct_index, explanation, options_json FROM questions WHERE id=? AND exercise_id=?").bind(Number(b.questionId), at.exercise_id).first<any>();
  const choice = Number(b.choice);
  const opts = q ? JSON.parse(q.options_json) : [];
  if (!q || !Number.isInteger(choice) || choice < 0 || choice >= opts.length) return bad("Invalid answer.");
  const ok = choice === q.correct_index ? 1 : 0;
  await D.prepare("INSERT OR IGNORE INTO attempt_answers (attempt_id,question_id,chosen_index,is_correct) VALUES (?,?,?,?)").bind(b.attemptId, b.questionId, choice, ok).run();
  const saved = await D.prepare("SELECT chosen_index, is_correct FROM attempt_answers WHERE attempt_id=? AND question_id=?").bind(b.attemptId, b.questionId).first<any>();
  return json({ correct: !!saved.is_correct, chosen: saved.chosen_index, correctIndex: q.correct_index, correctText: opts[q.correct_index], explanation: q.explanation });
};
