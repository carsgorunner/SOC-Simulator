/* Ironvale walkthrough interviews. */
window.SOC = window.SOC || {};

SOC.pack("ironvale").interviewBudget = 30;

SOC.pack("ironvale").leads = {
  "L-AUTH": { text: "Customers maintain their own authorized contact lists in VaultLink, and some lists are out of date.", control: "I-01" },
  "L-ESCORT": { text: "Sentinel guards moved to tablet visitor logs in January 2026. Some early entries were incomplete.", control: "I-03" },
  "L-GEN": { text: "November's generator test at RDG-2 was aborted during a storm and re-run a few days later.", control: "I-05" },
  "L-SHRED": { text: "Ironvale switched shredding vendors in February 2026. Certificates from the new vendor arrive late, and some are still outstanding.", control: "I-09" },
  "L-MANIFEST": { text: "Customer tape manifests are sometimes wrong. Differences get sorted out with the customer the next day.", control: "I-08" },
};

SOC.pack("ironvale").interviews = {
  ruth: {
    intro: "Ruth meets you on the generator yard with a clipboard. \"Thirty minutes. Then I have a fuel delivery.\"",
    questions: [
      { id: "r1", q: "How do you know the generators will actually carry the load in an outage?", cost: 7, quality: "good",
        a: "Every generator gets a load test every month, at least 30 minutes under real load. If a test fails or gets cut short, policy says we re-run it the same month.",
        reveals: { controls: ["I-05"] } },
      { id: "r2", q: "Did any generator test fail or get cut short during the period?", cost: 5, quality: "good",
        a: "November at RDG-2. A storm made utility power unstable, so we aborted mid-test. We re-ran it four days later and it passed.",
        reveals: { lead: "L-GEN" } },
      { id: "r3", q: "What happens when a room gets too hot or too humid?", cost: 7, quality: "good",
        a: "Thermon raises an alert. The on-site engineer has 15 minutes to acknowledge it and has to log what they did. I review the alert log every week.",
        reveals: { controls: ["I-06"] } },
      { id: "r4", q: "When did you last test a full disaster recovery scenario?", cost: 6, quality: "good",
        a: "March. We cut utility power at RDG-2 for four hours and followed the DR plan step by step. The report and both follow-ups are closed.",
        reveals: { controls: ["I-07"] } },
      { id: "r5", q: "How much diesel do the generators burn per hour?", cost: 5, quality: "poor",
        a: "\"About 70 gallons each at full load. Fascinating, I know. Is that going in your report?\"",
        tip: "Interesting, but it isn't a control. Ask how they make sure fuel is there when it's needed, not engineering trivia." },
    ],
  },

  gabe: {
    intro: "Gabe walks you through a mantrap into the security office, where a wall of camera feeds is running. \"Ask away.\"",
    questions: [
      { id: "g1", q: "How does someone get a badge for the data center floor?", cost: 7, quality: "good",
        a: "Customer staff need approval from one of their company's authorized contacts in VaultLink. Our own staff need their manager's approval. Nobody gets a badge without an approved request.",
        reveals: { controls: ["I-01"] } },
      { id: "g2", q: "How do you make sure customer authorized-contact lists are accurate?", cost: 5, quality: "good",
        a: "Honestly, that's on the customer. Some lists are years out of date. People leave and nobody tells us. We remind them every quarter.",
        reveals: { lead: "L-AUTH" } },
      { id: "g3", q: "How do you catch badges that shouldn't be active anymore?", cost: 7, quality: "good",
        a: "Every quarter, each customer gets their list of active badges to confirm. Anything rejected, or not used in 90 days, gets deactivated.",
        reveals: { controls: ["I-02"] } },
      { id: "g4", q: "What does CCTV cover, and how long is footage kept?", cost: 6, quality: "good",
        a: "Every entrance, mantrap, cage row and the vault. We keep 90 days, and the desk gets an alert if any camera drops offline.",
        reveals: { controls: ["I-04"] } },
      { id: "g5", q: "Can I get a copy of the floor plan with all the camera positions?", cost: 4, quality: "weak",
        a: "\"I can show you on screen. I'm not emailing anyone the camera map.\"",
        tip: "Good instinct from Gabe. Ask only for the evidence you need, and look at sensitive material on site instead of collecting copies." },
    ],
  },

  carla: {
    intro: "Carla meets you at the front desk in a Sentinel uniform. \"Ironvale's my client, but my guards answer to me.\"",
    questions: [
      { id: "c1", q: "What happens when a visitor without a badge arrives?", cost: 8, quality: "good",
        a: "They show a government ID, we check it against the approved visit in VaultLink, log them in, and assign a named escort for the whole visit. No escort, no entry.",
        reveals: { controls: ["I-03"] } },
      { id: "c2", q: "Has anything about the visitor log changed this year?", cost: 5, quality: "good",
        a: "We moved from paper to tablets in January. The first couple of weeks were rough. A few entries were missing fields until we locked the form down.",
        reveals: { lead: "L-ESCORT" } },
      { id: "c3", q: "How are your guards screened and trained?", cost: 6, quality: "good",
        a: "Sentinel does background checks and state licensing before anyone's posted. Site training covers Ironvale's visitor procedures before a guard's first solo shift.",
        tip: "Good question. With the inclusive method, Sentinel's people and procedures are part of the system description, so you need to understand them too." },
      { id: "c4", q: "Do the guards ever let regulars in without ID?", cost: 4, quality: "weak",
        a: "Carla frowns. \"Not on my watch. But you shouldn't take my word for it. Check the logs.\"",
        tip: "A leading yes/no question gets you a denial. Carla is right: test it with evidence." },
    ],
  },

  hollis: {
    intro: "Hollis badges you into the tape vault. It's cold and quiet, with rows of barcoded cases. \"Mind the humidity sensors.\"",
    questions: [
      { id: "h1", q: "Walk me through what happens when a tape shipment arrives.", cost: 7, quality: "good",
        a: "Every tape is barcode scanned and compared to the manifest the customer entered in VaultLink. If anything doesn't match, we sort it out with the customer within a business day.",
        reveals: { controls: ["I-08"] } },
      { id: "h2", q: "How often don't the manifests match?", cost: 4, quality: "good",
        a: "A few times a month. Usually the customer typed a count wrong. They fix the manifest and we note it.",
        reveals: { lead: "L-MANIFEST" } },
      { id: "h3", q: "How do customers get tapes destroyed, and how do you prove it happened?", cost: 8, quality: "good",
        a: "They put in a request, we pull the tapes and log the hand-off to the shredding vendor, and the vendor sends a certificate listing every barcode. We file it within 10 business days.",
        reveals: { controls: ["I-09"] } },
      { id: "h4", q: "Has anything changed with the shredding vendor?", cost: 5, quality: "good",
        a: "Hollis sighs. \"We switched to Shredline in February to save money. Their certificates come in batches, if they come at all. I've got a stack of requests I'm still chasing.\"",
        reveals: { lead: "L-SHRED" } },
      { id: "h5", q: "What's the oldest tape in here?", cost: 4, quality: "poor",
        a: "\"Probably a 2011 LTO-5 from one of our first customers. Not sure that helps you, though.\"",
        tip: "Fun fact, but it doesn't help. Keep to receipt, storage and destruction controls." },
    ],
  },

  ivy: {
    intro: "Ivy shares her screen from the IT office. \"I'm the reason the badge system isn't on the internet.\"",
    questions: [
      { id: "i1", q: "How do customers and staff sign in to VaultLink?", cost: 6, quality: "good",
        a: "Everyone has to use MFA, customers and staff alike. No exceptions. I turned off SMS codes last year, so it's app or hardware keys only.",
        reveals: { controls: ["I-10"] } },
      { id: "i2", q: "Who can administer the badge, camera and building systems?", cost: 6, quality: "good",
        a: "Four admins. The servers are only reachable through our VPN, which needs MFA. They aren't on the internet at all.",
        reveals: { controls: ["I-10"] } },
      { id: "i3", q: "How are camera recordings protected from being deleted?", cost: 5, quality: "good",
        a: "Retention is locked at 90 days in Lumen. Only two admins can change it, and every change is logged. Gabe's team gets an alert if a camera goes offline.",
        reveals: { controls: ["I-04"] } },
      { id: "i4", q: "What antivirus do you use?", cost: 4, quality: "weak",
        a: "\"A well-known EDR tool. Is endpoint protection in scope for you?\"",
        tip: "It could be relevant to the Security criteria, but it's a weak lead here. Focus on the controls that protect the systems in the description." },
    ],
  },
};
