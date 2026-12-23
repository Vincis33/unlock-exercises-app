# Project decisions (Unlock Exercises)
- **E-mail verification: none (level A).** Students are identified by the e-mail they type. Decision by the school owner: it is the student's/company's responsibility to take the practice honestly (results are practice, not official grades). Revisit if results are ever used for grading or certification.
- Only the final score of every attempt is kept; detailed answers are kept only for the latest attempt.
- Per-question statistics use only the latest attempt of each student.
- Teacher accounts are individual; the first one is created from the ADMIN_EMAIL / ADMIN_PASSWORD environment variables (marked secret).
- Draft exercises are visible only to logged-in teachers (preview).
- Rate limits on starting an attempt: 60 per IP per 10 min, 15 per e-mail per hour (IPs are stored only as hashes).
- Exercises are grouped by CEFR level (A1-C2), set in the exercise editor. The public site is ONE Webflow page with an iframe (see webflow-embed.html) pointing to /exercicios.
- Visual identity (from the site's home page screenshot): green #037931, rust #9f390d, brown text #7a4615, light panel #eeedf3, font Exo 2 (best guess, confirm). Yellow #ffea04 used for selected level chip and final score. Light theme only.
- Home page redesigned from a reference: level cards (A1-C2, brand-palette gradient green to rust), level panel, sections (default 'Grammar & Vocabulary') and numbered topics. Section and topic number are set in the exercise editor.
- **Student progress (no passwords):** the home page asks for an optional e-mail and marks completed exercises with a check and 'N of M done' per level. The API returns ONLY which exercises were completed (never scores/names), answers the same for unknown e-mails, and is rate limited by IP. E-mail/name/consent are remembered in the browser (localStorage); 'Not me' clears them. Known trade-off: anyone who knows a classmate's e-mail can see which exercises that person finished (no score). Add e-mail code verification later to close it.

## PDFs, Zoho CRM and dossier (planned; 1a built)
- **1a (built):** the student's question-by-question PDF report is generated in the browser (jsPDF) on the final screen. Nothing is sent anywhere. Language: English, simple.
- **1b (planned):** attach the report to the existing Zoho CRM Contact (matched by e-mail, `crm.zoho.com`, US data center) in the Attachments tab. A new PDF replaces the old one (fixed file names, e.g. `Unlock - NO or NOT - Report.pdf`). Only existing contacts; unknown e-mails get the same generic response.
- **1c (planned):** certificate per exercise, minimum 70% (below that, only the report). Signed by Guilherme Previati Santana, Founder and Director. Student name on the certificate comes from the Zoho contact. PDFs sent by e-mail (ZeptoMail) from list buttons with a generic response and a daily limit.
- **Dossier PDF (later):** only ADMIN can generate; built on demand from Zoho data + portal data; never e-mailed or attached automatically; not stored. Shows course name and % per exercise.
- CSV exports are generated on demand from the database. Detailed answers are kept only for the latest attempt.
- Credentials (admin password, Zoho, ZeptoMail) only as secret environment variables, never in code.

## Updates (15 Dec 2026)
- No Zoho attachments of PDFs. Report and certificate are generated in the portal only (browser download). No e-mail sending for now (no ZeptoMail/DNS needed).
- Certificate: A4 landscape, English, minimum 70% per exercise, name = the name typed by the participant (NOT from Zoho; many participants are prospects). Footer: "Name as informed by the participant. This certificate confirms that the practice test was completed; it does not verify identity." Same notice on the public verification page (code-based). Estimated workload line: 1 hour, written study content and practice test (confirm if the same for all exercises).
- Portal DB is the source of truth; Zoho later receives a summary (one row per participant+exercise) via a custom module, queued with retry. Zoho also used to read in-class activities for the dossier.
- Zoho Lead is created ONLY if, at the end of the test, the person voluntarily provides a WhatsApp number on a promo screen (explicit opt-in). Without it, no Zoho connection for that person. Check existing Contact/Lead by e-mail first to avoid duplicates.
- DECIDED: the official result is the attempt with the HIGHEST score (ties: most recent). Only that attempt's detailed answers are kept; every attempt's final score is kept. Statistics and dossier use the best attempt. Workload: 1 hour for all exercises (read the content + watch a reinforcement video + test).
- 1c built: certificate (A4 landscape, minimum 70% on the best score) downloaded from the final screen; public verification page /verify/CODE (name, exercise, score, date; noindex). Certificates are deleted when the teacher deletes a participant.
- Admin password recovery: secret env var ADMIN_RESET_PASSWORD. Logging in as ADMIN_EMAIL with exactly that value sets it as the new password, ONCE per value (flags table). Delete the variable afterwards and change the password in the admin panel.
- Admin per-question table (sorted by lowest % correct, with the most chosen wrong answer and full distribution) and a question-level CSV (/admin/csv/questions/slug, no personal data).
- Admin edit page: 'Delete all questions' (only those without answers) and 'Delete this exercise' (type the URL name to confirm; removes questions, attempts, scores and certificates of that exercise; participants are kept).
- The order number (topic) only sorts the list; it is NOT shown to students. Each list item shows the exercise description.
- Home page progress: each level card and panel shows 'N of M done · P%' with a progress bar (completion = exercises done / exercises published in the level; scores are never shown).
- Teacher area exercise list has tabs All, A1-C2 and No level (with counts); the last tab is remembered during the session.
- C2 level label is 'Fluent' (was Proficiency).
