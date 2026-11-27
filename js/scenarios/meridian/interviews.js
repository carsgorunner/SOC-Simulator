/* Meridian walkthrough interviews. */
window.SOC = window.SOC || {};

SOC.pack("meridian").interviewBudget = 30;

SOC.pack("meridian").leads = {
  "L-MATCH": { text: "The switch to MatchPoint went live in early January 2026. The break aging report wasn't working until late February.", control: "M-03" },
  "L-BACKLOG": { text: "May dividend season caused a corporate action backlog. Some income reviews ran late.", control: "M-04" },
  "L-THRESH": { text: "Only trades over $250,000 need both approvals. Smaller trades need just the bank officer's.", control: "M-02" },
  "L-TERM3": { text: "IT sometimes hears about departures from HR a few days late.", control: "M-09" },
};

SOC.pack("meridian").interviews = {
  elena: {
    intro: "Elena's desk is stacked with trust agreements, each flagged with colored tabs. \"Thirty minutes. I'll talk fast.\"",
    questions: [
      { id: "e1", q: "How does a new trust account get set up?", cost: 7, quality: "good",
        a: "The bank sends the signed trust agreement. One of my team keys it into TrustLedger, and someone else checks every field against the agreement (fee schedule, investment objective, officer) before we activate it.",
        reveals: { controls: ["M-01"] } },
      { id: "e2", q: "How are trades authorized before they go to the custodian?", cost: 7, quality: "good",
        a: "The bank's trust officer sends instructions through the Bank Portal. Anything over $250,000 also needs one of my managers to approve it. Every day, I review the whole blotter against the instructions.",
        reveals: { controls: ["M-02"], lead: "L-THRESH" } },
      { id: "e3", q: "How do you make sure dividends and interest land in the right accounts?", cost: 6, quality: "good",
        a: "We post from Granite's daily income report and review what posted against it within two business days.",
        reveals: { controls: ["M-04"] } },
      { id: "e4", q: "Were there any periods when the team fell behind?", cost: 5, quality: "good",
        a: "May. Dividend season plus a pile of corporate actions. A few income reviews slipped by a week. We backdated client credits to the payable date, so nobody lost interest.",
        reveals: { lead: "L-BACKLOG" } },
      { id: "e5", q: "Which bank is your biggest client?", cost: 4, quality: "poor",
        a: "\"I'm not going to name clients. What does that have to do with controls?\"",
        tip: "Client names don't help you test controls, and asking makes you look careless with confidential information." },
    ],
  },

  raj: {
    intro: "Raj has two screens of reconciliation breaks open. \"MatchPoint is great. Now. Ask me how January went.\"",
    questions: [
      { id: "rp1", q: "How do you make sure TrustLedger agrees with what Granite actually holds?", cost: 8, quality: "good",
        a: "Every day MatchPoint matches our holdings and cash to Granite's custody files. Any difference over $1,000 is a break. We have 5 business days to fix it, and I review the aging report every morning.",
        reveals: { controls: ["M-03"] } },
      { id: "rp2", q: "How did the MatchPoint conversion go?", cost: 6, quality: "good",
        a: "Raj winces. \"Matching worked from day one. The aging report didn't. Until late February I couldn't see what was getting old. When it finally ran, we had breaks over a million dollars open for more than a month. All cleared by March 20.\"",
        reveals: { lead: "L-MATCH" } },
      { id: "rp3", q: "Who covers the reconciliation review when you're out?", cost: 5, quality: "good",
        a: "My senior analyst. She signs the aging report in my place, and it's in the procedure.",
        tip: "Good question. Backup reviewers are a common gap. Here it's documented, so it's worth confirming in your sample." },
      { id: "rp4", q: "Is MatchPoint better than the old tool?", cost: 4, quality: "weak",
        a: "\"Much better at matching. Worse at telling us it isn't finished being set up.\"",
        tip: "Opinions about tools aren't evidence. You got a hint, though: ask directly what went wrong during the conversion." },
    ],
  },

  samuel: {
    intro: "Samuel is reviewing a stack of draft statements. \"Valuation, fees and statements are all mine.\"",
    questions: [
      { id: "s1", q: "Where do security prices come from, and how do you catch bad ones?", cost: 7, quality: "good",
        a: "Apex Pricing Data sends prices every night. TrustLedger flags anything that moves more than 5% in a day or hasn't changed in 3 days, and an analyst clears each flag with a second source before statements go out.",
        reveals: { controls: ["M-05"] } },
      { id: "s2", q: "Does Apex run any of your processes for you?", cost: 4, quality: "good",
        a: "No. They just send a price file. Everything we do with it, including the tolerance checks, happens in TrustLedger.",
        tip: "Exactly the right question. Apex supplies data but doesn't perform controls for Meridian, so it's a vendor, not a subservice organization. Meridian's own checks on the prices are what you test." },
      { id: "s3", q: "How do you know fees are calculated correctly?", cost: 6, quality: "good",
        a: "TrustLedger calculates them from each account's schedule. Every quarter we recalculate a selection by hand and investigate any difference over $50.",
        reveals: { controls: ["M-06"] } },
      { id: "s4", q: "What do you check before monthly statements go out?", cost: 6, quality: "good",
        a: "We check a selection of statements against TrustLedger (holdings, transactions, market values), and I sign off the release.",
        reveals: { controls: ["M-07"] } },
      { id: "s5", q: "Can you just confirm the prices are always right?", cost: 3, quality: "poor",
        a: "\"Always? No one can say that. That's why we have the checks.\"",
        tip: "Never ask for absolute assurances. A control gives reasonable assurance, and so does your report." },
    ],
  },

  beth: {
    intro: "Beth joins from the IT office. \"TrustLedger access and releases, go.\"",
    questions: [
      { id: "b1", q: "How do you check that TrustLedger access stays appropriate?", cost: 6, quality: "good",
        a: "Every quarter, each department head reviews every user and role. Anything not needed gets a removal ticket, and we close the loop.",
        reveals: { controls: ["M-08"] } },
      { id: "b2", q: "What happens to someone's access when they leave?", cost: 6, quality: "good",
        a: "We disable it within one business day of their termination date. HR is supposed to tell us the same day, but sometimes it's a few days later.",
        reveals: { controls: ["M-09"], lead: "L-TERM3" } },
      { id: "b3", q: "How do changes to TrustLedger reach production?", cost: 7, quality: "good",
        a: "QA tests every release, the business owner approves it, and a release engineer deploys it. Developers can't deploy their own code.",
        reveals: { controls: ["M-10"] } },
      { id: "b4", q: "What cloud provider hosts TrustLedger?", cost: 4, quality: "weak",
        a: "\"We run it in our own colocation cage. Different audit, though, right?\"",
        tip: "Hosting can matter, but focus on what the description covers. Here, the infrastructure is Meridian's own and is covered by its IT controls." },
    ],
  },
};
