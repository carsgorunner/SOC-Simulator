/* Walkthrough interviews with fictional process owners.
 * Each question costs meeting minutes. Good questions reveal controls (and sometimes "leads",
 * which are risks that matter later in testing). Weak or bad questions use up time and get coaching.
 */
window.SOC = window.SOC || {};

SOC.pack("cobalt").interviewBudget = 30; // minutes per meeting: enough for the good questions plus a couple of misses

SOC.pack("cobalt").leads = {
  "L-TERM": { text: "HR says managers sometimes forget to file termination forms on time, so IT hears about some departures late.", control: "C-02" },
  "L-BRANCH": { text: "Forge branch protection was turned off for about 3 weeks in March during the repository migration.", control: "C-05" },
  "L-TRAIN": { text: "Training reminders stopped sending for a while after the move to a new learning platform in spring 2026.", control: "C-11" },
  "L-RECON": { text: "The Controller was on leave for two weeks in June. The Assistant Controller covered reconciliation reviews.", control: "C-08" },
  "L-EMERG": { text: "Emergency changes can go out first and get approved within 2 business days afterward.", control: "C-05" },
};

SOC.pack("cobalt").interviews = {
  dana: {
    intro: "Dana has a reconciliation open on one monitor and the tax calendar on the other. \"I have 30 minutes. What do you need?\"",
    questions: [
      { id: "d1", q: "Can you walk me through what happens after a client approves a payroll run?", cost: 8, quality: "good",
        a: "The client approves in HarborPay, which works out gross-to-net and builds the register. We pull the funding file the bank received and reconcile it to the register for every run. Joel prepares it, and I review and sign off, normally the same day.",
        reveals: { controls: ["C-08"] } },
      { id: "d2", q: "How do you make sure payroll tax deposits and filings are correct and on time?", cost: 7, quality: "good",
        a: "Every month we reconcile the tax liability accounts in the GL to what we deposited and filed. I review the reconciliation before the due date. We've never missed a deadline.",
        reveals: { controls: ["C-09"] } },
      { id: "d3", q: "Who reviews the reconciliations when you're out?", cost: 5, quality: "good",
        a: "Ali Kim, our Assistant Controller. I was on leave for two weeks in June, and Ali covered. It got busy, so you may see a review or two signed off a few days late.",
        reveals: { lead: "L-RECON" } },
      { id: "d4", q: "What happens if HarborPay rejects part of a client's upload?", cost: 6, quality: "good",
        a: "Engineering owns the edit checks: pay-rate jumps, crazy hours, missing bank details. The client fixes the item and uploads it again. Tomás can show you the rules.",
        reveals: { controls: ["C-07"] } },
      { id: "d5", q: "Are you confident your controls are effective?", cost: 4, quality: "poor",
        a: "\"...Yes?\" Dana looks at you flatly.",
        tip: "Yes/no questions about effectiveness get you nothing you can test. Ask the owner to describe how the control works, then go get the evidence." },
      { id: "d6", q: "What's the company's revenue growth target for next year?", cost: 5, quality: "poor",
        a: "\"That's a question for the CFO, and I'm not sure why the SOC auditors need it.\"",
        tip: "Stay in scope. Interviews cost the client's time. Ask about processes and controls in the system description." },
    ],
  },

  priya: {
    intro: "Priya shares her screen with the KeyGate admin console already open. \"Happy to walk you through anything access-related.\"",
    questions: [
      { id: "p1", q: "How does a new employee get access to HarborPay and KeyGate?", cost: 8, quality: "good",
        a: "The manager opens an access request in Tessera. The manager approves it, then someone on my team approves it for Security, and only then do we provision. The approvals are logged in the ticket.",
        reveals: { controls: ["C-01"] } },
      { id: "p2", q: "What happens to someone's access when they leave the company?", cost: 7, quality: "good",
        a: "HR sends us a termination notice. We disable KeyGate, which cuts off everything behind SSO, within one business day of the last day. Our SLA starts from the termination date, not from when we get the notice.",
        reveals: { controls: ["C-02"] } },
      { id: "p3", q: "Do you periodically check that people still need the access they have?", cost: 7, quality: "good",
        a: "Every quarter, system owners review privileged HarborPay roles and production database access. Anything they flag for removal gets a Tessera ticket, and we follow up until it's closed.",
        reveals: { controls: ["C-03"] } },
      { id: "p4", q: "How is admin and remote access protected?", cost: 6, quality: "good",
        a: "MFA is enforced in KeyGate for VPN, the HarborPay admin console and the Stratus consoles. We turned off password-only sign-in last year. I can show you the policies right now.",
        reveals: { controls: ["C-04"] } },
      { id: "p5", q: "Can you just email me screenshots of all your settings?", cost: 3, quality: "weak",
        a: "\"I can, but your firm told us last year that screenshots need to be captured while you watch, or have system timestamps.\"",
        tip: "Screenshots sent later are weak evidence. Watch settings live, or get system-generated reports that show when and how they were made." },
      { id: "p6", q: "What's your favorite feature in KeyGate?", cost: 4, quality: "poor",
        a: "Priya laughs. \"The dark mode? I'm not sure that's what you're here for.\"",
        tip: "Rapport is good, but the meeting clock is running. Keep questions tied to controls." },
    ],
  },

  tomas: {
    intro: "Tomás joins from a standing desk. \"We ship to production about four times a week. Ask me anything.\"",
    questions: [
      { id: "t1", q: "Walk me through how a code change gets to production.", cost: 8, quality: "good",
        a: "A developer opens a pull request in Forge. Branch protection requires an approving review from a different engineer, and I approve the change ticket in Tessera. The pipeline deploys only from the protected main branch.",
        reveals: { controls: ["C-05"] } },
      { id: "t2", q: "Has branch protection ever been turned off or bypassed during the period?", cost: 6, quality: "good",
        a: "Tomás pauses. \"...Yes. During the repository migration in March, we turned it off for about three weeks so the migration scripts could push. Changes still went out during that window. We switched it back on March 25.\"",
        reveals: { lead: "L-BRANCH" } },
      { id: "t3", q: "How do emergency fixes work?", cost: 5, quality: "good",
        a: "For a Sev-1, we can deploy first. Policy says the change must be reviewed and approved within two business days afterward.",
        reveals: { lead: "L-EMERG" } },
      { id: "t4", q: "How does HarborPay catch bad payroll input from clients?", cost: 6, quality: "good",
        a: "It has hard-coded edit checks: pay-rate changes over 100% need a client override, more than 120 hours a week gets flagged, missing routing numbers and duplicate IDs are rejected. Changing those rules goes through the normal change process.",
        reveals: { controls: ["C-07"] } },
      { id: "t5", q: "Do you think developers should be allowed to push to production?", cost: 5, quality: "weak",
        a: "\"Philosophically? Maybe for some teams. Here, they can't, at least not normally.\"",
        tip: "Opinion questions are interesting, but ask about what actually happens, and when it hasn't happened that way." },
    ],
  },

  marcus: {
    intro: "Marcus has the Beacon dashboard up. \"Ops is mostly automated, but people still watch it.\"",
    questions: [
      { id: "m1", q: "How are production databases backed up, and what happens when a backup fails?", cost: 7, quality: "good",
        a: "There's a full backup every day. Beacon sends an alert if a job fails, the on-call engineer opens a ticket and reruns it, and we test a restore every quarter.",
        reveals: { controls: ["C-06"] } },
      { id: "m2", q: "Walk me through your security incident process.", cost: 8, quality: "good",
        a: "Beacon alerts are triaged. Anything confirmed as a security incident gets a SEC ticket in Tessera, triage within a business day, and a root-cause write-up when it's closed. We also run an annual tabletop exercise.",
        reveals: { controls: ["C-10"] } },
      { id: "m3", q: "How does leadership identify and assess risks to the business?", cost: 6, quality: "good",
        a: "I sit on the Risk Committee. We do an annual enterprise risk assessment covering fraud, technology and vendor risks. The CEO, CFO and CTO approve it, and it goes to the Board every February.",
        reveals: { controls: ["C-12"] } },
      { id: "m4", q: "Who manages the physical data centers?", cost: 4, quality: "good",
        a: "Stratus does. That's all theirs, along with environmental controls and hardware. We review their SOC 2 report every year and track their complementary user entity controls against what we do.",
        tip: "Good thinking. Physical security belongs to the subservice organization (Stratus). With the carve-out method, those controls are excluded, and the report lists the complementary subservice organization controls (CSOCs) Cobalt Harbor relies on." },
      { id: "m5", q: "Could you give me admin access to Beacon so I can look around myself?", cost: 3, quality: "poor",
        a: "\"Absolutely not. You'd fail our own access control test.\"",
        tip: "Auditors shouldn't hold access that could change client systems. Ask for read-only reports, or watch a screen share." },
    ],
  },

  helen: {
    intro: "Helen joins with a coffee. \"People processes, ask away. I'll warn you, our learning platform migration was a saga.\"",
    questions: [
      { id: "h1", q: "What screening do new hires go through before they start?", cost: 6, quality: "good",
        a: "Every new hire needs a background check cleared before their start date. Our onboarding system won't schedule day one until the vendor marks it cleared.",
        reveals: { controls: ["C-11"] } },
      { id: "h2", q: "How do employees learn about security and their responsibilities?", cost: 6, quality: "good",
        a: "New hires sign the security policy on day one and must finish security awareness training within 30 days. Everyone retakes it every year.",
        reveals: { controls: ["C-11"] } },
      { id: "h3", q: "Did anything go wrong with the learning platform migration?", cost: 5, quality: "good",
        a: "Reminder emails didn't send for about two months in the spring. A few people finished their training late. We added manager escalation afterward.",
        reveals: { lead: "L-TRAIN" } },
      { id: "h4", q: "How does IT find out when someone leaves?", cost: 6, quality: "good",
        a: "The manager submits a termination form and we pass it to Security. Honestly, some managers file it late, especially for contractors, so IT occasionally hears a few days after the person has left.",
        reveals: { lead: "L-TERM" } },
      { id: "h5", q: "How many people are you hiring next quarter?", cost: 4, quality: "poor",
        a: "\"Around 20, if the budget holds. Is that a control?\"",
        tip: "Not a control. Keep to the hiring, training and termination processes that support the criteria." },
    ],
  },
};
