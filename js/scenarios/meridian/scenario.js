/* Scenario 3: Meridian Trust Services. Trust accounting back office for community banks. SOC 1 only.
 * Teaches financial-processing objectives, custody reconciliations, vendors vs. subservice
 * organizations, and bridge letters. Every company, person and product here is invented.
 */
window.SOC = window.SOC || {};

SOC.pack("meridian").reports = ["SOC1"];
SOC.pack("meridian").meta = {
  title: "Meridian Trust Services",
  industry: "Trust accounting and back office for community banks",
  reports: "SOC 1 only",
  difficulty: "Advanced",
  teaches: ["Custody reconciliations and valuation", "Vendor vs. subservice organization", "Bridge letters for year-end gaps"],
};

SOC.pack("meridian").objectives = [
  { id: "CO1", name: "Account setup", text: "Controls provide reasonable assurance that new trust accounts and account changes are authorized and set up accurately and on time." },
  { id: "CO2", name: "Trade processing", text: "Controls provide reasonable assurance that securities trades are authorized and recorded completely, accurately and on time." },
  { id: "CO3", name: "Income and corporate actions", text: "Controls provide reasonable assurance that income and corporate actions are collected and posted completely, accurately and on time." },
  { id: "CO4", name: "Asset reconciliation", text: "Controls provide reasonable assurance that holdings and cash in TrustLedger agree to custodian records, and that differences are investigated and resolved on time." },
  { id: "CO5", name: "Valuation", text: "Controls provide reasonable assurance that securities are priced accurately using approved sources." },
  { id: "CO6", name: "Fees and statements", text: "Controls provide reasonable assurance that fees are calculated accurately and client statements are complete and accurate." },
  { id: "CO7", name: "Logical access", text: "Controls provide reasonable assurance that logical access to TrustLedger and related data is restricted to authorized individuals." },
  { id: "CO8", name: "Change management", text: "Controls provide reasonable assurance that changes to TrustLedger are authorized, tested, approved and implemented properly." },
];

SOC.pack("meridian").text = {
  qualifiedWhy: "because reconciliation breaks went unreviewed after the MatchPoint conversion",
  qualifiedBasis: "After Meridian moved to its new MatchPoint reconciliation tool in January 2026, differences between TrustLedger and the custodian's records were not reviewed or resolved for about seven weeks, and some differences over $1 million stayed open for more than 30 days.",
  type1Note: "A Type 2 would have tested the whole period and found the unreviewed reconciliation breaks after the January conversion.",
  lesson: "System conversions are a classic source of exceptions. Ask what changed, then look closely at the weeks right after go-live.",
};

SOC.pack("meridian").scenario = {
  serviceOrg: {
    name: "Meridian Trust Services, Inc.",
    short: "Meridian",
    product: "TrustLedger",
    summary:
      "Meridian runs the trust back office for about 60 community banks. Its TrustLedger platform sets up trust accounts, records trades, " +
      "posts income, prices holdings, calculates fees and produces client statements. The banks' trust departments make the investment decisions. " +
      "Meridian does the processing and record-keeping.",
  },

  subservice: {
    name: "Granite Custody Bank",
    role: "the custodian that holds the securities and cash, settles trades and reports income",
    method: "carveout",
    usedFor: "securities custody and settlement",
    note: "Granite issues its own SOC 1 Type 2 report. It won't take part in Meridian's examination.",
  },

  period: {
    type2: { start: "2025-10-01", end: "2026-09-30", label: "October 1, 2025 to September 30, 2026" },
    type1: { asOf: "2026-09-30", label: "September 30, 2026" },
  },

  systems: [
    { id: "trustledger", name: "TrustLedger", kind: "Application", desc: "Trust accounting: accounts, trades, income, fees and statements." },
    { id: "matchpoint", name: "MatchPoint", kind: "Reconciliation", desc: "Daily matching of TrustLedger to Granite custody files (new in January 2026)." },
    { id: "apex", name: "Apex Pricing Data", kind: "Pricing feed (vendor)", desc: "Daily security prices loaded into TrustLedger." },
    { id: "bankportal", name: "Bank Portal", kind: "Client portal", desc: "Banks send instructions and download statements and reports." },
    { id: "granite", name: "Granite Custody Bank", kind: "Subservice org", desc: "Holds the assets and settles trades (carved out)." },
  ],

  people: [
    { id: "elena", name: "Elena Voss", title: "Director of Trust Operations", dept: "Operations", initials: "EV", bio: "Owns account setup, trade processing and income posting. Twenty years in trust ops." },
    { id: "raj", name: "Raj Patel", title: "Reconciliation Manager", dept: "Operations", initials: "RP", bio: "Runs the daily custody reconciliation. Led the MatchPoint rollout this year." },
    { id: "samuel", name: "Samuel Okoro", title: "Valuation & Client Reporting Lead", dept: "Client Reporting", initials: "SO", bio: "Owns pricing, fee calculation and client statements." },
    { id: "beth", name: "Beth Kowalski", title: "IT Director", dept: "IT", initials: "BK", bio: "Owns TrustLedger access and the release process." },
  ],
};
