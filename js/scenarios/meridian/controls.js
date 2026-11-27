/* Meridian's key controls (SOC 1 objectives) and the evidence each produces.
 * evidence(ctx): ctx = { n, r, type1, start, end, U }. Exceptions only appear in Type 2 testing.
 */
window.SOC = window.SOC || {};

(function () {
  const ev = SOC.ev;
  const BANKS = ["First Larkspur Bank", "Hollow Creek Savings", "Pinecrest Community Bank", "Bayview National", "Red Mesa Bank & Trust", "Cedar Valley Bank"];
  const SECURITIES = ["US Treasury 4.25% 2031", "Muni GO 3.10% 2034", "S&P 500 index fund", "Corporate bond 5.0% 2029", "Total market ETF", "Agency MBS pool", "Intl equity fund"];

  SOC.pack("meridian").controls = [
    {
      id: "M-01",
      name: "Account setup verification",
      desc: "A second person checks each new trust account against the signed trust agreement (account type, fee schedule, investment objective, bank officer) before the account is activated.",
      owner: "elena", freq: "adhoc", nature: "Manual", population: 120,
      soc1: "CO1",
      testText: "For a sample of new accounts, agreed the TrustLedger setup to the signed trust agreement and inspected the second-person verification sign-off before activation.",
      evidence(ctx) {
        const { U, r } = ctx;
        return {
          columns: ["Account", "Bank", "Agreement signed", "Set up by", "Verified by", "Verified", "Activated"],
          rows: ev.dates(ctx, ctx.n).map((d, i) => {
            const ver = U.addBizDays(d, U.int(r, 1, 2));
            return { cells: [`TA-${70300 + i * 13}`, U.pick(r, BANKS), U.fmt(d), "K. Dunn", "E. Voss", U.fmt(ver), U.fmt(U.addBizDays(ver, U.int(r, 0, 1)))], exception: false, why: "Verified by a second person before activation. Setup agrees to the agreement." };
          }),
        };
      },
    },
    {
      id: "M-02",
      name: "Large trade approval and blotter review",
      desc: "Trades over $250,000 need approval from both the bank's trust officer and Meridian Operations before they're sent to Granite. Operations reviews the full daily trade blotter against bank instructions.",
      owner: "elena", freq: "daily", nature: "Manual", population: 250,
      soc1: "CO2",
      testText: "For a sample of days, inspected the trade blotter review sign-off and checked that every trade over $250,000 had both approvals before it was sent.",
      evidence(ctx) {
        const { U, r } = ctx;
        const trapIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.35);
        return {
          columns: ["Trade date", "Largest trade", "Amount", "Bank officer approval", "Meridian approval", "Blotter reviewed by"],
          rows: ev.dates(ctx, ctx.n).map((d, i) => {
            if (i === trapIdx) return { cells: [U.fmt(d), U.pick(r, SECURITIES), U.money(249900), "Yes", "— (not required)", "E. Voss"], exception: false, why: "$249,900 is under the $250,000 threshold, so one approval is enough. NOT an exception." };
            const amt = U.int(r, 260000, 4800000);
            return { cells: [U.fmt(d), U.pick(r, SECURITIES), U.money(amt), "Yes", "Yes", "E. Voss"], exception: false, why: "Both approvals before sending. Blotter reviewed." };
          }),
        };
      },
    },
    {
      id: "M-03",
      name: "Daily custody reconciliation",
      desc: "Every day, MatchPoint matches TrustLedger holdings and cash to Granite's custody files. Differences (breaks) over $1,000 must be investigated and resolved within 5 business days, and the Reconciliation Manager reviews the break aging report daily.",
      owner: "raj", freq: "daily", nature: "Manual", population: 250,
      soc1: "CO4",
      testText: "For a sample of days, inspected the MatchPoint reconciliation and the break aging report for review sign-off and for breaks open longer than 5 business days.",
      impact: "not_achieved",
      impactWhy: "On 5 of 25 sampled days (all January–February 2026, right after the MatchPoint go-live), nobody reviewed the aging report, and dozens of breaks, some over $1 million, stayed open past 30 days. The reconciliation is the main control over whether client holdings are right, and nothing made up for it during those weeks. CO4 was NOT achieved.",
      mgmtResponse: "Management agrees. The aging report wasn't set up in MatchPoint until February 27, 2026. All breaks from the gap were resolved by March 20, 2026, and no client losses resulted. A go-live checklist now requires every review report to be working before a system switch.",
      evidence(ctx) {
        const { U, r } = ctx;
        const bad = ["2026-01-14", "2026-01-28", "2026-02-05", "2026-02-12", "2026-02-24"];
        const ds = ev.datesWith(ctx, ctx.n, bad, ["2026-01-05", "2026-03-06"]);
        return {
          columns: ["Date", "Tool", "Breaks", "Open > 5 business days", "Largest open break", "Aging report reviewed by", "Reviewed"],
          rows: ds.map((d) => {
            const isBad = !ctx.type1 && bad.includes(d);
            const tool = d >= "2026-01-05" ? "MatchPoint" : "Legacy recon";
            if (isBad) {
              const aged = U.int(r, 22, 48);
              return { cells: [U.fmt(d), tool, String(aged + U.int(r, 5, 15)), String(aged), U.money(U.int(r, 650000, 1400000) + 0.5), "— not reviewed —", "—"], exception: true, why: `Aging report not reviewed. ${aged} breaks open longer than 5 business days.` };
            }
            return { cells: [U.fmt(d), tool, String(U.int(r, 0, 9)), "0", U.money(U.int(r, 0, 900) + 0.25), "R. Patel", U.fmt(d)], exception: false, why: "Reviewed the same day. No breaks over 5 business days old." };
          }),
        };
      },
    },
    {
      id: "M-04",
      name: "Income posting review",
      desc: "Dividends and interest are posted to client accounts from Granite's daily income report, and Operations reviews posted income against the report within 2 business days of payable date.",
      owner: "elena", freq: "daily", nature: "Manual", population: 250,
      soc1: "CO3",
      testText: "For a sample of days, agreed posted income to Granite's income report and inspected the review sign-off for timeliness.",
      impact: "achieved",
      impactWhy: "One day's income was posted and reviewed 6 business days late during a corporate action backlog. The amounts were correct and clients were credited back to the payable date. Report the exception; CO3 is still achieved.",
      mgmtResponse: "Management agrees. Temporary staff are now arranged ahead of the May dividend season.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = ev.dates(ctx, ctx.n);
        const exIdx = ctx.type1 ? -1 : ds.findIndex((d) => d >= "2026-05-01");
        return {
          columns: ["Payable date", "Income per Granite", "Income posted", "Posted & reviewed", "Business days", "Reviewer"],
          rows: ds.map((d, i) => {
            const amt = U.int(r, 40000, 900000) + U.int(r, 0, 99) / 100;
            const days = i === exIdx ? 6 : U.int(r, 0, 2);
            return {
              cells: [U.fmt(d), U.money(amt), U.money(amt), U.fmt(U.addBizDays(d, days)), String(days), "M. Sato"],
              exception: i === exIdx,
              why: i === exIdx ? "Reviewed 6 business days after payable date (limit: 2). Amounts agree." : "Amounts agree. Reviewed within 2 business days.",
            };
          }),
        };
      },
    },
    {
      id: "M-05",
      name: "Pricing tolerance check",
      desc: "TrustLedger automatically flags any price from Apex that moves more than 5% in a day or hasn't changed in 3 days. A valuation analyst must clear each flag with a second source before statements are produced.",
      owner: "samuel", freq: "automated", nature: "Automated", population: 1,
      soc1: "CO5",
      testText: "Inspected the tolerance settings, ran test prices through the check to confirm it flags them (reperformance), and inspected how one day's flags were cleared.",
      evidence() {
        return ev.fixedRows(["Test", "Expected", "Observed"], [
          ["Configured day-over-day tolerance", "5%", "5%"],
          ["Configured stale-price threshold", "3 days", "3 days"],
          ["Test price +7.2% day-over-day", "Flagged", "Flagged"],
          ["Test price unchanged 4 days", "Flagged", "Flagged"],
          ["Test price +1.1%", "Not flagged", "Not flagged"],
          ["Sample day's 14 flags cleared with second source", "14 of 14", "14 of 14"],
        ]);
      },
    },
    {
      id: "M-06",
      name: "Quarterly fee reasonableness review",
      desc: "TrustLedger calculates fees automatically from each account's fee schedule. Every quarter, Client Reporting recalculates fees for a selection of accounts and investigates differences over $50.",
      owner: "samuel", freq: "quarterly", nature: "Manual", population: 4,
      soc1: "CO6",
      testText: "Inspected a sample of quarterly fee reviews and reperformed the fee calculation for selected accounts.",
      evidence(ctx) {
        const { U, r } = ctx;
        const qs = ctx.type1 ? [["Q3 2026 (Jul–Sep)", "2026-09-24"]] : [["Q4 2025 (Oct–Dec)", "2026-01-09"], ["Q2 2026 (Apr–Jun)", "2026-07-10"]];
        return {
          columns: ["Quarter", "Completed", "Accounts recalculated", "Differences > $50", "Resolved", "Reviewer"],
          rows: qs.map(([q, d]) => {
            const diffs = U.int(r, 0, 2);
            return { cells: [q, U.fmt(d), String(U.int(r, 40, 60)), String(diffs), diffs ? `${diffs} of ${diffs}` : "—", "S. Okoro"], exception: false, why: "Review done. Any differences were resolved." };
          }),
        };
      },
    },
    {
      id: "M-07",
      name: "Client statement quality check",
      desc: "Before monthly statements are released, Client Reporting checks a selection of statements against TrustLedger (holdings, transactions, market values) and signs off the release.",
      owner: "samuel", freq: "monthly", nature: "Manual", population: 12,
      soc1: "CO6",
      testText: "For a sample of months, inspected the statement quality check and release sign-off, and agreed selected statements to TrustLedger.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ms = ctx.type1 ? [["August 2026", "2026-09-04"]] : [["November 2025", "2025-12-05"], ["June 2026", "2026-07-07"]];
        return {
          columns: ["Month", "Statements checked", "Errors found", "Corrected before release", "Release signed off"],
          rows: ms.map(([m, d]) => {
            const err = U.int(r, 0, 1);
            return { cells: [m, String(U.int(r, 25, 40)), String(err), err ? "Yes" : "—", `S. Okoro, ${U.fmt(d)}`], exception: false, why: "Checked and signed off before release. Errors found were fixed." };
          }),
        };
      },
    },
    {
      id: "M-08",
      name: "Quarterly TrustLedger access review",
      desc: "Every quarter, department heads review all TrustLedger user roles. Access that isn't needed is removed through a ticket.",
      owner: "beth", freq: "quarterly", nature: "Manual", population: 4,
      soc1: "CO7",
      testText: "Inspected a sample of quarterly access reviews for complete user lists, reviewer sign-off and completed removals.",
      evidence(ctx) {
        const { U, r } = ctx;
        const qs = ctx.type1 ? [["Q3 2026 (Jul–Sep)", "2026-09-29"]] : [["Q1 FY26 (Oct–Dec 2025)", "2025-12-19"], ["Q3 FY26 (Apr–Jun 2026)", "2026-06-26"]];
        return {
          columns: ["Quarter", "Completed", "Users reviewed", "Removals requested", "Removals completed"],
          rows: qs.map(([q, d]) => {
            const rem = U.int(r, 1, 6);
            return { cells: [q, U.fmt(d), String(U.int(r, 140, 170)), String(rem), String(rem)], exception: false, why: "Completed on time. Every requested removal was done." };
          }),
        };
      },
    },
    {
      id: "M-09",
      name: "Terminated user access removal",
      desc: "IT disables TrustLedger access within 1 business day of an employee's termination date.",
      owner: "beth", freq: "adhoc", nature: "Manual", population: 11,
      soc1: "CO7",
      testText: "For all terminations in the period, compared the termination date to the date TrustLedger access was disabled, and inspected sign-in logs for any late removals.",
      impact: "achieved",
      impactWhy: "One account was disabled 4 business days late. The logs show no sign-ins after termination. Report the exception; CO7 is still achieved.",
      mgmtResponse: "Management agrees. HR terminations now open an IT ticket automatically.",
      evidence(ctx) {
        const { U, r } = ctx;
        const exIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.5);
        return {
          columns: ["Employee", "Termination date", "Access disabled", "Business days", "Sign-ins after termination"],
          rows: ev.dates(ctx, ctx.n).map((d, i) => {
            const days = i === exIdx ? 4 : U.int(r, 0, 1);
            return { cells: [ev.person(r), U.fmt(d), U.fmt(U.addBizDays(d, days)), String(days), "None"], exception: i === exIdx, why: i === exIdx ? "Disabled 4 business days after termination (limit: 1). No sign-ins afterward." : "Disabled within 1 business day." };
          }),
        };
      },
    },
    {
      id: "M-10",
      name: "TrustLedger change approval",
      desc: "Changes to TrustLedger are tested by QA, approved by the business owner, and moved to production by a release engineer who didn't write the code.",
      owner: "beth", freq: "adhoc", nature: "Manual", population: 60,
      soc1: "CO8",
      testText: "For a sample of changes, inspected QA test evidence, business approval before deployment, and that the deployer was not the developer.",
      evidence(ctx) {
        const { U, r } = ctx;
        const devs = ["A. Gallo", "T. Weiss", "N. Farouk", "L. Hale"];
        return {
          columns: ["Change", "Developer", "QA passed", "Business approval", "Deployed by", "Deployed"],
          rows: ev.dates(ctx, ctx.n).map((d, i) => ({
            cells: [`REL-${610 + i * 3}`, U.pick(r, devs), U.fmt(U.addBizDays(d, -U.int(r, 2, 4))), U.fmt(U.addBizDays(d, -1)), "P. Young (release eng.)", U.fmt(d)],
            exception: false,
            why: "Tested, approved before deployment, and deployed by someone other than the developer.",
          })),
        };
      },
    },
  ];
})();
