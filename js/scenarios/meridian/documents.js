/* Meridian: what each control's evidence looks like, and the policies behind the controls. */
window.SOC = window.SOC || {};

SOC.pack("meridian").docs = {
  "M-01": { type: "record", source: "TrustLedger", policy: "ops" },
  "M-02": { type: "report", source: "TrustLedger trade blotter", policy: "ops" },
  "M-03": { type: "report", source: "MatchPoint", policy: "recon" },
  "M-04": { type: "report", source: "TrustLedger income review", policy: "ops" },
  "M-05": { type: "config", source: "TrustLedger pricing module", policy: "valuation" },
  "M-06": { type: "report", source: "Client Reporting workpapers", policy: "reporting" },
  "M-07": { type: "report", source: "Client Reporting workpapers", policy: "reporting" },
  "M-08": { type: "report", source: "TrustLedger access review", policy: "itsec" },
  "M-09": { type: "log", source: "TrustLedger security log", policy: "itsec" },
  "M-10": { type: "ticket", source: "Release tracker", policy: "itsec" },
};

SOC.pack("meridian").policies = {
  ops: {
    id: "OPS-100", title: "Trust Operations Manual", owner: "Elena Voss, Director of Trust Operations", effective: "October 1, 2025",
    sections: [
      ["Account setup", "A second person verifies each new account in TrustLedger against the signed trust agreement (account type, fee schedule, investment objective, bank officer) before activation."],
      ["Trade authorization", "Trades over $250,000 need approval from both the bank's trust officer and Meridian Operations before they're sent to Granite. Trades of $250,000 or less need the trust officer's approval only. Operations reviews the full daily blotter against bank instructions."],
      ["Income", "Income is posted from Granite's daily income report and reviewed within two (2) business days of the payable date. Late postings are credited back to the payable date."],
    ],
  },
  recon: {
    id: "REC-01", title: "Reconciliation Procedures", owner: "Raj Patel, Reconciliation Manager", effective: "January 5, 2026",
    sections: [
      ["Daily matching", "MatchPoint matches TrustLedger holdings and cash to Granite's daily custody files every business day."],
      ["Breaks", "Any difference over $1,000 is a break. Breaks must be investigated and resolved within five (5) business days."],
      ["Aging review", "The Reconciliation Manager (or the documented backup) reviews and signs the break aging report every business day."],
    ],
  },
  valuation: {
    id: "VAL-02", title: "Valuation Policy", owner: "Samuel Okoro, Valuation & Client Reporting Lead", effective: "October 1, 2024",
    sections: [
      ["Pricing source", "Apex Pricing Data is the primary source. Apex supplies data only and doesn't perform controls for Meridian."],
      ["Tolerance checks", "TrustLedger flags any price that moves more than 5% in a day, or hasn't changed in 3 business days."],
      ["Clearing flags", "A valuation analyst clears each flag with a second source before statements are produced."],
    ],
  },
  reporting: {
    id: "CR-04", title: "Client Reporting Procedures", owner: "Samuel Okoro, Valuation & Client Reporting Lead", effective: "October 1, 2024",
    sections: [
      ["Fees", "TrustLedger calculates fees from each account's schedule. Every quarter, a selection of accounts is recalculated by hand, and differences over $50 are investigated."],
      ["Statements", "Before monthly statements are released, a selection is checked against TrustLedger and the release is signed off."],
    ],
  },
  itsec: {
    id: "IT-10", title: "Information Security and Change Policy", owner: "Beth Kowalski, IT Director", effective: "October 1, 2024",
    sections: [
      ["Access reviews", "Department heads review every TrustLedger user and role each quarter. Removals go through a ticket."],
      ["Terminations", "TrustLedger access is disabled within one (1) business day of the termination date."],
      ["Changes", "Every release is tested by QA, approved by the business owner, and deployed by a release engineer who didn't write the code."],
    ],
  },
};
