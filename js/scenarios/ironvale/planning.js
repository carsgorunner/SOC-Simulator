/* Ironvale planning questions and report-builder content. */
window.SOC = window.SOC || {};

SOC.pack("ironvale").memo = {
  from: "Nadia Brooks, COO, Ironvale Data Centers",
  to: "Ashgrove & Vale LLP",
  subject: "Assurance report for our customers",
  body: [
    "Most of our customers are SaaS companies that get their own SOC 2 reports. Their auditors list us as a subservice organization, and every year they ask for evidence about our physical security and our power and cooling.",
    "We also store and destroy customers' backup tapes. Several customers say their contracts treat those tapes as confidential, and they want assurance about how we handle them.",
    "We'd like a report covering our full fiscal year, July 1 through June 30.",
    "Our front desks are staffed by guards from Sentinel Guard Services. Sentinel has agreed to give its own written assertion and to let your team test the controls its guards perform.",
  ],
};

SOC.pack("ironvale").planningQuestions = [
  {
    id: "audience1",
    prompt: "Which report fits what Ironvale's customers are asking for?",
    options: [
      { id: "SOC2", label: "SOC 2", correct: true, fb: "Right. The customers want assurance about security, availability (power and cooling) and confidentiality (tapes). Those are Trust Services Criteria." },
      { id: "SOC1", label: "SOC 1", fb: "Some colocation providers do issue SOC 1 reports, but nobody here mentioned financial reporting. These customers are asking about security, uptime and confidential tapes." },
      { id: "SOC3", label: "SOC 3", fb: "A SOC 3 has no detailed tests. Customers' auditors need the detail of a SOC 2 to rely on Ironvale's controls." },
    ],
  },
  {
    id: "userAuditor",
    prompt: "Many customers carve Ironvale out of their own SOC 2 reports. What will those customers' auditors use your report for?",
    options: [
      { id: "csoc", label: "To check that the controls their client relies on Ironvale for (physical security, environmental protection) are in place and working", correct: true, fb: "Right. In a carve-out, the customer's report lists complementary subservice organization controls (CSOCs) for Ironvale. The customer monitors Ironvale, usually by reading this report." },
      { id: "replace", label: "To replace their own testing of their client's controls", fb: "No. Ironvale's report covers Ironvale's controls only. The customer's auditor still tests the customer's own controls." },
      { id: "nothing", label: "Nothing. A carved-out provider doesn't matter to the customer's audit", fb: "Carved out doesn't mean irrelevant. The customer still has to monitor its subservice organizations, and this report is how most of them do it." },
    ],
  },
  {
    id: "type",
    prompt: "Type 1 or Type 2?",
    options: [
      { id: "Type2", label: "Type 2: design and operating effectiveness over a period", correct: true, fb: "Right. The COO wants the full fiscal year covered, and customers' auditors want to know the controls worked all year." },
      { id: "Type1", label: "Type 1: design as of a single date", practice: true, fb: "A Type 1 only covers design at a single point in time, which isn't what the COO asked for. You can still run it as a shorter practice mode. Pick it again to confirm." },
    ],
  },
  { id: "period", prompt: "What period (or date) will the report cover?", dynamic: true },
  {
    id: "subservice",
    prompt: "How should the report handle Sentinel Guard Services, the subservice organization?",
    options: [
      { id: "inclusive", label: "Inclusive method", correct: true, fb: "Right. Sentinel's guards run Ironvale's visitor controls, and Sentinel has agreed to give its own assertion and allow testing. The inclusive method puts those controls in the description and in your testing." },
      { id: "carveout", label: "Carve-out method", fb: "Carve-out is allowed, but the guards perform a key physical access control, and Sentinel has agreed to take part. With carve-out, readers would see only a CSOC instead of tested results. Inclusive gives them more." },
      { id: "ignore", label: "Leave Sentinel out of the report", fb: "You can't do that. A subservice organization that performs relevant controls has to be disclosed under one method or the other." },
    ],
  },
  {
    id: "categories",
    prompt: "Which Trust Services categories should be in scope? (Select all that apply.)",
    multi: true,
    correct: ["Security", "Availability", "Confidentiality"],
    fbCorrect: "Right. Security is always in. The customers asked about power and cooling (Availability) and about confidential backup tapes (Confidentiality). Privacy covers Ironvale's own handling of personal information under a privacy notice, which nobody asked about.",
    fbWrong: "Not quite. Security is always required. Then reread the memo: what did customers ask about besides physical security?",
  },
];

SOC.pack("ironvale").periodOptions = {
  Type2: [
    { id: "fy", label: "July 1, 2025 – June 30, 2026", correct: true, fb: "Right. This matches the fiscal year the COO asked for." },
    { id: "short", label: "April 1 – June 30, 2026", fb: "Three months can work for a first-year report, but the COO asked for the full fiscal year." },
    { id: "cal", label: "January 1 – December 31, 2026", fb: "That period runs into the future and doesn't match Ironvale's fiscal year." },
  ],
  Type1: [
    { id: "asof", label: "As of June 30, 2026", correct: true, fb: "Right. A Type 1 report is as of a single date." },
    { id: "fy", label: "July 1, 2025 – June 30, 2026", fb: "A Type 1 doesn't cover a period. It looks at design as of one date." },
  ],
};

SOC.pack("ironvale").descriptionItems = [
  { id: "services", text: "Services provided (colocation space, power, cooling, remote hands, tape vaulting and destruction)", soc1: false, soc2: true, why: "Every description starts with what the system does." },
  { id: "commitments", text: "Principal service commitments and system requirements (power SLA, 90-day CCTV retention, tape confidentiality)", soc1: false, soc2: true, why: "Required by DC 200. The criteria are judged against these commitments." },
  { id: "components", text: "System components: facilities, infrastructure, software, people, procedures and data", soc1: false, soc2: true, why: "For a data center, the components include the buildings and physical infrastructure." },
  { id: "subservice", text: "Sentinel Guard Services: its services and the controls it performs (inclusive method)", soc1: false, soc2: true, why: "With the inclusive method, the subservice organization's relevant controls are part of the description." },
  { id: "cuecs", text: "Complementary user entity controls (CUECs)", soc1: false, soc2: true, why: "Controls Ironvale assumes customers perform, such as keeping authorized contact lists current." },
  { id: "incidents", text: "Significant incidents during the period (e.g., two tapes that couldn't be located)", soc1: false, soc2: true, why: "DC 200 requires disclosure of incidents that affected service commitments. A possible loss of confidential tapes qualifies." },
  { id: "changes", text: "Significant changes during the period (tablet visitor logs, new shredding vendor)", soc1: false, soc2: true, why: "Changes that affect controls have to be disclosed." },
  { id: "criteria", text: "Applicable Trust Services Criteria and the related controls", soc1: false, soc2: true, why: "Central to a SOC 2." },
  { id: "transactions", text: "Classes of transactions and related accounting records", soc1: false, soc2: false, why: "That's a SOC 1 requirement. This SOC 2 isn't about financial transactions." },
  { id: "floorplan", text: "Floor plans showing camera positions and blind spots", soc1: false, soc2: false, why: "Far too sensitive. It would help an intruder, and readers don't need it." },
  { id: "customers", text: "List of customers and their cage numbers", soc1: false, soc2: false, why: "That's customer-confidential information, and readers don't need it to understand the controls." },
  { id: "pricing", text: "Power pricing per kilowatt", soc1: false, soc2: false, why: "Commercial information that has nothing to do with the controls." },
];

SOC.pack("ironvale").cuecCandidates = [
  { id: "u1", text: "Customers keep their VaultLink authorized contact lists current and remove people who leave.", correct: true, why: "Ironvale relies on these lists to approve badges. Only the customer knows who should be on them." },
  { id: "u2", text: "Customers encrypt backup tapes before shipping them to Ironvale.", correct: true, why: "Ironvale stores and destroys tapes but can't see what's on them. Encryption is the customer's job." },
  { id: "u3", text: "Customers secure the servers and networks inside their own cages.", correct: true, why: "Ironvale provides the building, not the customer's IT. Logical security of customer equipment is the customer's job." },
  { id: "u4", text: "Customers test Ironvale's generators.", correct: false, why: "Generator testing is Ironvale's control (I-05)." },
  { id: "u5", text: "Customers check visitors' IDs at the front desk.", correct: false, why: "That's done by Sentinel's guards (I-03), and it's included in this report." },
];

SOC.pack("ironvale").csocCandidates = []; // Inclusive method: no CSOCs.

SOC.pack("ironvale").assertionStatements = function (isType1, periodLabel) {
  return [
    { id: "a1", text: isType1
        ? `The description fairly presents Ironvale's Colocation and Media Vaulting system as of ${periodLabel}.`
        : `The description fairly presents Ironvale's Colocation and Media Vaulting system throughout the period ${periodLabel}.`,
      problem: false, why: "Consistent with the engagement." },
    { id: "a2", text: "The description excludes the controls performed by Sentinel Guard Services.",
      problem: true, why: "Wrong. This engagement uses the inclusive method, so Sentinel's controls are included and tested." },
    { id: "a3", text: "Sentinel Guard Services' management has provided a separate written assertion covering the controls it performs.",
      problem: false, why: "Correct. The inclusive method needs an assertion from the subservice organization." },
    { id: "a4", text: isType1
        ? "The controls operated effectively throughout July 1, 2025 – June 30, 2026."
        : "The controls operated effectively throughout the period, with no exceptions.",
      problem: true, why: isType1
        ? "Wrong. A Type 1 doesn't cover operating effectiveness over a period."
        : "Wrong. Testing found exceptions, and C1.2 (disposal of confidential information) wasn't achieved." },
    { id: "a5", text: "Complementary user entity controls assumed in the design of Ironvale's controls are described in Section 3.",
      problem: false, why: "Correct. CUECs belong in the system description." },
  ];
};
