/* Fictional engagement scenario. Every company, person and product here is invented. */
window.SOC = window.SOC || {};

SOC.pack("cobalt").reports = ["SOC1", "SOC2"];
SOC.pack("cobalt").meta = {
  title: "Cobalt Harbor Payroll",
  industry: "Cloud payroll processing (SaaS)",
  reports: "SOC 1 or SOC 2",
  difficulty: "Starter",
  teaches: ["Choosing SOC 1 vs SOC 2", "Carve-out method", "Exceptions vs. failed objectives"],
};

// SOC 1 control objectives, written by Cobalt Harbor management.
SOC.pack("cobalt").objectives = [
  { id: "CO1", name: "Payroll input", text: "Controls provide reasonable assurance that client payroll input is authorized and recorded completely and accurately." },
  { id: "CO2", name: "Processing and output", text: "Controls provide reasonable assurance that payroll is calculated accurately and that funding and reports are delivered completely and on time." },
  { id: "CO3", name: "Logical access", text: "Controls provide reasonable assurance that logical access to payroll programs and data is restricted to authorized individuals." },
  { id: "CO4", name: "Change management", text: "Controls provide reasonable assurance that changes to applications and infrastructure are authorized, tested, approved and implemented properly." },
  { id: "CO5", name: "Computer operations", text: "Controls provide reasonable assurance that processing is scheduled and monitored, data is backed up, and problems are resolved." },
  { id: "CO6", name: "Tax filing", text: "Controls provide reasonable assurance that client payroll tax filings are calculated accurately and submitted on time." },
];

// Scenario-specific wording used by the report and debrief screens.
SOC.pack("cobalt").text = {
  qualifiedWhy: "because of the change management deviations",
  qualifiedBasis: "Forge branch protection was turned off from early March to March 25, 2026. Production changes deployed during that time were not peer reviewed or approved.",
  type1Note: "A Type 2 would have tested the whole period, and might have found the March branch protection gap.",
  lesson: "Ask walkthrough questions about what changed or broke. The March branch protection gap was only visible if you asked.",
};

SOC.pack("cobalt").scenario = {

  serviceOrg: {
    name: "Cobalt Harbor Payroll, Inc.",
    short: "Cobalt Harbor",
    product: "HarborPay",
    summary:
      "Cobalt Harbor runs HarborPay, a cloud payroll platform for about 1,400 mid-size employers. " +
      "Clients upload hours and pay changes. HarborPay works out gross-to-net pay, funds direct deposits " +
      "through a partner bank, and files payroll taxes for its clients.",
    headcount: 310,
    hq: "Portland, Oregon (fictional office)",
  },

  subservice: {
    name: "Stratus Cloud Services",
    role: "Infrastructure hosting (data centers, physical security, hypervisor, storage)",
    method: "carveout",
    usedFor: "infrastructure hosting",
    note:
      "Stratus publishes its own SOC 2 Type 2 report each year. It does not let its customers' auditors test its controls.",
  },

  period: {
    type2: { start: "2025-10-01", end: "2026-09-30", label: "October 1, 2025 to September 30, 2026" },
    type1: { asOf: "2026-09-30", label: "September 30, 2026" },
  },

  systems: [
    { id: "harborpay", name: "HarborPay", kind: "Application", desc: "Payroll calculation, client portal and admin console." },
    { id: "ledgersync", name: "LedgerSync", kind: "Interface", desc: "Sends payroll journals to clients' general ledgers." },
    { id: "keygate", name: "KeyGate SSO", kind: "Identity", desc: "Single sign-on and MFA for employees and admins." },
    { id: "forge", name: "Forge", kind: "Source control / CI", desc: "Code repository, peer review and deployment pipeline." },
    { id: "tessera", name: "Tessera", kind: "Ticketing", desc: "Access requests, change tickets and incidents." },
    { id: "beacon", name: "Beacon", kind: "Monitoring / SIEM", desc: "Log aggregation, alerting and backup job monitoring." },
    { id: "stratus", name: "Stratus Cloud", kind: "Subservice org", desc: "Hosts production infrastructure (carved out)." },
  ],

  people: [
    {
      id: "dana",
      name: "Dana Whitfield",
      title: "Controller",
      dept: "Finance",
      initials: "DW",
      bio: "Owns payroll funding reconciliations and tax filings. Precise, a bit wary of auditors.",
    },
    {
      id: "priya",
      name: "Priya Raman",
      title: "Security & Identity Manager",
      dept: "Information Security",
      initials: "PR",
      bio: "Runs KeyGate, access provisioning and quarterly access reviews.",
    },
    {
      id: "tomas",
      name: "Tomás Reyes",
      title: "Engineering Manager",
      dept: "Engineering",
      initials: "TR",
      bio: "Owns the release process and the Forge pipeline. Candid, moves fast.",
    },
    {
      id: "marcus",
      name: "Marcus Oyelaran",
      title: "Director of IT Operations",
      dept: "IT Operations",
      initials: "MO",
      bio: "Responsible for job scheduling, backups, monitoring and incident response.",
    },
    {
      id: "helen",
      name: "Helen Cho",
      title: "HR Director",
      dept: "People",
      initials: "HC",
      bio: "Owns hiring, background checks, security training and termination notices.",
    },
  ],
};
