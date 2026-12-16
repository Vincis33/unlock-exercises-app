import type { APIRoute } from "astro";
import { db } from "../../../../lib/api";
import { getAdmin } from "../../../../lib/auth";
import { questionStats } from "../../../../lib/qstats";
const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
// Question-level statistics of an exercise (official/best attempt of each participant). No personal data.
export const GET: APIRoute = async ({ cookies, params }) => {
  if (!(await getAdmin(cookies))) return new Response("Unauthorized", { status: 401 });
  const ex = await db().prepare("SELECT id FROM exercises WHERE slug=?").bind(params.slug ?? "").first<any>();
  if (!ex) return new Response("Not found", { status: 404 });
  const qs = await questionStats(ex.id);
  const rows = [["question_number", "question", "correct_answer", "answers", "correct", "wrong", "percent_correct", "most_chosen_wrong_answer", "most_chosen_wrong_count", "answers_chosen"],
    ...qs.map((q) => [q.position, q.prompt, q.per.find((o) => o.correct)?.text ?? "", q.n, q.c, q.wrong, q.pct ?? "", q.wrongTop?.text ?? "", q.wrongTop?.n ?? "", q.per.map((o) => `${o.text}: ${o.n}`).join(" | ")])];
  return new Response("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${params.slug}-questions.csv"`, "Cache-Control": "no-store" } });
};
