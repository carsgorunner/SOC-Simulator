/* SOC 1 control objectives, SOC 2 Trust Services Criteria, sampling guidance and opinion types. */
window.SOC = window.SOC || {};

SOC.frameworks = {
  soc1: {
    name: "SOC 1",
    standard: "SSAE 18, AT-C 320",
    focus: "Controls at a service organization that are relevant to user entities' internal control over financial reporting (ICFR).",
    readers: "User entities' management and their financial statement auditors (user auditors).",
    // In SOC 1 the service organization writes its own control objectives.
    objectives: [
      { id: "CO1", name: "Payroll input", text: "Controls provide reasonable assurance that client payroll input is authorized and recorded completely and accurately." },
      { id: "CO2", name: "Processing and output", text: "Controls provide reasonable assurance that payroll is calculated accurately and that funding and reports are delivered completely and on time." },
      { id: "CO3", name: "Logical access", text: "Controls provide reasonable assurance that logical access to payroll programs and data is restricted to authorized individuals." },
      { id: "CO4", name: "Change management", text: "Controls provide reasonable assurance that changes to applications and infrastructure are authorized, tested, approved and implemented properly." },
      { id: "CO5", name: "Computer operations", text: "Controls provide reasonable assurance that processing is scheduled and monitored, data is backed up, and problems are resolved." },
      { id: "CO6", name: "Tax filing", text: "Controls provide reasonable assurance that client payroll tax filings are calculated accurately and submitted on time." },
    ],
  },

  soc2: {
    name: "SOC 2",
    standard: "AT-C 205, using the AICPA Trust Services Criteria (TSP section 100)",
    focus: "Controls relevant to security, availability, processing integrity, confidentiality or privacy.",
    readers: "Customers, prospects, partners and regulators who understand the system (often under NDA).",
    categories: [
      { id: "Security", required: true, desc: "Common Criteria (CC1–CC9). Always in scope." },
      { id: "Availability", desc: "The system is available for operation and use as committed (A1)." },
      { id: "Processing Integrity", desc: "Processing is complete, valid, accurate, timely and authorized (PI1)." },
      { id: "Confidentiality", desc: "Information designated as confidential is protected (C1)." },
      { id: "Privacy", desc: "Personal information is collected, used, kept and disposed of properly (P1–P8)." },
    ],
    // A representative subset of the criteria, enough for this scenario.
    criteria: [
      { id: "CC1.4", cat: "Security", text: "The entity shows a commitment to attract, develop and retain competent individuals." },
      { id: "CC2.2", cat: "Security", text: "The entity communicates information about internal control, including objectives and responsibilities, internally." },
      { id: "CC3.1", cat: "Security", text: "The entity specifies objectives clearly enough to identify and assess related risks." },
      { id: "CC3.2", cat: "Security", text: "The entity identifies and analyzes risks to achieving its objectives." },
      { id: "CC6.1", cat: "Security", text: "The entity implements logical access security software, infrastructure and architectures to protect information assets." },
      { id: "CC6.2", cat: "Security", text: "Before issuing credentials, the entity registers and authorizes new users. It removes credentials when access is no longer authorized." },
      { id: "CC6.3", cat: "Security", text: "The entity authorizes, modifies or removes access based on roles, responsibilities and least privilege." },
      { id: "CC7.3", cat: "Security", text: "The entity evaluates security events to decide whether they are incidents." },
      { id: "CC7.4", cat: "Security", text: "The entity responds to identified security incidents with a defined incident response program." },
      { id: "CC8.1", cat: "Security", text: "The entity authorizes, designs, develops, configures, documents, tests, approves and implements changes." },
      { id: "A1.2", cat: "Availability", text: "The entity manages environmental protections, software, data backup and recovery infrastructure." },
      { id: "A1.3", cat: "Availability", text: "The entity tests recovery plan procedures that support system recovery." },
      { id: "PI1.2", cat: "Processing Integrity", text: "Policies and procedures over system inputs produce complete and accurate inputs." },
      { id: "PI1.3", cat: "Processing Integrity", text: "Policies and procedures over processing produce results that meet specifications." },
      { id: "PI1.4", cat: "Processing Integrity", text: "Policies and procedures make outputs available completely, accurately and on time." },
    ],
  },

  reportTypes: {
    Type1: {
      label: "Type 1",
      text: "Whether the description is fairly presented and whether controls are suitably designed (and implemented) as of a specific date. No operating effectiveness testing over time.",
    },
    Type2: {
      label: "Type 2",
      text: "Everything in Type 1, plus whether controls operated effectively throughout a period (often 6–12 months). Needs sample testing across the period.",
    },
  },

  // Common practice guidance. Each firm sets its own methodology. These are typical minimums.
  sampling: [
    { freq: "annual", label: "Annual", sample: "1" },
    { freq: "quarterly", label: "Quarterly", sample: "2" },
    { freq: "monthly", label: "Monthly", sample: "2" },
    { freq: "weekly", label: "Weekly", sample: "5" },
    { freq: "daily", label: "Daily", sample: "25" },
    { freq: "adhoc", label: "As needed (per occurrence)", sample: "25, or the whole population if it is under 25" },
    { freq: "automated", label: "Automated (system-enforced)", sample: "1 (test of one), relying on tested change management controls" },
  ],

  procedures: [
    { id: "inquiry", label: "Inquiry", desc: "Ask the control owner how the control works. Never enough on its own." },
    { id: "observation", label: "Observation", desc: "Watch the control being performed." },
    { id: "inspection", label: "Inspection", desc: "Look at documents, tickets, logs or system settings as evidence." },
    { id: "reperformance", label: "Reperformance", desc: "Perform the control yourself and compare your result to theirs." },
  ],

  opinions: [
    { id: "unmodified", label: "Unmodified (clean)", desc: "In all material respects, the description is fairly presented and controls were suitably designed (and, for Type 2, operated effectively)." },
    { id: "qualified", label: "Qualified", desc: "Everything is fine except for one or more specific matters, such as a control objective or criterion that was not achieved." },
    { id: "adverse", label: "Adverse", desc: "Deviations are both material and pervasive. The description or the controls cannot be relied on." },
    { id: "disclaimer", label: "Disclaimer", desc: "You could not get enough evidence to form an opinion (a scope limitation)." },
  ],
};
