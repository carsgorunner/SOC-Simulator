/* Cobalt Harbor's key controls, how they map to SOC 1 / SOC 2, and the evidence each produces.
 *
 * evidence(ctx) builds a sample of evidence rows. ctx = { n, r, type1, start, end, U }.
 * Each row: { cells: [...], exception: bool, why: "why it is or is not an exception" }.
 * Seeded exceptions only appear in Type 2 testing, because a Type 1 report looks at a single date.
 */
window.SOC = window.SOC || {};

(function () {
  const FIRST = ["Avery", "Blake", "Casey", "Devon", "Emery", "Finley", "Harper", "Indira", "Jules", "Kai", "Logan", "Mira", "Noor", "Owen", "Parker", "Quinn", "Rowan", "Sage", "Tariq", "Uma", "Vera", "Wes", "Yara", "Zane", "Ines", "Mateo", "Lena", "Omar", "Rhea", "Theo"];
  const LAST = ["Abara", "Brandt", "Castillo", "Dunn", "Eriksen", "Farouk", "Gallo", "Hale", "Iwata", "Jensen", "Kowal", "Lindqvist", "Moreau", "Nakamura", "Okafor", "Petrov", "Quill", "Rossi", "Sato", "Tran", "Ueda", "Varga", "Weiss", "Xu", "Young", "Zeller"];
  const DEVS = ["A. Brandt", "K. Iwata", "M. Okafor", "S. Lindqvist", "R. Castillo", "J. Tran", "L. Moreau"];
  const person = (r, U) => `${U.pick(r, FIRST)} ${U.pick(r, LAST)}`;

  function dates(ctx, n) {
    const { U, r } = ctx;
    if (ctx.type1) return U.spreadDates(r, U.addDays(ctx.end, -25), U.addDays(ctx.end, -5), n);
    return U.spreadDates(r, ctx.start, U.addDays(ctx.end, -3), n);
  }

  SOC.controls = [
    {
      id: "C-01",
      name: "New user access approval",
      desc: "New access to HarborPay and KeyGate is approved by the requester's manager and by Information Security before it is provisioned.",
      owner: "priya", freq: "adhoc", nature: "Manual", population: 64,
      soc1: "CO3", soc2: ["CC6.2", "CC6.3"],
      testText: "Inspected access request tickets for a sample of new users to confirm manager and Security approval were recorded before access was provisioned.",
      impact: "achieved",
      impactWhy: "One late approval out of 25. The user's access matched the approved role, and other access controls (quarterly reviews, MFA) worked. This is an exception to report, but the objective/criterion is still achieved.",
      mgmtResponse: "Management agrees. The provisioning script now refuses to run until the Security approval field is filled in (put in place October 2026).",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = dates(ctx, ctx.n);
        const exIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.6);
        return {
          columns: ["Ticket", "New user", "Requested", "Manager approved", "Security approved", "Access provisioned"],
          rows: ds.map((d, i) => {
            const mgr = U.addBizDays(d, U.int(r, 0, 1));
            let sec = U.addBizDays(mgr, U.int(r, 0, 1));
            let prov = U.addBizDays(sec, U.int(r, 0, 1));
            let ex = false, why = "Both approvals are dated on or before the provisioning date.";
            if (i === exIdx) {
              prov = U.addBizDays(mgr, 0);
              sec = U.addBizDays(prov, 2);
              ex = true;
              why = "Access was provisioned 2 business days BEFORE Security approved it.";
            }
            return { cells: [`ACC-${4100 + i * 3}`, person(r, U), U.fmt(d), U.fmt(mgr), U.fmt(sec), U.fmt(prov)], exception: ex, why };
          }),
        };
      },
    },
    {
      id: "C-02",
      name: "Terminated user access removal",
      desc: "When HR sends a termination notice, Information Security disables the person's KeyGate and HarborPay access within 1 business day of their termination date.",
      owner: "priya", freq: "adhoc", nature: "Manual", population: 18,
      soc1: "CO3", soc2: ["CC6.2", "CC6.3"],
      lead: "L-TERM",
      testText: "For all terminations in the period, compared the HR termination date with the date access was disabled in KeyGate. For late removals, inspected KeyGate sign-in logs for activity after termination.",
      impact: "achieved",
      impactWhy: "Two late removals, but sign-in logs show neither account was used after termination. That limits the impact. Report the exception, but the objective/criterion is still achieved.",
      mgmtResponse: "Management agrees. HR now gets an automatic termination task in Tessera when a manager records a last day, so notices no longer depend on managers remembering.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = dates(ctx, ctx.n);
        const lateIdx = ctx.type1 ? {} : { [Math.floor(ctx.n * 0.3)]: 6, [Math.floor(ctx.n * 0.75)]: 9 };
        return {
          columns: ["Employee", "Termination date", "Access disabled", "Business days", "Sign-ins after termination"],
          rows: ds.map((d, i) => {
            const late = lateIdx[i];
            const days = late || U.int(r, 0, 1);
            const off = U.addBizDays(d, days);
            const ex = !!late;
            return {
              cells: [person(r, U), U.fmt(d), U.fmt(off), String(days), "None"],
              exception: ex,
              why: ex ? `Disabled ${days} business days after termination (limit: 1). No sign-ins after termination.` : "Disabled within 1 business day.",
            };
          }),
        };
      },
    },
    {
      id: "C-03",
      name: "Quarterly user access review",
      desc: "Each quarter, system owners review all privileged HarborPay and production database access. Removals they ask for are tracked in Tessera until done.",
      owner: "priya", freq: "quarterly", nature: "Manual", population: 4,
      soc1: "CO3", soc2: ["CC6.3", "CC6.2"],
      testText: "Inspected a sample of quarterly access reviews for reviewer sign-off and checked that every requested removal was completed.",
      evidence(ctx) {
        const { U, r } = ctx;
        const qs = ctx.type1
          ? [["Q3 2026 (Jul–Sep)", "2026-09-30"]]
          : [["Q1 FY26 (Oct–Dec 2025)", "2026-01-15"], ["Q3 FY26 (Apr–Jun 2026)", "2026-07-15"]];
        return {
          columns: ["Quarter", "Due", "Completed", "Reviewer", "Users reviewed", "Removals requested", "Removals completed"],
          rows: qs.slice(0, Math.max(1, ctx.n)).map(([q, due]) => {
            const done = U.addDays(due, -U.int(r, 1, 6));
            const rem = U.int(r, 2, 7);
            return { cells: [q, U.fmt(due), U.fmt(done), "Priya Raman", String(U.int(r, 60, 95)), String(rem), String(rem)], exception: false, why: "Signed off on time. Every requested removal was completed." };
          }),
        };
      },
    },
    {
      id: "C-04",
      name: "MFA enforced for admin and remote access",
      desc: "KeyGate requires multi-factor authentication for all remote access and all administrative access to HarborPay and Stratus consoles.",
      owner: "priya", freq: "automated", nature: "Automated", population: 1,
      soc1: "CO3", soc2: ["CC6.1"],
      testText: "Inspected KeyGate authentication policies and watched a test sign-in that required a second factor (test of one).",
      evidence() {
        const rows = [
          ["Policy: HarborPay admin console", "MFA required", "MFA required"],
          ["Policy: VPN / remote access", "MFA required", "MFA required"],
          ["Policy: Stratus management console", "MFA required", "MFA required"],
          ["Legacy password-only sign-in", "Disabled", "Disabled"],
          ["Observed test sign-in (auditor present)", "Second-factor prompt", "Second-factor prompt"],
        ];
        return { columns: ["Setting / test", "Expected", "Observed"], rows: rows.map((c) => ({ cells: c, exception: false, why: "Observed matches expected." })) };
      },
    },
    {
      id: "C-05",
      name: "Change approval and peer review",
      desc: "Production changes are peer reviewed and approved by someone other than the developer before deployment. Forge branch protection enforces this. Emergency changes may be approved within 2 business days after deployment.",
      owner: "tomas", freq: "adhoc", nature: "Manual", population: 212,
      soc1: "CO4", soc2: ["CC8.1"],
      lead: "L-BRANCH",
      testText: "Inspected a sample of production changes for independent peer review and approval before deployment (or within 2 business days for emergency changes). Inspected Forge branch protection settings and their change history.",
      impact: "not_achieved",
      impactWhy: "Branch protection was turned off for about 3 weeks in March, and 3 of 25 sampled changes went to production with no review or approval. The preventive control did not run for part of the period, and nothing else made up for it. The change management objective/criterion was NOT achieved.",
      mgmtResponse: "Management agrees. Branch protection was switched back on March 25, 2026. All 41 changes deployed during the gap have since been reviewed after the fact, and none were unauthorized. Changing branch protection now needs approval from both the CTO and the CISO.",
      evidence(ctx) {
        const { U, r } = ctx;
        let ds;
        const marchDates = ["2026-03-04", "2026-03-11", "2026-03-19"];
        if (ctx.type1) ds = dates(ctx, ctx.n);
        else ds = dates(ctx, ctx.n - 3).filter((d) => d < "2026-03-02" || d > "2026-03-25").concat(marchDates);
        while (!ctx.type1 && ds.length < ctx.n) ds.push(U.addDays("2026-08-03", ds.length));
        ds = ds.slice(0, ctx.n).sort();
        const emergencyIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.2);
        return {
          columns: ["Change", "Type", "Developer", "Peer reviewer", "Approver", "Approved", "Deployed"],
          rows: ds.map((d, i) => {
            const dev = U.pick(r, DEVS);
            let rev = U.pick(r, DEVS.filter((x) => x !== dev));
            let appr = "T. Reyes";
            let apprDate = U.addBizDays(d, -U.int(r, 1, 3));
            let type = "Standard";
            let ex = false, why = "Independent peer review and approval before deployment.";
            if (marchDates.includes(d) && !ctx.type1) {
              rev = "— none —"; appr = "— none —"; apprDate = null; ex = true;
              why = "Deployed with no peer review and no approval (branch protection was off in March).";
            } else if (i === emergencyIdx) {
              type = "Emergency"; apprDate = U.addBizDays(d, 1);
              why = "Emergency change approved 1 business day after deployment. Policy allows up to 2, so this is NOT an exception.";
            }
            return { cells: [`CHG-${2300 + i * 7}`, type, dev, rev, appr, U.fmt(apprDate), U.fmt(d)], exception: ex, why };
          }),
        };
      },
    },
    {
      id: "C-06",
      name: "Daily backups and quarterly restore test",
      desc: "HarborPay production databases are backed up every day. Beacon alerts IT Operations to failures, which are ticketed and fixed. A restore is tested every quarter.",
      owner: "marcus", freq: "daily", nature: "Manual", population: 365,
      soc1: "CO5", soc2: ["A1.2", "A1.3"],
      testText: "Inspected backup job logs for a sample of days. For failed jobs, inspected the incident ticket and the successful rerun. Inspected quarterly restore test results.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = dates(ctx, ctx.n);
        const failIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.45);
        return {
          columns: ["Date", "Job", "Result", "Failure ticket", "Rerun"],
          rows: ds.map((d, i) => {
            if (i === failIdx) return { cells: [U.fmt(d), "hp-prod-db-full", "FAILED", "INC-7731", "Succeeded same day"], exception: false, why: "The failure was ticketed and the rerun succeeded the same day. The control did its job, so this is NOT an exception." };
            return { cells: [U.fmt(d), "hp-prod-db-full", "Succeeded", "—", "—"], exception: false, why: "Backup succeeded." };
          }),
        };
      },
    },
    {
      id: "C-07",
      name: "Payroll input edit checks",
      desc: "HarborPay automatically rejects or flags unusual client input: pay-rate changes over 100% without a client override, more than 120 hours a week, missing bank details and duplicate employee IDs.",
      owner: "tomas", freq: "automated", nature: "Automated", population: 1,
      soc1: "CO1", soc2: ["PI1.2"],
      testText: "Reperformed the edit checks by submitting test transactions in the test environment and comparing the results to the configured rules. Confirmed the production configuration matches.",
      evidence() {
        const rows = [
          ["Pay rate +300%, no client override", "Rejected", "Rejected"],
          ["126 hours in one weekly period", "Flagged for client review", "Flagged for client review"],
          ["Missing bank routing number", "Rejected", "Rejected"],
          ["Duplicate employee ID in upload", "Rejected", "Rejected"],
          ["Normal 40-hour timesheet", "Accepted", "Accepted"],
        ];
        return { columns: ["Test input", "Expected", "Actual"], rows: rows.map((c) => ({ cells: c, exception: false, why: "Actual matches expected." })) };
      },
    },
    {
      id: "C-08",
      name: "Payroll funding reconciliation",
      desc: "For each payroll run, Finance reconciles the payroll register total to the bank funding total. A reviewer signs off within 1 business day.",
      owner: "dana", freq: "daily", nature: "Manual", population: 250,
      soc1: "CO2", soc2: ["PI1.4", "PI1.3"],
      lead: "L-RECON",
      testText: "Inspected a sample of payroll funding reconciliations to confirm totals agreed, variances were explained, and review was signed off within 1 business day.",
      impact: "achieved",
      impactWhy: "One reconciliation was reviewed 4 business days late. The totals agreed and there was no variance, so nothing was misstated. Report the exception, but the objective/criterion is still achieved.",
      mgmtResponse: "Management agrees. A named backup reviewer is now set in the close calendar whenever the Controller is out.",
      evidence(ctx) {
        const { U, r } = ctx;
        let ds = dates(ctx, ctx.n);
        const lateIdx = ctx.type1 ? -1 : ds.findIndex((d) => d >= "2026-06-01");
        return {
          columns: ["Run date", "Register total", "Bank funding", "Variance", "Preparer", "Reviewer", "Reviewed"],
          rows: ds.map((d, i) => {
            const amt = U.int(r, 1800000, 4200000) + U.int(r, 0, 99) / 100;
            const june = d >= "2026-06-08" && d <= "2026-06-19";
            const reviewer = june || i === lateIdx ? "A. Kim (Asst. Controller)" : "Dana Whitfield";
            let rev = U.addBizDays(d, U.int(r, 0, 1));
            let ex = false, why = "Totals agree and review was signed off within 1 business day.";
            if (i === lateIdx) { rev = U.addBizDays(d, 4); ex = true; why = "Signed off 4 business days after the run (limit: 1), while the Controller was on leave. Totals agreed."; }
            return { cells: [U.fmt(d), U.money(amt), U.money(amt), "$0.00", "J. Ortiz", reviewer, U.fmt(rev)], exception: ex, why };
          }),
        };
      },
    },
    {
      id: "C-09",
      name: "Tax filing reconciliation and review",
      desc: "Each month, Finance reconciles client tax liabilities in the general ledger to the amounts deposited and filed, and the Controller reviews it before the filing deadline.",
      owner: "dana", freq: "monthly", nature: "Manual", population: 12,
      soc1: "CO6", soc2: ["PI1.4", "PI1.3"],
      testText: "Inspected a sample of monthly tax reconciliations for agreement between the general ledger and the filings, and for Controller review before the deadline.",
      evidence(ctx) {
        const { U, r } = ctx;
        const months = ctx.type1 ? [["August 2026", "2026-09-15"]] : [["December 2025", "2026-01-15"], ["May 2026", "2026-06-15"]];
        return {
          columns: ["Month", "GL liability", "Filed / deposited", "Due", "Filed", "Reviewed by"],
          rows: months.slice(0, Math.max(1, ctx.n)).map(([m, due]) => {
            const amt = U.int(r, 9000000, 14000000) + U.int(r, 0, 99) / 100;
            return { cells: [m, U.money(amt), U.money(amt), U.fmt(due), U.fmt(U.addBizDays(due, -U.int(r, 2, 5))), "Dana Whitfield"], exception: false, why: "Amounts agree. Filed and reviewed before the deadline." };
          }),
        };
      },
    },
    {
      id: "C-10",
      name: "Security incident response",
      desc: "Beacon alerts are triaged. Confirmed security incidents are logged in Tessera, triaged within 1 business day, resolved, and given a documented root cause. A tabletop exercise is run every year.",
      owner: "marcus", freq: "adhoc", nature: "Manual", population: 9,
      soc1: "CO5", soc2: ["CC7.3", "CC7.4"],
      testText: "Inspected all security incidents in the period for timely triage, resolution and root cause documentation. Inspected the annual tabletop exercise report.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = dates(ctx, ctx.n);
        const kinds = ["Phishing — credential reported", "Malware alert on laptop", "Suspicious sign-in (impossible travel)", "Misdirected payroll file", "Brute-force attempt on VPN"];
        return {
          columns: ["Incident", "Summary", "Severity", "Detected", "Triaged", "Resolved", "Root cause documented"],
          rows: ds.map((d, i) => ({
            cells: [`SEC-${310 + i * 4}`, U.pick(r, kinds), U.pick(r, ["Sev 2", "Sev 3", "Sev 3", "Sev 4"]), U.fmt(d), U.fmt(U.addBizDays(d, U.int(r, 0, 1))), U.fmt(U.addBizDays(d, U.int(r, 2, 8))), "Yes"],
            exception: false,
            why: "Triaged within 1 business day, resolved, root cause documented.",
          })),
        };
      },
    },
    {
      id: "C-11",
      name: "New hire screening and security training",
      desc: "New hires pass a background check before their start date and finish security awareness training within 30 days of starting.",
      owner: "helen", freq: "adhoc", nature: "Manual", population: 40,
      soc1: null, soc2: ["CC1.4", "CC2.2"],
      lead: "L-TRAIN",
      testText: "Inspected a sample of new hires for background check clearance before the start date and for training completion within 30 days.",
      impact: "achieved",
      impactWhy: "3 of 25 new hires finished training 44–61 days after starting. This control did not operate effectively, but the criteria are still met through other controls: policy sign-off on day one and annual training for all staff. Report the exception.",
      mgmtResponse: "Management agrees. Training reminders were broken during the move to the new learning platform in spring 2026. Escalation to managers on day 25 has been added.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = dates(ctx, ctx.n);
        const lateDays = ctx.type1 ? {} : { [Math.floor(ctx.n * 0.4)]: 44, [Math.floor(ctx.n * 0.5)]: 52, [Math.floor(ctx.n * 0.56)]: 61 };
        return {
          columns: ["New hire", "Start date", "Background check cleared", "Training completed", "Days to train"],
          rows: ds.map((d, i) => {
            const days = lateDays[i] || U.int(r, 2, 27);
            const ex = days > 30;
            return {
              cells: [person(r, U), U.fmt(d), U.fmt(U.addDays(d, -U.int(r, 3, 14))), U.fmt(U.addDays(d, days)), String(days)],
              exception: ex,
              why: ex ? `Training finished ${days} days after start (limit: 30).` : "Background check cleared before start. Training finished within 30 days.",
            };
          }),
        };
      },
    },
    {
      id: "C-12",
      name: "Annual risk assessment",
      desc: "Every year, the Risk Committee performs and documents a risk assessment covering fraud, technology and vendor risks. Leadership approves it and it is presented to the Board.",
      owner: "marcus", freq: "annual", nature: "Manual", population: 1,
      soc1: null, soc2: ["CC3.1", "CC3.2"],
      testText: "Inspected the annual risk assessment for scope, leadership approval and presentation to the Board.",
      evidence() {
        return {
          columns: ["Document", "Dated", "Approved by", "Presented to"],
          rows: [{ cells: ["FY2026 Enterprise Risk Assessment", "Feb 12, 2026", "CEO, CFO, CTO", "Board of Directors (Feb 26, 2026)"], exception: false, why: "Performed, approved and presented to the Board." }],
        };
      },
    },
  ];

  SOC.controlById = (id) => SOC.controls.find((c) => c.id === id);

  // How many items the methodology says to test.
  SOC.sampleSizeFor = function (control, isType1) {
    if (isType1) return 1;
    switch (control.freq) {
      case "annual": return 1;
      case "quarterly": return 2;
      case "monthly": return 2;
      case "weekly": return 5;
      case "daily": return 25;
      case "automated": return 1;
      case "adhoc": return Math.min(25, control.population);
      default: return 25;
    }
  };
})();
