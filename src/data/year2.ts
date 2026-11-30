import type { CustomSection, Link, ModuleInfo, YearContent } from "./types";
import type { TAISP_MAJORS, Year1ModuleDetails as ModuleDetails } from "./year1";

// Seed content for Year 2. Sections use the contributed-section shape so they
// can be edited through Contribute like any other section.
// Mock content: replace with a backend/CMS once one exists.

const URECA_PAGE = "https://www.ntu.edu.sg/education/undergraduate-research-experience-on-campus-(ureca)/current-students";
const STUDENT_INTRANET = { label: "Student Intranet", href: "https://student-intranet.ntu.edu.sg" };

// Source: NTU URECA "Current Students" page (read 29 Nov 2026). Dates recur
// each academic year; check the page for changes before relying on them.
const ureca: CustomSection = {
  id: "ureca",
  heading: "URECA",
  items: [
    {
      id: "ureca-workshops",
      title: "Workshops & online quizzes (Sem 1 / Sem 2)",
      body: "Mandatory, on NTULearn. First-time students attend Workshops 1 and 2; returning students attend 3 and 4. Schedules are on the Student Intranet.",
      link: STUDENT_INTRANET,
    },
    {
      id: "ureca-research-integrity",
      title: "Research Integrity modules: 31 Dec",
      body: "First-time URECA students complete the Research Integrity course modules on NTULearn.",
    },
    {
      id: "ureca-abstract",
      title: "Abstract: end-Feb (28 Feb)",
      body: "Up to 250 words, submitted on the Student Intranet to your supervisor. Missing this deadline removes your access to the consumables claim system.",
      link: STUDENT_INTRANET,
    },
    {
      id: "ureca-poster",
      title: "Research poster: end-Mar (31 Mar)",
      body: "Exhibit-able poster using the URECA template, submitted on the Student Intranet to your supervisor. A rejected poster must be resubmitted within 3 days of the deadline.",
      link: STUDENT_INTRANET,
    },
    {
      id: "ureca-consumables",
      title: "Consumables claims: 31 May, 2359",
      body: "PO pre-approval or reimbursement through the URECA claim system, verified by your supervisor. Late claims are not accepted.",
    },
    {
      id: "ureca-paper",
      title: "Research paper & reflection: end-Jun (30 Jun)",
      body: "Paper of 4–12 pages (Turnitin similarity no more than 4% for any single source) plus a reflection of up to 250 words, both on the Student Intranet. A rejected paper must be resubmitted within 3 days. Your supervisor's assessment (15%) is also due end-June.",
      link: STUDENT_INTRANET,
    },
    {
      id: "ureca-add-drop",
      title: "Add/drop: 1 Aug – 30 Sep",
      body: "Add, drop or change your project or supervisor in the URECA system. After that, appeals to withdraw run 1–14 Oct (withdrawal form emailed to ureca@ntu.edu.sg).",
    },
    {
      id: "ureca-source",
      title: "Full details",
      body: "All deadlines, templates and claim guidelines are on the URECA Current Students page.",
      link: { label: "URECA: Current Students", href: URECA_PAGE },
    },
  ],
};

// Year 2 modules follow the AY2025-26 TAISP curricula (CSC, DSAI, AISC: the
// cohort in Year 2 during AY2026/27). Summaries and links come from NTUMods.
const m = (id: string, code: string, name: string, summary: string): ModuleInfo => ({
  id,
  code,
  name,
  summary,
  tools: [],
  prep: [],
  needsVerification: false,
});

const modules: ModuleInfo[] = [
  m("sc2005", "SC2005", "Operating Systems", "Learn the core concepts of modern operating systems and how their main components are designed and implemented."),
  m("sc2006", "SC2006", "Software Engineering", "Work through the software engineering process, from requirements and design to testing, maintenance, project management and quality."),
  m("sc2301", "SC2301", "Algorithm Design & Analysis", "Design and analyse algorithms for sorting, shortest paths, spanning trees, dynamic programming and string matching, and meet P vs NP."),
  m("sc2302", "SC2302", "Object Oriented Design & Programming", "Build an object-oriented mindset: encapsulation, inheritance, polymorphism, UML and design principles for reuse, illustrated in Java."),
  m("sc2300", "SC2300", "Machine Learning", "A mathematically rigorous foundation in machine learning for TAISP students, focusing on core principles rather than only deep learning."),
  m("ethical-ai", "SCxxxx", "Ethical AI", "AISC core module on the ethics of artificial intelligence."),
  m("mh2802", "MH2802", "Linear Algebra for Scientists", "Extend your linear algebra and vector space skills for upper-level computing and physical science courses."),
  m("sc5403", "SC5403", "Master Class 3 (Formal Methods and Artificial Intelligence)", "TAISP masterclass on formal methods and how they connect with artificial intelligence."),
  m("cc0006", "CC0006", "Sustainability: Society, Economy & Environment", "Analyse sustainability challenges from social, economic and environmental perspectives, and propose solutions for Singapore and the world."),
  m("cc0007", "CC0007", "Science & Technology for Humanity", "Explore ageing societies and artificial intelligence through several disciplinary lenses, as an informed citizen and ethical innovator."),
  m("ml0004", "ML0004", "Career Design and Workplace Readiness in a Dynamic World", "Assess your strengths, practise résumé writing and interviews, and use the feedback to build a career plan."),
  m("sc5915", "SC5915", "URECA", "A year-long undergraduate research project with a faculty supervisor. See the URECA section for deadlines and CCDS supervisors."),
  m("sc2207", "SC2207", "Introduction to Databases", "Design relational databases and use relational database management systems, the technology behind most websites and business systems."),
  m("sc2008", "SC2008", "Computer Network", "Learn how LANs, WANs and the Internet work through their concepts and protocols, with socket programming labs and an introduction to cloud computing."),
  m("sc2320", "SC2320", "Data Analytics & Mining", "Turn large datasets into insight with scalable clustering, classification, pattern mining, graph analytics and tools such as Apache Spark."),
  m("mh3500", "MH3500", "Statistics II", "Study parameter estimation and hypothesis testing from a mathematically rigorous perspective."),
  m("mh2510", "MH2510", "Statistics I", "Practical statistical methods and data analysis skills for science students."),
  m("ai-for-society", "SCxxxx", "AI for Society", "AISC core module on the role and impact of AI in society."),
  m("hw0218", "HW0218", "Communication Across the Sciences", "Practise reading and citing scientific sources, writing proposals, and presenting scientific ideas to academic and public audiences."),
  m("nh0001", "NH0001", "Tech-for-Good Service Learning", "Partner with a social service agency and use design thinking and project management to prototype technology-enabled solutions. Graded pass/fail."),
  m("sc5404", "SC5404", "Master Class 4 (Introduction to Program Synthesis)", "TAISP masterclass introducing program synthesis."),
];

// Type-only import keeps this file loadable by the Node test runner.
const ALL_MAJORS: typeof TAISP_MAJORS = ["CSC", "DSAI", "AISC"];

const ntumods = (code: string, semester: 1 | 2, label: string): Link => ({
  label: `${label} on NTUMods`,
  href: `https://ntumods.com/mods/${code}/2026/${semester}`,
});
const NO_CODE_NOTE = "The study plan doesn't list a course code for this module yet.";

const SC2301_ASSESSMENT: ModuleDetails["assessment"] = {
  components: [
    { name: "Midterm quiz", weight: 32.5 },
    { name: "Final quiz", weight: 62.5 },
    { name: "Seminar attendance", weight: 5 },
  ],
};

const semester1ModuleDetails: Partial<Record<string, ModuleDetails>> = {
  sc2005: {
    majors: ["CSC"],
    academicUnits: 3,
    courseType: "Core",
    prerequisite: "SC1006 and SC1007",
    links: [ntumods("SC2005", 1, "Operating Systems")],
  },
  sc2006: {
    majors: ["CSC", "DSAI"],
    academicUnits: 3,
    courseType: "Core",
    corequisite: "SC2302 Object Oriented Design & Programming",
    assessment: {
      components: [
        { name: "Project", weight: 45 },
        { name: "Final exam", weight: 50 },
        { name: "Tutorial attendance", weight: 5 },
      ],
    },
    links: [ntumods("SC2006", 1, "Software Engineering")],
  },
  sc2301: {
    majors: ALL_MAJORS,
    academicUnits: 3,
    courseType: "T-Core",
    prerequisite: "SC1303",
    assessment: SC2301_ASSESSMENT,
    links: [ntumods("SC2301", 1, "Algorithm Design & Analysis")],
  },
  sc2302: {
    majors: ALL_MAJORS,
    academicUnits: 3,
    courseType: "T-Core",
    prerequisite: "SC1303",
    links: [ntumods("SC2302", 1, "Object Oriented Design & Programming")],
  },
  "ethical-ai": {
    majors: ["AISC"],
    academicUnits: 3,
    courseType: "Core",
    curriculumNote: NO_CODE_NOTE,
    links: [],
  },
  mh2802: {
    majors: ["AISC"],
    academicUnits: 3,
    courseType: "T-Core",
    links: [ntumods("MH2802", 1, "Linear Algebra for Scientists")],
  },
  sc5403: {
    majors: ["AISC"],
    academicUnits: 2,
    courseType: "BDE",
    prerequisite: "SC2301 and MH1812",
    curriculumNote: "CSC and DSAI take this masterclass in Year 3.",
    links: [ntumods("SC5403", 1, "SC5403")],
  },
  cc0006: {
    majors: ["DSAI", "AISC"],
    academicUnits: 3,
    courseType: "C-Core",
    links: [ntumods("CC0006", 1, "CC0006")],
  },
  cc0007: {
    majors: ["CSC", "DSAI"],
    academicUnits: 3,
    courseType: "C-Core",
    links: [ntumods("CC0007", 1, "CC0007")],
  },
  ml0004: {
    majors: ["DSAI", "AISC"],
    academicUnits: 2,
    courseType: "C-Core",
    curriculumNote: "CSC takes this module in Year 1 Semester 2.",
    links: [ntumods("ML0004", 1, "ML0004")],
  },
  sc5915: {
    majors: ALL_MAJORS,
    academicUnits: 4,
    courseType: "BDE",
    curriculumTitle: "URECA (Part 1)",
    curriculumNote: "Runs across both semesters. Part 1 is graded IP (in progress); the 4 AU are counted in Semester 2.",
    links: [{ label: "URECA: Current Students", href: URECA_PAGE }],
  },
};

const semester2ModuleDetails: Partial<Record<string, ModuleDetails>> = {
  sc2207: {
    majors: ["CSC", "DSAI"],
    academicUnits: 3,
    courseType: "Core",
    corequisite: "SC2301 Algorithm Design & Analysis",
    links: [ntumods("SC2207", 2, "Introduction to Databases")],
  },
  sc2008: {
    majors: ["CSC"],
    academicUnits: 3,
    courseType: "Core",
    prerequisite: "SC1305 and SC2500",
    links: [ntumods("SC2008", 2, "Computer Network")],
  },
  sc2300: {
    majors: ALL_MAJORS,
    academicUnits: 3,
    courseType: "T-Core",
    prerequisite: "SC1315",
    links: [ntumods("SC2300", 2, "Machine Learning")],
  },
  sc2320: {
    majors: ["CSC", "DSAI"],
    academicUnits: 3,
    courseType: "T-Core",
    prerequisite: "SC1315",
    links: [ntumods("SC2320", 2, "Data Analytics & Mining")],
  },
  mh3500: {
    majors: ["DSAI"],
    academicUnits: 4,
    courseType: "Core",
    prerequisite: "MH1805",
    corequisite: "MH2510 Statistics I",
    curriculumTitle: "Statistics",
    links: [ntumods("MH3500", 2, "Statistics II")],
  },
  mh2510: {
    majors: ["DSAI"],
    academicUnits: 4,
    courseType: "Core",
    prerequisite: "MH2500",
    links: [ntumods("MH2510", 2, "Statistics I")],
  },
  "ai-for-society": {
    majors: ["AISC"],
    academicUnits: 3,
    courseType: "Core",
    curriculumNote: NO_CODE_NOTE,
    links: [],
  },
  cc0006: {
    majors: ["CSC"],
    academicUnits: 3,
    courseType: "C-Core",
    links: [ntumods("CC0006", 2, "CC0006")],
  },
  cc0007: {
    majors: ["AISC"],
    academicUnits: 3,
    courseType: "C-Core",
    links: [ntumods("CC0007", 2, "CC0007")],
  },
  hw0218: {
    majors: ["AISC"],
    academicUnits: 2,
    courseType: "Professional Series",
    prerequisite: "SC1301",
    links: [ntumods("HW0218", 2, "HW0218")],
  },
  nh0001: {
    majors: ALL_MAJORS,
    academicUnits: 3,
    courseType: "CSL",
    links: [ntumods("NH0001", 2, "NH0001")],
  },
  sc5404: {
    majors: ALL_MAJORS,
    academicUnits: 2,
    courseType: "BDE",
    prerequisite: "SC1303",
    links: [ntumods("SC5404", 2, "SC5404")],
  },
  sc5915: {
    majors: ALL_MAJORS,
    academicUnits: 4,
    courseType: "BDE",
    curriculumTitle: "URECA (Part 2)",
    curriculumNote: "Continues from Semester 1.",
    links: [{ label: "URECA: Current Students", href: URECA_PAGE }],
  },
};

export const YEAR2_SEMESTERS = ["y2s1", "y2s2"] as const;
export type Year2Semester = (typeof YEAR2_SEMESTERS)[number];

export const YEAR2_MODULE_DETAILS: Record<Year2Semester, Partial<Record<string, ModuleDetails>>> = {
  y2s1: semester1ModuleDetails,
  y2s2: semester2ModuleDetails,
};

export const YEAR2_CONTENT: YearContent = {
  checklist: [],
  tips: [],
  modules,
  resources: [],
  customSections: [ureca],
};
