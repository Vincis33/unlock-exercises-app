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
