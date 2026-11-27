/* Ironvale's key controls (SOC 2 mappings) and the evidence each produces.
 * evidence(ctx): ctx = { n, r, type1, start, end, U }. Exceptions only appear in Type 2 testing.
 */
window.SOC = window.SOC || {};

(function () {
  const ev = SOC.ev;
  const FAC = ["RDG-1", "RDG-2", "RDG-3"];
  const GUARDS = ["S. Ortega", "D. Banks", "M. Yusuf", "P. Lund", "K. Rios"];
  const CUSTOMERS = ["Brightloom", "Quarry Labs", "Tidewater Analytics", "Kestrel HR", "Northpine Health", "Amberline", "Copperfield CRM", "Vantage Ledger"];

  SOC.pack("ironvale").controls = [
    {
      id: "I-01",
      name: "Badge access approval",
      desc: "Data center badges are issued only after approval: by one of the customer's authorized contacts in VaultLink (for customer staff), or by an Ironvale manager (for Ironvale staff).",
      owner: "gabe", freq: "adhoc", nature: "Manual", population: 140,
      soc2: ["CC6.4"],
      testText: "Inspected badge requests for a sample of new badges and agreed each approver to the customer's authorized contact list in VaultLink (or to Ironvale's manager list).",
      impact: "achieved",
      impactWhy: "One badge was approved by a customer employee who wasn't on that customer's authorized list. The badge only opened that customer's own cage, and the customer confirmed afterward that the person was allowed. Report the exception; the criterion is still achieved.",
      mgmtResponse: "Management agrees. VaultLink now blocks badge approvals from anyone not on the customer's authorized contact list.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = ev.dates(ctx, ctx.n);
        const exIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.4);
        return {
          columns: ["Request", "Badge holder", "Holder type", "Approved by", "Approver on authorized list?", "Approved", "Badge issued"],
          rows: ds.map((d, i) => {
            const staff = r() < 0.25;
            const appr = U.addBizDays(d, U.int(r, 0, 1));
            const ex = i === exIdx;
            const cust = U.pick(r, CUSTOMERS);
            return {
              cells: [`BDG-${5100 + i * 5}`, ev.person(r), staff ? "Ironvale staff" : `Customer (${cust})`, ex ? "J. Whitlock (customer engineer)" : staff ? "G. Lindstrom" : `${ev.person(r)} (${cust})`, ex ? "No" : "Yes", U.fmt(appr), U.fmt(U.addBizDays(appr, U.int(r, 0, 1)))],
              exception: ex,
              why: ex ? "Approved by someone who is NOT on the customer's authorized contact list." : "Approved by an authorized person before the badge was issued.",
            };
          }),
        };
      },
    },
    {
      id: "I-02",
      name: "Quarterly badge access review",
      desc: "Every quarter, the Physical Security Manager sends each customer its list of active badges to confirm, and deactivates badges that customers reject or that haven't been used in 90 days.",
      owner: "gabe", freq: "quarterly", nature: "Manual", population: 4,
      soc2: ["CC6.4"],
      testText: "Inspected a sample of quarterly badge reviews for customer confirmations and for deactivation of rejected and inactive badges.",
      evidence(ctx) {
        const { U, r } = ctx;
        const qs = ctx.type1 ? [["Q2 2026 (Apr–Jun)", "2026-06-26"]] : [["Q3 2025 (Jul–Sep)", "2025-09-26"], ["Q1 2026 (Jan–Mar)", "2026-03-27"]];
        return {
          columns: ["Quarter", "Completed", "Customers confirmed", "Badges rejected", "Inactive 90+ days", "Deactivated"],
          rows: qs.map(([q, d]) => {
            const rej = U.int(r, 4, 15), ina = U.int(r, 6, 20);
            return { cells: [q, U.fmt(d), `${U.int(r, 205, 220)} of 220`, String(rej), String(ina), String(rej + ina)], exception: false, why: "Reviewed on time. Every rejected or inactive badge was deactivated." };
          }),
        };
      },
    },
    {
      id: "I-03",
      name: "Visitor ID check and escort",
      desc: "Sentinel guards check a government ID for every visitor without a badge, record the visit in the visitor log, and assign a named escort for the whole visit.",
      owner: "carla", freq: "daily", nature: "Manual", population: 365,
      soc2: ["CC6.4"],
      testText: "Inspected visitor logs for a sample of days for ID verification and a named escort for each visitor. Compared exceptions to CCTV footage.",
      impact: "achieved",
      impactWhy: "On one day a visitor's escort wasn't recorded. CCTV footage shows a guard escorting the visitor the whole time. The record-keeping failed, but physical access was still controlled. Report the exception; the criterion is still achieved.",
      mgmtResponse: "Sentinel management agrees. The tablet visitor log now refuses to check a visitor in without an escort name.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = ev.dates(ctx, ctx.n);
        const exIdx = ctx.type1 ? -1 : ds.findIndex((d) => d >= "2026-01-12");
        return {
          columns: ["Date", "Facility", "Visitors", "IDs verified", "Escorts recorded", "Guard on duty"],
          rows: ds.map((d, i) => {
            const v = U.int(r, 2, 9);
            const ex = i === exIdx;
            return {
              cells: [U.fmt(d), U.pick(r, FAC), String(v), `${v} of ${v}`, ex ? `${v - 1} of ${v}` : `${v} of ${v}`, U.pick(r, GUARDS)],
              exception: ex,
              why: ex ? "One visitor has no escort recorded. (CCTV later showed they were escorted.)" : "Every visitor had ID checked and a named escort.",
            };
          }),
        };
      },
    },
    {
      id: "I-04",
      name: "CCTV coverage and retention",
      desc: "Lumen VMS records every entrance, mantrap, cage row and the media vault, keeps footage for 90 days, and alerts the security desk when a camera goes offline.",
      owner: "gabe", freq: "automated", nature: "Automated", population: 1,
      soc2: ["CC6.4", "CC7.2"],
      testText: "Inspected Lumen VMS retention and camera-offline alert settings, and observed playback of footage from 89 days earlier (test of one).",
      evidence() {
        return ev.fixedRows(["Setting / test", "Expected", "Observed"], [
          ["Retention period", "90 days", "90 days"],
          ["Cameras covering entrances, mantraps, cage rows, vault", "All online", "All 214 online"],
          ["Camera-offline alert to security desk", "Enabled", "Enabled"],
          ["Playback of footage from 89 days ago (observed)", "Available", "Available"],
        ]);
      },
    },
    {
      id: "I-05",
      name: "Monthly generator load test",
      desc: "Each facility's backup generators are tested under load every month for at least 30 minutes. A failed or aborted test must be repeated in the same month.",
      owner: "ruth", freq: "monthly", nature: "Manual", population: 12,
      soc2: ["A1.2"],
      testText: "Inspected generator load test records for a sample of months for each facility, including any retests.",
      evidence(ctx) {
        const { U, r } = ctx;
        const months = ctx.type1 ? [["June 2026", "2026-06-09"]] : [["November 2025", "2025-11-12"], ["April 2026", "2026-04-08"]];
        const rows = [];
        months.forEach(([m, d], mi) => {
          FAC.forEach((f, fi) => {
            const trap = !ctx.type1 && mi === 0 && fi === 1;
            rows.push({
              cells: [m, f, U.fmt(U.addBizDays(d, fi)), trap ? "ABORTED (storm, utility unstable)" : "Passed", trap ? `Passed ${U.fmt(U.addBizDays(d, 5))}` : "—", trap ? "45 min (retest)" : `${U.int(r, 30, 60)} min`],
              exception: false,
              why: trap ? "Aborted, then retested and passed in the same month. The policy allows this, so it's NOT an exception." : "Passed under load for at least 30 minutes.",
            });
          });
        });
        return { columns: ["Month", "Facility", "Test date", "Result", "Retest", "Run time under load"], rows };
      },
    },
    {
      id: "I-06",
      name: "Environmental alert response",
      desc: "Thermon BMS raises an alert when temperature or humidity goes outside set limits. The on-site engineer must acknowledge it within 15 minutes and log what they did.",
      owner: "ruth", freq: "adhoc", nature: "Manual", population: 31,
      soc2: ["A1.2", "CC7.2"],
      testText: "Inspected a sample of environmental alerts for acknowledgment within 15 minutes and a documented resolution.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = ev.dates(ctx, ctx.n);
        const kinds = ["Hot aisle temp > 32°C", "Humidity < 20% RH", "CRAC unit fault", "Humidity > 70% RH", "Cold aisle temp > 27°C"];
        return {
          columns: ["Alert", "Facility", "Condition", "Raised", "Acknowledged (min)", "Resolution logged"],
          rows: ds.map((d, i) => ({
            cells: [`ENV-${880 + i * 3}`, U.pick(r, FAC), U.pick(r, kinds), U.fmt(d), String(U.int(r, 2, 13)), "Yes"],
            exception: false,
            why: "Acknowledged within 15 minutes and resolution logged.",
          })),
        };
      },
    },
    {
      id: "I-07",
      name: "Annual disaster recovery test",
      desc: "Every year Ironvale runs a full failover exercise: utility power is cut at one facility and the team follows the recovery plan. Results and fixes are documented.",
      owner: "ruth", freq: "annual", nature: "Manual", population: 1,
      soc2: ["A1.3"],
      testText: "Inspected the annual disaster recovery test report, including the scenario, results and follow-up of issues found.",
      evidence() {
        return ev.fixedRows(["Document", "Test date", "Scenario", "Result", "Follow-ups"], [
          ["FY2026 DR Exercise Report", "Mar 14, 2026", "Utility power cut at RDG-2 for 4 hours", "Load carried by generators; no customer impact", "2 of 2 closed"],
        ], "Performed, documented, and follow-ups closed.");
      },
    },
    {
      id: "I-08",
      name: "Tape receipt reconciliation",
      desc: "Every incoming tape shipment is barcode scanned and reconciled to the customer's VaultLink manifest. Any difference is resolved with the customer within 1 business day.",
      owner: "hollis", freq: "adhoc", nature: "Manual", population: 600,
      soc2: ["C1.1"],
      testText: "Inspected a sample of tape shipments, comparing scanned tapes to the customer manifest and checking that differences were resolved within 1 business day.",
      evidence(ctx) {
        const { U, r } = ctx;
        const ds = ev.dates(ctx, ctx.n);
        const trapIdx = ctx.type1 ? -1 : Math.floor(ctx.n * 0.7);
        return {
          columns: ["Shipment", "Customer", "Tapes on manifest", "Tapes scanned", "Difference", "Resolved"],
          rows: ds.map((d, i) => {
            const n = U.int(r, 8, 60);
            if (i === trapIdx) return { cells: [`SHP-${9200 + i * 11}`, U.pick(r, CUSTOMERS), String(n + 1), String(n), "1 tape", `Customer corrected manifest ${U.fmt(U.addBizDays(d, 1))}`], exception: false, why: "There was a difference, but it was resolved with the customer within 1 business day. The control worked, so it's NOT an exception." };
            return { cells: [`SHP-${9200 + i * 11}`, U.pick(r, CUSTOMERS), String(n), String(n), "None", "—"], exception: false, why: "Scanned count matches the manifest." };
          }),
        };
      },
    },
    {
      id: "I-09",
      name: "Media destruction with certificate",
      desc: "When a customer asks for tapes to be destroyed, the vault pulls them, logs their hand-off to the shredding vendor, and files a certificate of destruction listing every barcode within 10 business days.",
      owner: "hollis", freq: "adhoc", nature: "Manual", population: 48,
      soc2: ["C1.2", "CC6.5"],
      testText: "Inspected a sample of destruction requests for the hand-off log and a certificate of destruction listing every tape barcode within 10 business days.",
      impact: "not_achieved",
      impactWhy: "4 of 25 requests (all February–May, after the shredding vendor changed) have no certificate, and 2 of those tapes can't be found at all. Ironvale can't show that confidential customer data was destroyed, and nothing else makes up for it. C1.2 was NOT achieved.",
      mgmtResponse: "Management agrees. Ironvale has asked the new vendor for every missing certificate, opened an investigation into the two unlocated tapes, and told the affected customers. Vault staff now witness destruction and get a certificate before tapes leave the building.",
      evidence(ctx) {
        const { U, r } = ctx;
        const bad = ["2026-02-18", "2026-03-12", "2026-04-08", "2026-05-06"];
        const ds = ev.datesWith(ctx, ctx.n, bad, ["2026-02-02", "2026-05-29"]);
        return {
          columns: ["Request", "Customer", "Tapes", "Requested", "Handed to vendor", "Certificate received", "All barcodes listed?"],
          rows: ds.map((d, i) => {
            const t = U.int(r, 5, 40);
            const isBad = !ctx.type1 && bad.includes(d);
            const lost = isBad && (d === "2026-03-12" || d === "2026-05-06");
            const vendor = d >= "2026-02-01" ? "Shredline" : "SecureShred";
            return {
              cells: [`DST-${430 + i * 2}`, U.pick(r, CUSTOMERS), String(t), U.fmt(d), `${U.fmt(U.addBizDays(d, 1))} (${vendor})`, isBad ? "MISSING" : U.fmt(U.addBizDays(d, U.int(r, 3, 8))), isBad ? (lost ? "— (2 tapes not located)" : "—") : "Yes"],
              exception: isBad,
              why: isBad ? (lost ? "No certificate of destruction, and 2 tapes from this request can't be located." : "No certificate of destruction on file.") : "Certificate received within 10 business days, listing every barcode.",
            };
          }),
        };
      },
    },
    {
      id: "I-10",
      name: "MFA for VaultLink and admin access",
      desc: "VaultLink requires multi-factor authentication for every customer and staff user. Admin access to PassPoint, Lumen VMS and Thermon BMS servers requires MFA through the company VPN.",
      owner: "ivy", freq: "automated", nature: "Automated", population: 1,
      soc2: ["CC6.1"],
      testText: "Inspected authentication settings for VaultLink and the admin VPN, and observed a test sign-in requiring a second factor (test of one).",
      evidence() {
        return ev.fixedRows(["Setting / test", "Expected", "Observed"], [
          ["VaultLink: MFA for all users", "Required", "Required"],
          ["Admin VPN: MFA", "Required", "Required"],
          ["PassPoint / Lumen / Thermon admin: reachable only via VPN", "Yes", "Yes"],
          ["Observed VaultLink test sign-in", "Second-factor prompt", "Second-factor prompt"],
        ]);
      },
    },
  ];
})();
