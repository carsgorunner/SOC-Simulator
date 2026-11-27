# SOC Audit Simulator

A single-player training simulator that walks you through a SOC 1 or SOC 2 examination from start to finish. You play a new audit associate at a fictional CPA firm (Ashgrove & Vale LLP) auditing a fictional payroll SaaS company (Cobalt Harbor Payroll, Inc.).

All companies, people and products are fictional. Report wording is simplified and paraphrased for teaching. It is not AICPA illustrative language.

## Running it

No build step and no dependencies. Open `index.html` in any modern browser. Progress saves to the browser's localStorage. Use **Restart engagement** in the sidebar to start over.

## The engagement flow

| # | Phase | What the player does | What it teaches |
|---|-------|----------------------|-----------------|
| 0 | Briefing | Meets the client, systems and people. Reads a SOC 1 vs SOC 2 comparison. | What SOC reports are for, and Type 1 vs Type 2 |
| 1 | Plan & scope | Reads the CFO's memo. Picks the report, type, period, subservice method and TSC categories. | Matching the report to its readers; carve-out vs inclusive; scoping |
| 2 | Walkthroughs | Interviews 5 process owners, with a 40-minute budget each. | Good interview technique; finding controls and "leads" (known problems) |
| 3 | Objectives & criteria | Maps 12 controls to SOC 1 objectives or SOC 2 criteria, or marks them out of scope. | How controls tie to objectives/criteria; scope depends on the report |
| 4 | Test controls | Picks procedures and a sample size, inspects generated evidence, flags exceptions, judges their impact. | Sampling, evidence quality, exceptions vs. failed objectives |
| 5 | Build the report | Chooses which description items to include, the CUECs and CSOCs, flags errors in management's assertion, and forms an opinion. | The five sections of a SOC report and how the opinion follows from results |
| 6 | Issued report | Gets a scorecard and the full generated report, printable to PDF. | |

### Built-in teaching moments
- **Branch protection gap (C-05).** Turned off for 3 weeks in March. You only find out by asking Tomás. Type 2 sample testing catches it and the opinion is **qualified**. A Type 1 (as of Sep 30) is **clean**, which shows the difference between the two types.
- **Exceptions that don't fail the objective.** Late terminations (no activity after termination), a late approval, a late reconciliation review, late training.
- **Traps that aren't exceptions.** A failed backup that was ticketed and rerun the same day; an emergency change approved within the policy window.
- **SOC 1 vs SOC 2 scoping.** HR and risk assessment controls are out of scope for SOC 1. Processing Integrity controls are out of scope for SOC 2, because the client only asked for Security and Availability.

## Project layout

```
index.html              entry point (scripts load in order; no modules, so file:// works)
css/styles.css          all styling (light and dark, print styles for the report)
js/core/util.js         seeded RNG, date math, DOM helper h()
js/core/state.js        game state, localStorage, scope/mapping rules, scoring
js/core/components.js   shared UI (mentor notes, cards, tables, buttons)
js/data/scenario.js     fictional company, systems, people, period
js/data/frameworks.js   SOC 1 objectives, SOC 2 criteria (subset), sampling, opinions
js/data/controls.js     12 controls, their mappings and evidence generators
js/data/interviews.js   interview questions, answers, leads
js/data/planning.js     client memo, scoping questions, report-builder content
js/phases/*.js          one file per phase screen
js/app.js               navigation, sidebar, render loop
```

### Adding content
- **New control:** add an entry to `SOC.controls` in `controls.js` with `soc1`/`soc2` mappings and an `evidence(ctx)` generator. Mark exception rows with `exception: true`, and set `impact` and `mgmtResponse` if it has exceptions. Then make it discoverable by adding `reveals: { controls: ["C-13"] }` to an interview question.
- **New process owner:** add the person to `scenario.people` and a matching key in `SOC.interviews`.
- **New scenario/company:** the data files are the whole scenario. Copy them and swap in new content.

## Roadmap ideas
- More scenarios (e.g. a data center colocation provider for SOC 2 Confidentiality, a bank-trust processor for SOC 1)
- Evidence documents to open (ticket screenshots, policy PDFs) instead of only tables
- Inclusive method playthrough with a cooperating subservice org
- Bridge letters, SOC 3 generation, and user-entity perspective (reading a SOC report as a customer)
- Timed fieldwork / budget-hour mechanics, and review notes from the manager to clear
- Optional AI-driven free-text interviews
