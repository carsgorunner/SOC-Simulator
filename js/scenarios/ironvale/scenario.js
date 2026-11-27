/* Scenario 2: Ironvale Data Centers. Colocation + media vaulting. SOC 2 only.
 * Teaches physical/environmental controls, the inclusive method, and the Confidentiality category.
 * Every company, person and product here is invented.
 */
window.SOC = window.SOC || {};

SOC.pack("ironvale").reports = ["SOC2"];
SOC.pack("ironvale").meta = {
  title: "Ironvale Data Centers",
  industry: "Colocation data centers and backup tape vaulting",
  reports: "SOC 2 only",
  difficulty: "Intermediate",
  teaches: ["Physical and environmental controls", "Inclusive method (subservice org is tested)", "Confidentiality: media destruction"],
};

SOC.pack("ironvale").text = {
  qualifiedWhy: "because Ironvale couldn't show that confidential customer media was destroyed",
  qualifiedBasis: "From February to May 2026, after Ironvale changed shredding vendors, certificates of destruction were not obtained for some customer media sent for destruction, and two tapes could not be located.",
  type1Note: "A Type 2 would have tested the whole period and found the missing destruction certificates from February to May.",
  lesson: "Subservice organizations aren't always carved out. When the vendor performs key controls and agrees to take part, the inclusive method gives readers the full picture.",
};

SOC.pack("ironvale").scenario = {
  serviceOrg: {
    name: "Ironvale Data Centers, LLC",
    short: "Ironvale",
    product: "Colocation and Media Vaulting",
    summary:
      "Ironvale runs three colocation facilities where about 220 customers, mostly SaaS companies, rent racks and cages. " +
      "Ironvale provides the building, physical security, power, cooling and remote hands. It also stores customers' backup tapes " +
      "in an on-site vault and destroys them on request.",
  },

  subservice: {
    name: "Sentinel Guard Services",
    role: "contracted security guards who staff every facility's front desk",
    method: "inclusive",
    usedFor: "front-desk security guard services",
    note: "Sentinel has agreed to give its own written assertion and to let you test the controls its guards perform.",
  },

  period: {
    type2: { start: "2025-07-01", end: "2026-06-30", label: "July 1, 2025 to June 30, 2026" },
    type1: { asOf: "2026-06-30", label: "June 30, 2026" },
  },

  systems: [
    { id: "facilities", name: "Facilities RDG-1, RDG-2, RDG-3", kind: "Data centers", desc: "Three colocation buildings with cages, power and cooling." },
    { id: "passpoint", name: "PassPoint", kind: "Badge access", desc: "Badge readers, mantraps and access logs." },
    { id: "lumen", name: "Lumen VMS", kind: "CCTV", desc: "Camera recording, retention and monitoring." },
    { id: "thermon", name: "Thermon BMS", kind: "Building management", desc: "Power, cooling, temperature and humidity monitoring and alerts." },
    { id: "vaultlink", name: "VaultLink", kind: "Customer portal", desc: "Access requests, authorized contact lists, tape shipments and tickets." },
    { id: "vault", name: "Media vault", kind: "Tape storage", desc: "Climate-controlled vault for customers' backup tapes." },
  ],

  people: [
    { id: "ruth", name: "Ruth Adeyemi", title: "VP, Facilities Operations", dept: "Facilities", initials: "RA", bio: "Owns power, cooling, generators and disaster recovery. Ex-Navy, runs a tight checklist." },
    { id: "gabe", name: "Gabe Lindstrom", title: "Physical Security Manager", dept: "Security", initials: "GL", bio: "Runs badge access, access reviews and CCTV across all three sites." },
    { id: "carla", name: "Carla Mendes", title: "Site Supervisor, Sentinel Guard Services", dept: "Sentinel (subservice org)", initials: "CM", bio: "Supervises the guards at Ironvale's front desks. Works for Sentinel, not Ironvale." },
    { id: "hollis", name: "Hollis Park", title: "Media Vault Manager", dept: "Vault Services", initials: "HP", bio: "Receives, stores and destroys customers' backup tapes." },
    { id: "ivy", name: "Ivy Chen", title: "IT & Security Lead", dept: "IT", initials: "IC", bio: "Looks after VaultLink, the badge system servers and admin access." },
  ],
};
