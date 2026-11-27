/* Cobalt Harbor: what each control's evidence looks like, and the policies behind the controls. */
window.SOC = window.SOC || {};

SOC.pack("cobalt").docs = {
  "C-01": { type: "ticket", source: "Tessera", policy: "access" },
  "C-02": { type: "log", source: "KeyGate audit log", policy: "access" },
  "C-03": { type: "report", source: "Tessera (access review)", policy: "access" },
  "C-04": { type: "config", source: "KeyGate admin console", policy: "access" },
  "C-05": { type: "ticket", source: "Forge + Tessera", policy: "change" },
  "C-06": { type: "log", source: "Beacon", policy: "backup" },
  "C-07": { type: "config", source: "HarborPay test environment", policy: "payroll" },
  "C-08": { type: "report", source: "Finance close binder", policy: "payroll" },
  "C-09": { type: "report", source: "Finance close binder", policy: "payroll" },
  "C-10": { type: "ticket", source: "Tessera", policy: "incident" },
  "C-11": { type: "record", source: "PeopleDesk HR system", policy: "personnel" },
  "C-12": { type: "report", source: "Board portal", policy: "risk" },
};

SOC.pack("cobalt").policies = {
  access: {
    id: "ISP-04", title: "Access Control Policy", owner: "Priya Raman, Security & Identity Manager", effective: "July 1, 2025",
    sections: [
      ["Provisioning", "New access to HarborPay and KeyGate requires a Tessera request approved by the requester's manager and by Information Security. Access must not be provisioned before both approvals are recorded."],
      ["Termination", "KeyGate accounts must be disabled within one (1) business day of the employee's termination date, measured from the termination date, not from when HR sends the notice."],
      ["Periodic review", "System owners review privileged HarborPay roles and production database access every quarter. Removals are tracked in Tessera until done."],
      ["Authentication", "Multi-factor authentication is required for all remote access and all administrative access. Password-only sign-in is disabled."],
    ],
  },
  change: {
    id: "ENG-02", title: "Change Management Standard", owner: "Tomás Reyes, Engineering Manager", effective: "January 15, 2025",
    sections: [
      ["Peer review", "Every production change needs an approving review in Forge from an engineer other than the author. Branch protection on main enforces this."],
      ["Approval", "The Engineering Manager approves the related Tessera change ticket before deployment."],
      ["Emergency changes", "Sev-1 fixes may be deployed before approval. They must be peer reviewed and approved within two (2) business days after deployment."],
      ["Branch protection", "Branch protection may only be turned off with written approval from the CTO and a documented, time-limited risk acceptance."],
    ],
  },
  backup: {
    id: "OPS-07", title: "Backup and Recovery Standard", owner: "Marcus Oyelaran, Director of IT Operations", effective: "March 1, 2025",
    sections: [
      ["Frequency", "HarborPay production databases receive a full backup every day."],
      ["Failures", "Beacon alerts on any failed job. The on-call engineer opens an incident ticket and reruns the backup within 24 hours. A failure that is fixed this way is the process working as designed."],
      ["Restore testing", "A restore from backup is tested every quarter and the results are documented."],
    ],
  },
  payroll: {
    id: "FIN-03", title: "Payroll Operations Procedures", owner: "Dana Whitfield, Controller", effective: "October 1, 2025",
    sections: [
      ["Input edit checks", "HarborPay rejects pay-rate changes over 100% without a client override, missing bank details and duplicate employee IDs, and flags more than 120 hours in a week. Rule changes follow ENG-02."],
      ["Funding reconciliation", "For each payroll run, the register total is reconciled to bank funding. A reviewer signs off within one (1) business day. When the Controller is out, the Assistant Controller reviews."],
      ["Tax filings", "Tax liability accounts are reconciled to deposits and filings every month and reviewed by the Controller before the filing deadline."],
    ],
  },
  incident: {
    id: "SEC-09", title: "Incident Response Plan", owner: "Marcus Oyelaran, Director of IT Operations", effective: "May 1, 2025",
    sections: [
      ["Logging", "Confirmed security incidents are logged as SEC tickets in Tessera."],
      ["Triage", "Incidents are triaged within one (1) business day of detection."],
      ["Closure", "Each incident is closed with a documented root cause. A tabletop exercise is run every year."],
    ],
  },
  personnel: {
    id: "HR-05", title: "Personnel Security Policy", owner: "Helen Cho, HR Director", effective: "February 1, 2025",
    sections: [
      ["Screening", "Background checks must be cleared before the employee's start date."],
      ["Training", "New hires sign the information security policy on day one and finish security awareness training within thirty (30) days of starting. All staff retake it every year."],
    ],
  },
  risk: {
    id: "GOV-01", title: "Risk Management Policy", owner: "Risk Committee", effective: "January 1, 2025",
    sections: [
      ["Annual assessment", "The Risk Committee performs an enterprise risk assessment every year covering fraud, technology and vendor risks."],
      ["Approval", "The CEO, CFO and CTO approve the assessment, and it is presented to the Board of Directors."],
    ],
  },
};
