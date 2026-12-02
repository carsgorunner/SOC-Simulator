# SOC Audit Simulator

A single-player training simulator that walks you through a SOC 1 or SOC 2 examination from start to finish. You play a new audit associate at a fictional CPA firm (Ashgrove & Vale LLP) and pick one of three fictional clients.

**▶ Play it in your browser: https://carsgorunner.github.io/SOC-Simulator/** (nothing to install; progress saves in your browser)

## Scenarios

| Client | Industry | Report | Difficulty | What it teaches |
|--------|----------|--------|------------|-----------------|
| **Cobalt Harbor Payroll** | Cloud payroll SaaS | SOC 1 or SOC 2 | Starter | Choosing SOC 1 vs SOC 2; carve-out method; exceptions vs. failed objectives. Hidden issue: change approvals switched off for 3 weeks in March (qualified on change management). |
| **Ironvale Data Centers** | Colocation + backup tape vaulting | SOC 2 (Security, Availability, Confidentiality) | Intermediate | Physical and environmental controls; the **inclusive** method (the guard company is tested); Confidentiality. Hidden issue: a new shredding vendor never sent destruction certificates, and 2 tapes are missing (qualified on C1.2). |
| **Meridian Trust Services** | Trust accounting for community banks | SOC 1 | Advanced | Custody reconciliation, valuation, fees; vendor vs. subservice organization (pricing feed); bridge letters for Dec 31 year-ends. Hidden issue: a reconciliation tool conversion left breaks unreviewed for 7 weeks (qualified on CO4). |

Every scenario also has "traps": items that look like exceptions but aren't, because the control did its job.

### Evidence documents
During testing, every evidence row has a 📄 button that opens the underlying document, and each control links to the client policy that sets its rules. The document types are:

| Type | Looks like | Used for |
|------|-----------|----------|
| Ticket | App screen with fields and a date-ordered activity history | Access requests, change tickets, incidents |
| Log | Raw monospace system log export | Terminations, backups, visitor logs, environmental alerts |
| Report | Signed report on letterhead | Reconciliations, access reviews, generator tests |
| Certificate | Formal certificate of destruction, or "no matching document" if missing | Media destruction |
| Record | System record view | HR records, account setups, tape receipts |
| Config | Screen captured during a live session | Automated controls (MFA, edit checks, CCTV retention) |

Documents are built from the evidence row, so they always agree with the table. They show the evidence the way an auditor actually sees it. Footers note how each item was obtained (system export, observed live, or not provided).

All companies, people and products are fictional. Report wording is simplified and paraphrased for teaching. It is not AICPA illustrative language.

## Running it

No build step, no install, no internet connection needed.

1. Open the project folder (`Documents\SOC Simulator`) in File Explorer.
2. Double-click `index.html`. It opens in your default browser (Edge or Chrome work best).
   - If it opens in another app, right-click `index.html` → **Open with** → choose your browser.
   - Or from PowerShell: `Start-Process "$HOME\Documents\SOC Simulator\index.html"`
3. Bookmark the page so you can get back to it quickly.

Progress saves automatically in that browser (localStorage), so closing the tab is fine. Use **Restart engagement** in the sidebar to start over. Progress doesn't carry over between browsers or computers.

## The engagement flow

| # | Phase | What the player does | What it teaches |
|---|-------|----------------------|-----------------|
| 0 | Briefing | Picks a client. Meets its systems and people. Reads a SOC 1 vs SOC 2 comparison. | What SOC reports are for, and Type 1 vs Type 2 |
| 1 | Plan & scope | Reads the client's memo. Picks the report, type, period, subservice method and TSC categories, plus scenario-specific questions. | Matching the report to its readers; carve-out vs inclusive; scoping |
| 2 | Walkthroughs | Interviews 4–5 process owners, with a 30-minute budget each. | Good interview technique; finding controls and "leads" (known problems) |
| 3 | Objectives & criteria | Maps 10–12 controls to SOC 1 objectives or SOC 2 criteria, or marks them out of scope. | How controls tie to objectives/criteria; scope depends on the report |
| 4 | Test controls | Reads the control's policy, picks procedures and a sample size, inspects generated evidence (with a 📄 underlying document for every row), flags exceptions, judges their impact. | Sampling, evidence quality, exceptions vs. failed objectives |
| 5 | Build the report | Chooses which description items to include, the CUECs and CSOCs, flags errors in management's assertion, and forms an opinion. | The five sections of a SOC report and how the opinion follows from results |
| 6 | Issued report | Gets a scorecard and the full generated report, printable to PDF. | |

### Built-in teaching moments
- **Hidden issues you only learn about by asking.** Each client has one serious problem during the period (see the Scenarios table). The right walkthrough question reveals it. Type 2 testing catches it and the opinion is **qualified**. A Type 1 of the same client is **clean**, which shows the difference between the two types.
- **Exceptions that don't fail the objective.** For example late terminations with no activity afterward, a missing escort record disproved by CCTV, or income posted late but credited back to the payable date.
- **Traps that aren't exceptions.** A failed backup rerun the same day, an emergency change approved within policy, an aborted generator test retested the same month, a trade just under the dual-approval threshold.
- **Scoping.** In Cobalt Harbor, HR and risk assessment controls are out of scope for SOC 1, and Processing Integrity controls are out of scope for SOC 2.

## Project layout

```
index.html              entry point (scripts load in order; no modules, so file:// works)
css/styles.css          all styling (light and dark, print styles for the report)
js/core/util.js         seeded RNG, date math, DOM helper h()
js/core/state.js        game state, localStorage, scope/mapping rules, scoring
js/core/components.js   shared UI (mentor notes, cards, tables, buttons)
js/core/scenarios.js    scenario pack registry, loadScenario(), sampling rules, evidence helpers
js/core/documents.js    evidence document renderers (ticket, log, report, ...) and the modal viewer
js/data/frameworks.js   SOC 2 criteria (subset), sampling guide, opinion types
js/scenarios/<id>/      one folder per client:
  scenario.js           company, systems, people, period, subservice org, SOC 1 objectives, debrief text
  controls.js           controls, their mappings and evidence generators
  interviews.js         interview questions, answers, leads
  planning.js           client memo, scoping questions, report-builder content, management assertion
  documents.js          document type and source system per control, and the client's policies
js/phases/*.js          one file per phase screen (scenario-agnostic)
js/app.js               navigation, sidebar, render loop
```

### Adding content
- **New control:** add an entry to the pack's `controls` with `soc1`/`soc2` mappings and an `evidence(ctx)` generator. Mark exception rows with `exception: true`, and set `impact` and `mgmtResponse` if it has exceptions. Then make it discoverable by adding `reveals: { controls: ["X-11"] }` to an interview question. Control IDs must be unique across all scenarios, because they seed the evidence generator.
- **New process owner:** add the person to `scenario.people` and a matching key in the pack's `interviews`.
- **New scenario:** copy a folder under `js/scenarios/`, change every `SOC.pack("<id>")`, and add its five `<script>` tags to `index.html`. Set `reports` to `["SOC1"]`, `["SOC2"]` or both, `subservice.method` to `"carveout"` or `"inclusive"` (inclusive packs have no CSOCs), and `meta` for the picker card.

## Roadmap ideas
- More scenarios (e.g. a healthcare claims processor with Privacy, a SOC 1 + SOC 2 combined engagement)
- Evidence that only shows up in the documents (e.g. a ticket comment that contradicts the table)
- Write a bridge letter, SOC 3 generation, and user-entity perspective (reading a SOC report as a customer)
- Timed fieldwork / budget-hour mechanics, and review notes from the manager to clear
- Optional AI-driven free-text interviews
