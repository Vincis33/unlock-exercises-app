import { jsPDF } from "jspdf";
export type Row = { prompt: string; options: string[]; chosen: number; correctIndex: number; correct: boolean; explanation: string };
export type ReportData = { student: string; email: string; exercise: string; level: string; rows: Row[]; correct: number; wrong: number; percent: number; attemptNo: number; date: Date };
type C = [number, number, number];
const GREEN: C = [3, 121, 49], BROWN: C = [122, 70, 21], RED: C = [179, 38, 30], GRAY: C = [107, 90, 74];

// Builds the student's report entirely in the browser (nothing is sent to a server).
export function buildReport(d: ReportData) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16, TW = W - 2 * M;
  let y = 0;
  const wrap = (t: string, w: number) => doc.splitTextToSize(t, w) as string[];
  const header = () => {
    doc.setFillColor(...GREEN); doc.rect(0, 0, W, 26, "F");
    doc.setFillColor(228, 241, 233); doc.roundedRect(M, 7, 12, 12, 2, 2, "F");
    doc.setTextColor(...GREEN); doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text("U.", M + 6, 14.8, { align: "center" });
    doc.setTextColor(255, 255, 255); doc.setFontSize(13); doc.text("UNLOCK LEARNING HUB", M + 16, 12.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text("Exercise report", M + 16, 18);
  };
  const ensure = (h: number) => { if (y + h > 278) { doc.addPage(); header(); y = 36; } };
  header(); y = 40;
  doc.setTextColor(...GREEN); doc.setFont("helvetica", "bold"); doc.setFontSize(20);
  for (const l of wrap(d.exercise, TW)) { doc.text(l, M, y); y += 8; }
  doc.setFontSize(10); doc.setTextColor(...BROWN);
  const info: [string, string][] = [["Student", d.student], ["E-mail", d.email], ["Level", d.level || "-"], ["Date", d.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })], ["Attempt", `#${d.attemptNo}`]];
  y += 2;
  for (const [k, v] of info) { doc.setFont("helvetica", "bold"); doc.text(`${k}:`, M, y); doc.setFont("helvetica", "normal"); doc.text(wrap(v, TW - 24)[0], M + 24, y); y += 6; }
  y += 3; doc.setFillColor(255, 234, 4); doc.roundedRect(M, y, TW, 16, 4, 4, "F");
  doc.setTextColor(90, 52, 16); doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text(`${d.percent}%`, M + 8, y + 10.5);
  doc.setFontSize(11); doc.text(`${d.correct} correct   |   ${d.wrong} wrong   |   ${d.rows.length} questions`, M + 36, y + 10);
  y += 26;
  doc.setTextColor(...GREEN); doc.setFontSize(13); doc.text("Your answers", M, y); y += 8;
  d.rows.forEach((r, i) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(10.5);
    const q = wrap(`${i + 1}. ${r.prompt}`, TW);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    const ex = wrap(`Explanation: ${r.explanation}`, TW - 4);
    ensure(q.length * 5 + ex.length * 4.6 + (r.correct ? 14 : 20));
    doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(...BROWN);
    for (const l of q) { doc.text(l, M, y); y += 5; }
    doc.setFont("helvetica", "normal"); doc.setTextColor(...(r.correct ? GREEN : RED));
    doc.text(`Your answer: ${r.options[r.chosen]}  -  ${r.correct ? "Correct" : "Incorrect"}`, M + 4, y); y += 5;
    if (!r.correct) { doc.setTextColor(...GREEN); doc.text(`Correct answer: ${r.options[r.correctIndex]}`, M + 4, y); y += 5; }
    doc.setFontSize(9.5); doc.setTextColor(...GRAY);
    for (const l of ex) { doc.text(l, M + 4, y); y += 4.6; }
    y += 4;
  });
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GRAY);
    doc.text("Practice result reported by the student - e-mail not verified.", M, 289);
    doc.text(`Page ${p} of ${n}`, W - M, 289, { align: "right" });
  }
  return doc;
}
