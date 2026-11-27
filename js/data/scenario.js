/* Fictional engagement scenario. Every company, person and product here is invented. */
window.SOC = window.SOC || {};

SOC.scenario = {
  auditFirm: "Ashgrove & Vale LLP",
  player: { title: "Audit Associate" },
  manager: {
    id: "jordan",
    name: "Jordan Ellis",
    title: "Senior Manager, Ashgrove & Vale LLP",
    initials: "JE",
  },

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
