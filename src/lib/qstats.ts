import { db } from "./api";
// Per-question statistics using only the official (best) attempt of each participant, since only those answers are kept.
export async function questionStats(exerciseId: number) {
  const D = db();
  const qs = (await D.prepare("SELECT id,position,prompt,options_json,correct_index FROM questions WHERE exercise_id=? ORDER BY position").bind(exerciseId).all<any>()).results;
  const cnt = (await D.prepare(`SELECT aa.question_id qid, aa.chosen_index ci, COUNT(*) n FROM attempt_answers aa
    JOIN attempts t ON t.id=aa.attempt_id AND t.status='completed' JOIN questions q ON q.id=aa.question_id
    WHERE q.exercise_id=? GROUP BY aa.question_id, aa.chosen_index`).bind(exerciseId).all<any>()).results;
  return qs.map((q) => {
    const options: string[] = JSON.parse(q.options_json);
    const per = options.map((text, i) => ({ text, n: cnt.find((c) => c.qid === q.id && c.ci === i)?.n ?? 0, correct: i === q.correct_index }));
    const n = per.reduce((a, o) => a + o.n, 0), c = per.find((o) => o.correct)?.n ?? 0;
    const wrongTop = per.filter((o) => !o.correct && o.n > 0).sort((a, b) => b.n - a.n)[0] ?? null;
    return { position: q.position, prompt: q.prompt, per, n, c, wrong: n - c, pct: n ? Math.round((c / n) * 1000) / 10 : null, wrongTop };
  });
}
