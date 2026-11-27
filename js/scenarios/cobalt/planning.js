/* Planning and scoping decisions, plus the content used in the report builder. */
window.SOC = window.SOC || {};

SOC.pack("cobalt").memo = {
  from: "Rachel Amsel, CFO, Cobalt Harbor Payroll",
  to: "Ashgrove & Vale LLP",
  subject: "Assurance reporting request",
  body: [
    "Our customers' external auditors keep sending us questions about how we process payroll, because our numbers flow straight into their financial statements.",
    "Our larger customers' security teams also send long questionnaires about our security and our uptime. Our contracts promise 99.9% availability.",
    "We'd like to cover both audiences over time. Whatever we start with should show that our controls worked across our full fiscal year (October 1 – September 30), not just on one day.",
    "Our infrastructure runs on Stratus Cloud Services. Stratus has its own SOC 2 report and has told us it won't take part in our audit.",
  ],
};

SOC.pack("cobalt").planningQuestions = [
  {
    id: "audience1",
    prompt: "Which report answers the questions from customers' financial statement auditors?",
    options: [
      { id: "SOC1", label: "SOC 1", correct: true, fb: "Right. SOC 1 covers controls relevant to user entities' internal control over financial reporting. Its readers are user entities and their auditors." },
      { id: "SOC2", label: "SOC 2", fb: "SOC 2 covers security, availability, processing integrity, confidentiality and privacy. It isn't built around financial reporting. Look at who is asking." },
      { id: "SOC3", label: "SOC 3", fb: "SOC 3 is a short, general-use version of a SOC 2. It has no detailed tests, so financial statement auditors can't rely on it." },
    ],
  },
  {
    id: "audience2",
    prompt: "Which report answers the security and uptime questionnaires?",
    options: [
      { id: "SOC2", label: "SOC 2", correct: true, fb: "Right. A SOC 2 reports on the Trust Services Criteria. Security is always included, and Availability addresses uptime commitments." },
      { id: "SOC1", label: "SOC 1", fb: "SOC 1 is for financial reporting controls. Security teams want the Trust Services Criteria." },
      { id: "SOC3", label: "SOC 3", fb: "A SOC 3 is useful for marketing, but security teams usually want the detailed SOC 2 report under NDA." },
    ],
  },
  {
    id: "reportType",
    prompt: "Which engagement do you want to run in this simulation? (Both are valid. You can replay with the other one.)",
    free: true,
    options: [
      { id: "SOC1", label: "SOC 1 engagement", fb: "You'll test against Cobalt Harbor's own control objectives (CO1–CO6)." },
      { id: "SOC2", label: "SOC 2 engagement", fb: "You'll test against the AICPA Trust Services Criteria for the categories you put in scope." },
    ],
  },
  {
    id: "type",
    prompt: "Type 1 or Type 2?",
    options: [
      { id: "Type2", label: "Type 2: design and operating effectiveness over a period", correct: true, fb: "Right. The CFO wants to show controls worked across the whole fiscal year. That needs a Type 2, with sample testing across the period." },
      { id: "Type1", label: "Type 1: design as of a single date", practice: true, fb: "A Type 1 only covers design at a single point in time, which doesn't give the CFO what they asked for. You can still run it as a shorter practice mode. Pick it again to confirm." },
    ],
  },
  {
    id: "period",
    prompt: "What period (or date) will the report cover?",
    dynamic: true, // options depend on Type 1 vs Type 2; built in the planning phase
  },
  {
    id: "subservice",
    prompt: "How should the report handle Stratus Cloud Services, the subservice organization?",
    options: [
      { id: "carveout", label: "Carve-out method", correct: true, fb: "Right. Stratus won't take part, so its controls are excluded. The description still names Stratus and lists the complementary subservice organization controls (CSOCs) Cobalt Harbor relies on." },
      { id: "inclusive", label: "Inclusive method", fb: "The inclusive method needs Stratus to give its own assertion and let you test its controls. Stratus has refused, so this won't work." },
      { id: "ignore", label: "Leave Stratus out of the report", fb: "You can't do that. A subservice organization that's relevant to the system has to be disclosed under either method." },
    ],
  },
  {
    id: "categories",
    prompt: "Which Trust Services categories should be in scope? (Select all that apply.)",
    soc2Only: true,
    multi: true,
    correct: ["Security", "Availability"],
    fbCorrect: "Right. Security (the Common Criteria) is always in scope, and the customers asked about uptime, so add Availability. Nobody asked about processing integrity, confidentiality or privacy this year.",
    fbWrong: "Not quite. Security is always required. Then go back to the memo: what did the security teams ask about? Only add categories the users need.",
  },
  {
    id: "objectivesOwner",
    prompt: "In a SOC 1, who writes the control objectives?",
    soc1Only: true,
    options: [
      { id: "mgmt", label: "Cobalt Harbor management", correct: true, fb: "Right. Management writes the control objectives, based on what matters to user entities' financial reporting, and the auditor judges whether they are reasonable." },
      { id: "aicpa", label: "The AICPA", fb: "The AICPA publishes the Trust Services Criteria used in SOC 2. SOC 1 control objectives come from management." },
      { id: "auditor", label: "The service auditor (you)", fb: "If the auditor wrote the objectives, it would hurt their independence. The auditor evaluates the objectives but doesn't write them." },
    ],
  },
];

SOC.pack("cobalt").periodOptions = {
  Type2: [
    { id: "fy", label: "October 1, 2025 – September 30, 2026", correct: true, fb: "Right. This matches the full fiscal year the CFO asked for." },
    { id: "short", label: "September 1 – September 30, 2026", fb: "One month is too short to show controls worked across the year. Most first Type 2 reports cover at least 3–6 months, and this client asked for the full year." },
    { id: "cal", label: "January 1 – December 31, 2026", fb: "That period runs into the future and doesn't match the client's fiscal year." },
  ],
  Type1: [
    { id: "asof", label: "As of September 30, 2026", correct: true, fb: "Right. A Type 1 report is as of a single date." },
    { id: "fy", label: "October 1, 2025 – September 30, 2026", fb: "A Type 1 doesn't cover a period. It looks at design as of one date." },
  ],
};

SOC.pack("cobalt").descriptionItems = [
  { id: "services", text: "Types of services provided (payroll processing, funding, tax filing)", soc1: true, soc2: true, why: "Every description starts with what the system does." },
  { id: "commitments", text: "Principal service commitments and system requirements (e.g., the 99.9% uptime SLA)", soc1: false, soc2: true, why: "Required by the SOC 2 description criteria (DC 200). The criteria are tested against these commitments." },
  { id: "transactions", text: "Classes of transactions processed and the related accounting records", soc1: true, soc2: false, why: "A SOC 1 description has to explain how transactions flow, because user auditors need it for ICFR." },
  { id: "components", text: "System components: infrastructure, software, people, procedures and data", soc1: true, soc2: true, why: "Both descriptions explain the components of the system." },
  { id: "subservice", text: "Subservice organization (Stratus) and the complementary subservice organization controls (CSOCs)", soc1: true, soc2: true, why: "Required with the carve-out method so readers know what's excluded." },
  { id: "cuecs", text: "Complementary user entity controls (CUECs)", soc1: true, soc2: true, why: "Controls Cobalt Harbor assumes its clients perform. Readers have to put these in place." },
  { id: "incidents", text: "Significant system incidents during the period", soc1: false, soc2: true, why: "DC 200 requires disclosure of system incidents that kept service commitments from being met." },
  { id: "changes", text: "Significant changes to the system during the period (e.g., the March repository migration)", soc1: true, soc2: true, why: "Relevant changes during the period have to be disclosed." },
  { id: "objectives", text: "Control objectives and the related controls", soc1: true, soc2: false, why: "Central to a SOC 1: management's objectives and the controls that achieve them." },
  { id: "criteria", text: "Applicable Trust Services Criteria and the related controls", soc1: false, soc2: true, why: "Central to a SOC 2: the criteria in scope and the controls that meet them." },
  { id: "firewall", text: "Full firewall rule set with internal IP ranges", soc1: false, soc2: false, why: "Too much detail. It would help an attacker, and readers don't need it to understand the controls." },
  { id: "roadmap", text: "Next year's product marketing roadmap", soc1: false, soc2: false, why: "Not part of the system as it was during the period. Marketing material doesn't belong in a SOC report." },
  { id: "pricing", text: "Customer pricing tiers", soc1: false, soc2: false, why: "Commercial information that has nothing to do with the system's controls." },
];

SOC.pack("cobalt").cuecCandidates = [
  { id: "u1", text: "Clients review and approve payroll registers before each payroll run is released.", correct: true, why: "Cobalt Harbor assumes clients check their own payroll output." },
  { id: "u2", text: "Clients promptly remove or change their own employees' HarborPay portal access when those people leave or change roles.", correct: true, why: "Cobalt Harbor can't know when a client's staff leave. The client controls its own portal users." },
  { id: "u3", text: "Clients are responsible for the accuracy and authorization of the pay rates and hours they submit.", correct: true, why: "The edit checks catch unusual values, but whether the input is authorized is the client's job." },
  { id: "u4", text: "Clients back up the HarborPay production databases.", correct: false, why: "Backups are Cobalt Harbor's control (C-06). A CUEC is something the client does." },
  { id: "u5", text: "Clients review and approve HarborPay code changes.", correct: false, why: "Change management is Cobalt Harbor's control (C-05). Clients don't approve vendor code." },
];

SOC.pack("cobalt").csocCandidates = [
  { id: "s1", text: "Stratus restricts physical access to data centers to authorized personnel.", correct: true, why: "Physical security is a Stratus responsibility that Cobalt Harbor relies on." },
  { id: "s2", text: "Stratus maintains environmental protections (power, cooling, fire suppression).", correct: true, why: "Environmental controls sit with the hosting provider." },
  { id: "s3", text: "Stratus approves HarborPay code changes before deployment.", correct: false, why: "Stratus has no part in Cobalt Harbor's software changes." },
];

// Management's draft assertion. Some statements are wrong; the player has to find them.
SOC.pack("cobalt").assertionStatements = function (isType1, periodLabel) {
  return [
    { id: "a1", text: isType1
        ? `The description fairly presents the HarborPay system as of ${periodLabel}.`
        : `The description fairly presents the HarborPay system throughout the period ${periodLabel}.`,
      problem: false, why: "Consistent with the engagement." },
    { id: "a2", text: "The description includes the controls at Stratus Cloud Services, which were tested by the service auditor.",
      problem: true, why: "Wrong. With the carve-out method, Stratus's controls are excluded and weren't tested." },
    { id: "a3", text: "The controls were suitably designed to provide reasonable assurance that the stated objectives/criteria would be achieved, if the complementary user entity controls were also in place.",
      problem: false, why: "Standard wording that correctly mentions CUECs." },
    { id: "a4", text: isType1
        ? "The controls operated effectively throughout October 1, 2025 – September 30, 2026."
        : "The controls operated effectively throughout the period, with no exceptions.",
      problem: true, why: isType1
        ? "Wrong. A Type 1 doesn't cover operating effectiveness over a period."
        : "Wrong. Testing found exceptions, and the change management objective/criterion wasn't achieved. The assertion has to be changed to match." },
    { id: "a5", text: "Complementary user entity controls assumed in the design of Cobalt Harbor's controls are described in Section 3.",
      problem: false, why: "Correct. CUECs belong in the system description." },
  ];
};
