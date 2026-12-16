# MInD launch dashboard

A public planning summary for the Master of Instructional Design at the UC Berkeley School of Education. Initial snapshot: December 1, 2026. Last revised: December 16, 2026. Maintained by José Ramón Lizárraga.

The site includes approval milestones, proposed next steps, a general budget and funding overview, a filterable launch checklist, a coordination map, and source notes. It uses the supplied Berkeley and MInD branding. It has no build step, external JavaScript dependencies, tracking, or credentials.

## Publishing on GitHub Pages

The complete website is in `docs/`. Configure GitHub Pages to deploy from the `main` branch and the `/docs` folder. Keep the supplied `.nojekyll` file in that folder. Relative asset paths support both a project URL and a custom domain.

Official setup documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Maintaining the snapshot

1. Review the new emails and current working documents with José. Keep the detailed source register outside this public repository.
2. Edit `docs/dashboard-data.js`. This is the authoritative content file. Preserve IDs when updating existing tasks and milestones.
3. Update `reviewedAt` (the date displayed as **Last revised**), `version`, and the `updates` array after a substantive content revision. Keep both script query versions in `docs/index.html` aligned with `version` so returning visitors receive a consistent snapshot. Add or revise a public source note for each change. Do not advance the revision date merely because the page was rebuilt.
4. Run `python3 scripts/validate.py`. It checks source references, unique IDs, checklist coverage, and excluded private content, then refreshes `docs/snapshot.json` from the authoritative file.
5. Review the site at desktop and mobile widths. Commit the reviewed changes. GitHub Pages will publish the selected branch.

Suggested update request:

> Update the MInD dashboard using the latest Berkeley launch correspondence and current planning documents. Preserve existing IDs, distinguish confirmed decisions from proposals and estimates, and keep the page suitable for a public audience. Update the Last revised date, source notes, and change record after checking the evidence. Validate the site and publish the changes to GitHub Pages.

## Content conventions

- `Confirmed` means a specifically documented step, not a claim that the entire workstream is complete.
- `Underway` records documented coordination or work. An invitation or requested meeting does not establish that a meeting occurred.
- `Pending approval` means an approval remains open.
- `Proposed` marks a working plan rather than a commitment.
- `To confirm` means the reviewed record does not establish applicability, completion, ownership, or timing.
- `Conditional` retains campus tasks that apply only in certain circumstances.

The 36 actionable campus checklist entries remain distinct, including the initial fee submission and the recurring annual fee task. Eleven program priorities track the immediate MInD context. The template's unchecked boxes are never imported as program completion evidence. Milestone date labels retain their original precision; proposed months are not turned into exact deadlines.

## Public content boundary

Publish concise planning summaries, professional coordination roles, and source descriptions. Keep original email bodies, private links, contact details, budget models, proposed compensation amounts, and internal commentary outside the public repository. The website does not connect directly to email or Drive. Its JSON and CSV downloads contain only the same public snapshot shown on screen.

Original source access permissions are unchanged. The separate source register is for maintenance and should not be uploaded here.

## Local review

Open `docs/index.html` directly in a browser, or serve `docs/` with any static web server. Navigation, filtering, detail dialogs, downloads, and the print summary work without an application server. Keyboard navigation supports the section tabs, and task details use a native dialog.

The dashboard is a development summary, not an admissions application page. BSE is planning for Fall 2028, subject to remaining approvals and campus readiness. The first admit term and application dates are still open.
