import { jsPDF } from "jspdf";
import { LOGO, SIGNATURE } from "./assets";
export type CertData = { name: string; exercise: string; level: string; percent: number; issuedAt: string; code: string; verifyUrl: string };
type C = [number, number, number];
const GREEN: C = [3, 121, 49], RUST: C = [159, 57, 13], BROWN: C = [122, 70, 21], GRAY: C = [107, 90, 74];

// A4 landscape certificate, built in the browser from data returned by /api/certificate.
export function buildCertificate(d: CertData) {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  const W = 297, H = 210, cx = W / 2;
  doc.setFillColor(...GREEN); doc.rect(0, 0, W, 8, "F"); doc.rect(0, H - 8, W, 8, "F");
  doc.setDrawColor(...RUST); doc.setLineWidth(0.6); doc.rect(14, 16, W - 28, H - 32);
  const lw = 62, lh = (LOGO.h / LOGO.w) * lw;
  doc.addImage(LOGO.src, "PNG", cx - lw / 2, 24, lw, lh);
  let y = 24 + lh + 14;
  doc.setTextColor(...GREEN); doc.setFont("helvetica", "bold"); doc.setFontSize(30); doc.text("CERTIFICATE OF COMPLETION", cx, y, { align: "center" });
  y += 12; doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(...BROWN); doc.text("This certifies that", cx, y, { align: "center" });
  y += 14; doc.setFont("helvetica", "bold"); doc.setTextColor(...RUST);
  let fs = 30; doc.setFontSize(fs); while (doc.getTextWidth(d.name) > W - 70 && fs > 14) doc.setFontSize(--fs);
  doc.text(d.name, cx, y, { align: "center" });
  doc.setDrawColor(...GREEN); doc.setLineWidth(0.4); doc.line(cx - 80, y + 3, cx + 80, y + 3);
  y += 13; doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(...BROWN);
  doc.text("completed the English practice test", cx, y, { align: "center" });
  y += 11; doc.setFont("helvetica", "bold"); doc.setFontSize(20); doc.setTextColor(...GREEN);
  doc.text(d.exercise + (d.level ? `  ·  ${d.level}` : ""), cx, y, { align: "center", maxWidth: W - 60 });
  y += 9; doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(...BROWN);
  doc.text(`with a score of ${d.percent}%`, cx, y, { align: "center" });
  y += 8; doc.setFontSize(10);
  doc.text("Estimated workload: 1 hour (written study content, reinforcement video and practice test).", cx, y, { align: "center" });
  // signature and date
  const sy = 160, sw = 44, sh = (SIGNATURE.h / SIGNATURE.w) * sw;
  doc.addImage(SIGNATURE.src, "PNG", 62 - sw / 2, sy - sh + 2, sw, sh);
  doc.setDrawColor(...BROWN); doc.setLineWidth(0.3); doc.line(30, sy + 3, 94, sy + 3);
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...BROWN); doc.text("Guilherme Previati Santana", 62, sy + 8, { align: "center" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text("Founder and Director, Unlock Learning Hub", 62, sy + 13, { align: "center" });
  const date = new Date(d.issuedAt.replace(" ", "T") + "Z").toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  doc.setFontSize(10); doc.text(date, W - 62, sy, { align: "center" }); doc.line(W - 94, sy + 3, W - 30, sy + 3); doc.setFontSize(9); doc.text("Date of issue", W - 62, sy + 8, { align: "center" });
  // verification
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...GREEN); doc.text(`Certificate code: ${d.code}`, cx, 176, { align: "center" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...GRAY);
  doc.text(`Verify it at ${d.verifyUrl}`, cx, 181, { align: "center" });
  doc.text("Name as informed by the participant. This certificate confirms that the practice test was completed; it does not verify identity.", cx, 186, { align: "center", maxWidth: W - 60 });
  return doc;
}
