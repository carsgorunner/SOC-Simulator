/* Meridian planning questions and report-builder content. */
window.SOC = window.SOC || {};

SOC.pack("meridian").memo = {
  from: "Walter Greer, CFO, Meridian Trust Services",
  to: "Ashgrove & Vale LLP",
  subject: "SOC report for our bank clients",
  body: [
    "Our 60 bank clients rely on TrustLedger for the trust accounts they report in their financial statements. Their external auditors keep asking us for evidence about how we process trades, income, valuations and fees.",
    "We want one report covering our fiscal year, October 1 to September 30. Most of our banks have December 31 year-ends, so their auditors will also ask about October through December.",
    "Granite Custody Bank holds all the assets. Granite has its own SOC 1 and won't take part in ours. We also get prices every night from Apex Pricing Data.",
  ],
};

SOC.pack("meridian").planningQuestions = [
  {
    id: "audience1",
    prompt: "What report do the banks' external auditors need?",
    options: [
      { id: "SOC1", label: "SOC 1", correct: true, fb: "Right. Trust account balances and income flow into the banks' financial statements, so their auditors need assurance over Meridian's controls that affect financial reporting." },
      { id: "SOC2", label: "SOC 2", fb: "A SOC 2 covers security and the other Trust Services categories. These auditors care about whether trades, income and valuations are processed correctly. That's financial reporting." },
      { id: "SOC3", label: "SOC 3", fb: "A SOC 3 is a general-use SOC 2 summary with no tests. It can't support a financial statement audit." },
    ],
  },
  {
    id: "type",
    prompt: "Type 1 or Type 2?",
    options: [
      { id: "Type2", label: "Type 2: design and operating effectiveness over a period", correct: true, fb: "Right. The banks' auditors need to rely on Meridian's controls for the whole year, so they need operating effectiveness over a period." },
      { id: "Type1", label: "Type 1: design as of a single date", practice: true, fb: "A Type 1 only tells user auditors the controls were designed properly on one date, which isn't enough to rely on them for the year. You can still run it as a shorter practice mode. Pick it again to confirm." },
    ],
  },
  { id: "period", prompt: "What period (or date) will the report cover?", dynamic: true },
  {
    id: "subservice",
    prompt: "How should the report handle Granite Custody Bank?",
    options: [
      { id: "carveout", label: "Carve-out method", correct: true, fb: "Right. Granite won't take part, and it has its own SOC 1. The banks' auditors can read Granite's report alongside Meridian's. Meridian's report lists the CSOCs it relies on Granite for." },
      { id: "inclusive", label: "Inclusive method", fb: "The inclusive method needs Granite's assertion and your testing of Granite's controls. Granite has refused." },
      { id: "ignore", label: "Leave Granite out of the report", fb: "You can't. Granite holds the assets and settles the trades, so it's clearly relevant. It has to be disclosed." },
    ],
  },
  {
    id: "pricingVendor",
    prompt: "Is Apex Pricing Data a subservice organization?",
    options: [
      { id: "vendor", label: "No. It supplies data. Meridian's own controls over the prices it receives are what get tested.", correct: true, fb: "Right. A vendor that just provides information (like prices) isn't usually a subservice organization. What matters is how Meridian checks that data, which is the tolerance check (M-05)." },
      { id: "carve", label: "Yes, and it should be carved out", fb: "Apex doesn't perform any controls or processing for Meridian. It sends a file. Calling it a subservice organization would misdescribe the system." },
      { id: "incl", label: "Yes, and it should be included", fb: "Apex doesn't perform controls for Meridian, so there's nothing to include. Focus on Meridian's own checks of the price file." },
    ],
  },
  {
    id: "bridge",
    prompt: "The report ends September 30, but most banks have December 31 year-ends. How do their auditors cover October 1 – December 31?",
    options: [
      { id: "bridge", label: "Meridian management gives a bridge letter (gap letter) for the uncovered months", correct: true, fb: "Right. A bridge letter is management's statement that nothing significant changed after the report period. It isn't audited, so user auditors may also do their own procedures for the gap." },
      { id: "update", label: "We issue a separate audit opinion for October – December", fb: "Not usually. Service auditors don't issue mini-opinions for gaps. Management provides a bridge letter instead." },
      { id: "nothing", label: "Nothing. Nine months of overlap is enough", fb: "The user auditor decides what's enough, and they'll almost always ask for a bridge letter to cover the gap." },
    ],
  },
  {
    id: "objectivesOwner",
    prompt: "Who writes the control objectives in Meridian's SOC 1?",
    options: [
      { id: "mgmt", label: "Meridian management", correct: true, fb: "Right. Management writes the objectives based on what matters to the banks' financial reporting. You judge whether they're reasonable and complete." },
      { id: "aicpa", label: "The AICPA", fb: "The AICPA writes the Trust Services Criteria for SOC 2. SOC 1 objectives come from management." },
      { id: "auditor", label: "The service auditor (you)", fb: "Writing the objectives yourself would hurt your independence. You evaluate them, but you don't write them." },
    ],
  },
];

SOC.pack("meridian").periodOptions = {
  Type2: [
    { id: "fy", label: "October 1, 2025 – September 30, 2026", correct: true, fb: "Right. This matches Meridian's fiscal year. The bridge letter will cover the months after it." },
    { id: "cal", label: "January 1 – December 31, 2026", fb: "That would match the banks' year-ends, but it runs into the future. The report can't cover months that haven't happened." },
    { id: "short", label: "July 1 – September 30, 2026", fb: "Three months leaves the banks' auditors with most of their year uncovered. The CFO asked for the full fiscal year." },
  ],
  Type1: [
    { id: "asof", label: "As of September 30, 2026", correct: true, fb: "Right. A Type 1 report is as of a single date." },
    { id: "fy", label: "October 1, 2025 – September 30, 2026", fb: "A Type 1 doesn't cover a period. It looks at design as of one date." },
  ],
};

SOC.pack("meridian").descriptionItems = [
  { id: "services", text: "Services provided (account setup, trade processing, income, valuation, fees, statements)", soc1: true, soc2: false, why: "Every description starts with what the system does." },
  { id: "transactions", text: "Classes of transactions processed (trades, income, corporate actions, fees)", soc1: true, soc2: false, why: "A SOC 1 description has to explain the significant transaction types that affect user entities' financial statements." },
  { id: "procedures", text: "How transactions are started, authorized, recorded, processed and reported", soc1: true, soc2: false, why: "User auditors need the flow of transactions through TrustLedger to assess risk." },
  { id: "records", text: "Related accounting records and reports (TrustLedger ledgers, statements, reconciliations)", soc1: true, soc2: false, why: "Required in a SOC 1 description." },
  { id: "subservice", text: "Granite Custody Bank and the complementary subservice organization controls (CSOCs)", soc1: true, soc2: false, why: "Required with the carve-out method." },
  { id: "cuecs", text: "Complementary user entity controls (CUECs)", soc1: true, soc2: false, why: "Controls Meridian assumes the banks perform." },
  { id: "changes", text: "Significant changes during the period (the MatchPoint conversion in January 2026)", soc1: true, soc2: false, why: "A new reconciliation tool is a major change that affects a key control." },
  { id: "objectives", text: "Control objectives and the related controls", soc1: true, soc2: false, why: "Central to a SOC 1." },
  { id: "commitments", text: "Principal service commitments and system requirements", soc1: false, soc2: false, why: "That's a SOC 2 description requirement (DC 200), not a SOC 1 one." },
  { id: "criteria", text: "Applicable Trust Services Criteria", soc1: false, soc2: false, why: "SOC 2 only. A SOC 1 uses management's control objectives." },
  { id: "balances", text: "Each bank's total trust assets under administration", soc1: false, soc2: false, why: "Confidential client data. It isn't part of describing the system's controls." },
  { id: "apexcontract", text: "Pricing terms in the Apex Pricing Data contract", soc1: false, soc2: false, why: "Commercial terms aren't relevant. The description covers how prices are checked, not what they cost." },
];

SOC.pack("meridian").cuecCandidates = [
  { id: "u1", text: "Banks' trust officers authorize investment decisions and the trade instructions they send to Meridian.", correct: true, why: "Meridian processes instructions. Deciding what to buy or sell is the bank's responsibility." },
  { id: "u2", text: "Banks review the account statements and reports Meridian provides and report differences within 30 days.", correct: true, why: "Meridian's design assumes banks check their output." },
  { id: "u3", text: "Banks manage which of their own employees can use the Bank Portal, and remove them when they leave.", correct: true, why: "Only the bank knows when its staff change roles or leave." },
  { id: "u4", text: "Banks reconcile TrustLedger holdings to Granite every day.", correct: false, why: "That's Meridian's own control (M-03)." },
  { id: "u5", text: "Banks set the price tolerance thresholds in TrustLedger.", correct: false, why: "Meridian sets and runs the pricing tolerance check (M-05)." },
];

SOC.pack("meridian").csocCandidates = [
  { id: "s1", text: "Granite safeguards client assets and keeps accurate custody records, sending complete daily holdings and cash files.", correct: true, why: "Meridian's reconciliation depends on Granite's records being accurate and complete." },
  { id: "s2", text: "Granite settles trades according to Meridian's instructions and reports income accurately.", correct: true, why: "Settlement and income reporting happen at Granite." },
  { id: "s3", text: "Granite reviews Meridian's fee calculations.", correct: false, why: "Fees are calculated and reviewed by Meridian (M-06). Granite has no part in it." },
];

SOC.pack("meridian").assertionStatements = function (isType1, periodLabel) {
  return [
    { id: "a1", text: isType1
        ? `The description fairly presents the TrustLedger system as of ${periodLabel}.`
        : `The description fairly presents the TrustLedger system throughout the period ${periodLabel}.`,
      problem: false, why: "Consistent with the engagement." },
    { id: "a2", text: "Granite Custody Bank's controls are included in the description and were tested by the service auditor.",
      problem: true, why: "Wrong. Granite is carved out. Its controls are excluded and weren't tested." },
    { id: "a3", text: "The controls were suitably designed to achieve the control objectives, if user entities and Granite performed the complementary controls assumed in the design.",
      problem: false, why: "Correct wording for a carve-out with CUECs and CSOCs." },
    { id: "a4", text: isType1
        ? "The controls operated effectively throughout October 1, 2025 – September 30, 2026."
        : "The controls operated effectively throughout the period, with no exceptions.",
      problem: true, why: isType1
        ? "Wrong. A Type 1 doesn't cover operating effectiveness over a period."
        : "Wrong. Testing found exceptions, and CO4 (asset reconciliation) wasn't achieved." },
    { id: "a5", text: "Apex Pricing Data is a subservice organization whose controls are excluded from the description.",
      problem: true, why: "Wrong. Apex is a data vendor, not a subservice organization. Meridian's own pricing checks are in scope." },
  ];
};
