/* Ironvale: what each control's evidence looks like, and the policies behind the controls. */
window.SOC = window.SOC || {};

SOC.pack("ironvale").docs = {
  "I-01": { type: "ticket", source: "VaultLink", policy: "physical" },
  "I-02": { type: "report", source: "PassPoint badge review", policy: "physical" },
  "I-03": { type: "log", source: "Sentinel tablet visitor log", policy: "physical" },
  "I-04": { type: "config", source: "Lumen VMS", policy: "physical" },
  "I-05": { type: "report", source: "Thermon BMS maintenance log", policy: "facilities" },
  "I-06": { type: "log", source: "Thermon BMS", policy: "facilities" },
  "I-07": { type: "report", source: "Facilities document library", policy: "facilities" },
  "I-08": { type: "record", source: "VaultLink", policy: "media" },
  "I-09": { type: "certificate", source: "Vault document system", policy: "media" },
  "I-10": { type: "config", source: "VaultLink admin console", policy: "itsec" },
};

SOC.pack("ironvale").policies = {
  physical: {
    id: "PS-01", title: "Physical Access Policy", owner: "Gabe Lindstrom, Physical Security Manager", effective: "June 1, 2025",
    sections: [
      ["Badges", "A badge is issued only after approval by one of the customer's authorized contacts listed in VaultLink (customer staff), or by an Ironvale manager (Ironvale staff). Approvals from anyone else are invalid."],
      ["Quarterly review", "Each customer confirms its active badges every quarter. Rejected badges, and badges unused for 90 days, are deactivated."],
      ["Visitors", "Visitors without a badge show government ID, are recorded in the visitor log, and have a named escort for the whole visit. Sentinel Guard Services performs this under its contract with Ironvale."],
      ["CCTV", "Entrances, mantraps, cage rows and the media vault are recorded. Footage is kept for 90 days, and the security desk is alerted if a camera goes offline."],
    ],
  },
  facilities: {
    id: "FAC-02", title: "Critical Systems Maintenance Standard", owner: "Ruth Adeyemi, VP Facilities Operations", effective: "July 1, 2025",
    sections: [
      ["Generators", "Each generator is tested under load for at least 30 minutes every month. A failed or aborted test must be repeated and passed in the same calendar month."],
      ["Environmental alerts", "Temperature and humidity alerts from Thermon BMS must be acknowledged by the on-site engineer within 15 minutes, with the action taken logged."],
      ["Disaster recovery", "A full disaster recovery exercise is run every year. Results and follow-ups are documented and tracked to closure."],
    ],
  },
  media: {
    id: "VLT-01", title: "Media Handling Procedure", owner: "Hollis Park, Media Vault Manager", effective: "July 1, 2025",
    sections: [
      ["Receipt", "Every incoming tape is barcode scanned and reconciled to the customer's VaultLink manifest. Differences are resolved with the customer within one (1) business day."],
      ["Destruction", "Tapes approved for destruction are logged when handed to the shredding vendor. A certificate of destruction listing every barcode must be filed within ten (10) business days."],
      ["Missing certificates", "If a certificate isn't received on time, the Vault Manager escalates to the vendor and to Security, and the tapes are treated as unaccounted for until confirmed destroyed."],
    ],
  },
  itsec: {
    id: "IT-03", title: "Access Security Standard", owner: "Ivy Chen, IT & Security Lead", effective: "September 1, 2025",
    sections: [
      ["VaultLink", "All VaultLink users, customer and staff, must use multi-factor authentication with an app or hardware key."],
      ["Building systems", "PassPoint, Lumen VMS and Thermon BMS administration is reachable only through the company VPN, which requires MFA."],
    ],
  },
};
