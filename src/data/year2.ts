import type { CustomSection, ModuleInfo, YearContent } from "./types";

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

// Source: NTUMods module pages (ntumods.com/mods/<code>, read 29 Nov 2026).
// Class times are for AY2026/27; check the official timetable each semester.
const modules: ModuleInfo[] = [
  {
    id: "sc2301",
    code: "SC2301",
    name: "Algorithm Design & Analysis",
    summary:
      "Complexity analysis of recursive algorithms, and designing algorithms for sorting, shortest paths, minimum spanning trees, matrix-chain multiplication, longest common subsequence and string matching. Also covers P vs NP and greedy heuristics for NP-complete problems.",
    tools: [],
    prep: [
      "3 AU, Core. Prerequisite: SC1303 (Turing AI Scholars only)",
      "TAISP class (AY26/27): Wednesday 1:30–4:20pm, TAISP Space (index 10418)",
      "Mutually exclusive with SC2001 and CT2006",
    ],
    needsVerification: false,
    semester: 1,
    assessment: [
      { component: "Midterm quiz", weight: 32.5 },
      { component: "Final quiz", weight: 62.5 },
      { component: "Seminar attendance", weight: 5 },
    ],
  },
  {
    id: "sc2302",
    code: "SC2302",
    name: "Object Oriented Design & Programming",
    summary:
      "Builds an object-oriented mindset: encapsulation, separating design from implementation, inheritance and polymorphism, UML diagrams and design principles for reuse, illustrated in Java.",
    tools: ["Java", "IntelliJ IDEA"],
    prep: [
      "3 AU, Core. Prerequisite: SC1303 (Turing AI Scholars only)",
      "AY26/27 classes (index 10419): lecture Tuesday 2:30–4:20pm; TAISP tutorial Wednesday 10:30–11:20am (teaching weeks 2–13)",
      "Mutually exclusive with SC2002 and CT2003",
    ],
    needsVerification: false,
    semester: 1,
  },
  {
    id: "sc2006",
    code: "SC2006",
    name: "Software Engineering",
    summary:
      "The software engineering process end to end: requirements and specifications, design and construction, testing and integration, maintenance, project management, quality, dependability and security.",
    tools: [],
    prep: [
      "3 AU, Core. Listed with SC2002 as a corequisite",
      "TAISP groups (AY26/27): index 10257 (TAIS1) or 10258 (TAIS2). Tutorial Thursday 10:30–11:20am (weeks 2–13); lab Monday 12:30–2:20pm (odd weeks)",
      "Mutually exclusive with CE2006, CZ2006 and IE4001",
    ],
    needsVerification: false,
    semester: 1,
    assessment: [
      { component: "Project", weight: 45 },
      { component: "Final exam", weight: 50 },
      { component: "Tutorial attendance", weight: 5 },
    ],
  },
  {
    id: "sc2207",
    code: "SC2207",
    name: "Introduction to Databases",
    summary:
      "Designing relational databases and using relational database management systems (RDBMS), the systems behind most websites, banking and telecoms software.",
    tools: [],
    prep: [
      "3 AU, Core. Listed prerequisites: SC2001 (corequisite), MH1403, IE2108",
      "TAISP groups (AY26/27): index 10324 (TAIS1) or 10325 (TAIS2). Tutorial Thursday 9:30–10:20am; lab Thursday 10:30am–12:20pm (TAIS1 odd weeks, TAIS2 even weeks)",
      "AY26/27 exam: 29 April 2027, 5–7pm",
    ],
    needsVerification: false,
    semester: 2,
  },
];

export const YEAR2_CONTENT: YearContent = {
  checklist: [],
  tips: [],
  modules,
  resources: [],
  customSections: [ureca],
};
