import type { ChecklistItem, Link, ModuleInfo, Resource, SeniorTip, YearContent } from "./types";

// Source: TAISP Welcome Information Pack 2026 (TAISP Club Committee).
// Mock content: replace with a backend/CMS once one exists.

const checklist: ChecklistItem[] = [
  {
    id: "stars-timetable",
    title: "Check your timetable on STARS",
    detail: "Check your NTU email to find out when your timetable will be available on STARS.",
    category: "Before school",
    link: { label: "Open STARS", href: "https://wish.wis.ntu.edu.sg/pls/webexe/ldap_login.login?w_url=https://wish.wis.ntu.edu.sg/pls/webexe/aus_stars_planner.main" },
  },
  {
    id: "math-refresher",
    title: "Sign up for the NTU Refresher Course in Mathematics",
    detail: "Look out for NTU's email offering the math preparatory course. Especially useful for NSFs.",
    category: "Before school",
  },
  {
    id: "cs50x",
    title: "Start Harvard CS50x",
    detail: "Free programming crash course that seniors say prepares you well for SC1303 and SC1006.",
    category: "Before school",
    link: { label: "cs50.harvard.edu/x", href: "https://cs50.harvard.edu/x/" },
  },
  {
    id: "hc-orientation",
    title: "Attend NTU Honours College Orientation",
    detail: "20 July, 9:45am-1:30pm.",
    category: "Orientation",
  },
  {
    id: "ttop",
    title: "Attend TTOP (TAISP Orientation)",
    detail: "20 July 2pm-8pm, 21 July 9:30am-8pm, 22 July 9:30am-6:30pm.",
    category: "Orientation",
  },
  {
    id: "orientation-bag",
    title: "Pack your orientation bag",
    detail: "Water bottle, medication and phone.",
    category: "Orientation",
  },
  {
    id: "omnibus",
    title: "Download NTU Omnibus",
    detail: "Live wait times for campus shuttles and public buses.",
    category: "Apps & accounts",
  },
  {
    id: "ntu-pass",
    title: "Set up NTU Pass",
    detail: "Needed for secured areas and borrowing library books.",
    category: "Apps & accounts",
  },
  {
    id: "bank-app",
    title: "Set up a bank payment app",
    detail: "Shops on campus are cashless, so have your bank's app (e.g. PayLah!) ready.",
    category: "Apps & accounts",
  },
  {
    id: "ntu-maps",
    title: "Bookmark NTU Maps",
    detail: "A website showing the location of every venue on campus.",
    category: "Apps & accounts",
    link: { label: "maps.ntu.edu.sg", href: "https://maps.ntu.edu.sg/" },
  },
  {
    id: "github-pack",
    title: "Activate the GitHub Student Developer Pack",
    detail: "Free GitHub Copilot and other developer tools.",
    category: "Tools",
    link: { label: "education.github.com/pack", href: "https://education.github.com/pack" },
  },
  {
    id: "jetbrains",
    title: "Get a JetBrains student licence for IntelliJ",
    detail: "Seniors recommend IntelliJ for SC2002/SC2302 group work.",
    category: "Tools",
    link: { label: "JetBrains for students", href: "https://www.jetbrains.com/community/education/#students" },
  },
  {
    id: "sc1303-setup",
    title: "Set up VS Code and Python for SC1303",
    detail: "The first seminar guides you through installing both. You can also install them beforehand.",
    category: "Tools",
  },
  {
    id: "git-basics",
    title: "Learn basic git commands",
    detail: "git clone, git push, git branch and git merge.",
    category: "Tools",
  },
  {
    id: "route",
    title: "Plan your route to campus",
    detail: "Bus 179 from Boon Lay Interchange (11 stops to North Spine), or the free Campus Rider from Pioneer MRT Exit B.",
    category: "Getting around",
  },
];

const tips: SeniorTip[] = [
  {
    id: "attention",
    title: "All you need is attention",
    body: "Learn content in sync with your quiz schedule. Falling behind is very hard to recover from because you'll constantly have graded quizzes. Consistency is key.",
    source: "TAISP Club Committee",
  },
  {
    id: "expectations",
    title: "Adjust your expectations",
    body: "Whether you're aiming for research or industry, grades shouldn't be your only priority. Make the most of each study session, figure out what can be asked in exams and work backwards from there.",
    source: "TAISP Club Committee",
  },
  {
    id: "beyond",
    title: "Explore beyond the curriculum",
    body: "Attend hackathons, work on a project, and reach out to mentors for direct guidance on code projects.",
    source: "TAISP Club Committee",
  },
  {
    id: "llms",
    title: "Use LLMs, but think critically",
    body: "Rotate between ChatGPT, DeepSeek, Claude and Gemini to get around usage limits. Verify the output and understand it before you use it.",
    source: "TAISP Club Committee",
  },
  {
    id: "community",
    title: "Build the community",
    body: "TAISP is a close-knit community. Join events, help each other with studies, and take the initiative to start projects or events in TAISP Club.",
    source: "TAISP Club Committee",
  },
];

// Both semesters follow the AY2026–27 TAISP study plans for module placement.
const semester1Modules: ModuleInfo[] = [
  {
    id: "sc1005",
    code: "SC1005",
    name: "Digital Logic",
    summary: "Learn to analyse and design digital circuits using binary logic, and connect those designs to how digital hardware works.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1303",
    code: "SC1303",
    name: "Programming with Data Structures and Algorithms",
    summary: "Apply computational thinking to programming and choose data structures and algorithms that make software more efficient. The module also introduces intellectual property and licensing for digital work.",
    tools: ["VS Code", "Python"],
    prep: ["Work through Harvard CS50x", "The first seminar walks you through installing VS Code and Python. You can install both beforehand if you prefer. The AY25/26 cohort used PyCharm.", "Get comfortable with git"],
    needsVerification: false,
  },
  {
    id: "mh1805",
    code: "MH1805",
    name: "Calculus",
    summary: "Use single-variable calculus and mathematical reasoning to solve problems drawn from science.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "mh1812",
    code: "MH1812",
    name: "Discrete Mathematics",
    summary: "Practise formal reasoning through problems in number theory, logic, combinatorics, and graph theory.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1301",
    code: "SC1301",
    name: "Language & Logic",
    summary: "Develop clear, persuasive arguments through close reading, essay writing, and peer critique on questions that cross disciplines.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "nh0007",
    code: "NH0007",
    name: "Critical Perspectives on Technology & Society",
    summary: "Explore how AI and ageing societies raise questions about the design, use, and social impact of technology. Use AI-assisted inquiry to examine evidence and develop responses to real problems.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc5401",
    code: "SC5401",
    name: "Master Class 1 (Turing on Computability and Intelligence)",
    summary: "Explore Alan Turing’s ideas about computability and machine intelligence, and how they shaped the foundations of computing and AI.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
];

const semester2Modules: ModuleInfo[] = [
  {
    id: "sc1006",
    code: "SC1006",
    name: "Computer Organisation & Architecture",
    summary: "Explore how a computer’s processor, memory, and peripherals fit together, and how hardware design shapes the instructions software runs.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1008",
    code: "SC1008",
    name: "C and C++ Programming",
    summary: "Learn the foundations of C and C++, including the lower-level programming skills used in systems and embedded software.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1305",
    code: "SC1305",
    name: "Linear Algebra",
    summary: "Develop skills in vectors, vector spaces, and linear algebra, with an emphasis on reasoning and modelling for later computing courses.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1315",
    code: "SC1315",
    name: "Master Class 2 (Artificial Intelligence)",
    summary: "Study foundational AI techniques including search, symbolic reasoning, sequential decision-making, and machine learning.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc2500",
    code: "SC2500",
    name: "Probability and Statistics",
    summary: "Learn probability, random variables, and statistical inference, then apply them to problems such as estimation, regression, and classification.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "nh0003",
    code: "NH0003",
    name: "Ethics and Society in a Changing World",
    summary: "Use philosophical reasoning to examine human rights, political power, and the limits of technology, and practise defending a position on these issues.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "ml0004",
    code: "ML0004",
    name: "Career Design and Workplace Readiness in a Dynamic World",
    summary: "Assess your strengths, practise résumé writing and interviews, and use the feedback to build a career plan.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1002",
    code: "SC1002",
    name: "AI Foundation",
    summary: "Survey core ideas in modern AI, including deep learning, and explore how to work with AI tools and agents responsibly.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc3021",
    code: "SC3021",
    name: "Data Science Fundamentals",
    summary: "Learn how to frame data science problems and build hands-on data pipelines in Python.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "cc0015",
    code: "CC0015",
    name: "Health & Wellbeing",
    summary: "Examine how physical and mental health, relationships, and the surrounding environment contribute to wellbeing.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "hw0218",
    code: "HW0218",
    name: "Communication Across the Sciences",
    summary: "Practise reading and citing scientific sources, writing proposals, and presenting scientific ideas to academic and public audiences.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
  {
    id: "sc1304",
    code: "SC1304",
    name: "AI for Social Good",
    summary: "Use cases from the UN Sustainable Development Goals to explore what AI can do for social challenges and how to design trustworthy, human-centred solutions.",
    tools: [],
    prep: [],
    needsVerification: false,
  },
];

export const TAISP_MAJORS = ["CSC", "DSAI", "AISC"] as const;
type TaispMajor = (typeof TAISP_MAJORS)[number];

export type Year1ModuleDetails = {
  majors: readonly TaispMajor[];
  academicUnits: number;
  courseType: "Core" | "T-Core" | "C-Core" | "BDE" | "Professional Series" | "CSL";
  prerequisite?: string;
  corequisite?: string;
  curriculumTitle?: string;
  curriculumNote?: string;
  seniorComments?: readonly string[];
  assessment?: {
    components: readonly { name: string; weight?: number; detail?: string }[];
    note?: string;
  };
  revisionFolder?: string;
  links: readonly Link[];
};

// Curriculum details for the module pages, keyed by the IDs in the guide.
const semester1ModuleDetails: Partial<Record<string, Year1ModuleDetails>> = {
  sc1005: {
    majors: ["CSC"],
    academicUnits: 3,
    courseType: "Core",
    assessment: {
      components: [
        { name: "Online tasks", weight: 10, detail: "Based on recorded lectures in LAMS." },
        { name: "Lab assessments", weight: 10, detail: "Completed in lab class." },
        { name: "Lab quizzes", weight: 25, detail: "Taken in lab class. AI use is prohibited." },
        { name: "Tutorial participation", weight: 5 },
        { name: "Final exam", weight: 50, detail: "Closed-book, 90-minute written paper. AI use is prohibited." },
      ],
    },
    revisionFolder: "https://entuedu-my.sharepoint.com/:f:/r/personal/ilakkiya002_e_ntu_edu_sg/Documents/TASK%20REPOSITORY/1.%20Y1S1%20NEW/DLOG%20SC1005?d=wc4e28c1122a74aaab82860316d5505ab&csf=1&web=1&e=v7DAXC",
    links: [{ label: "Digital Logic on NTUMods", href: "https://ntumods.com/mods/SC1005/2026/1" }],
  },
  sc1303: {
    majors: TAISP_MAJORS,
    academicUnits: 4,
    courseType: "T-Core",
    assessment: {
      components: [
        { name: "Part 1 multiple-choice theory quiz", detail: "Week 4" },
        { name: "Part 1 programming assignment" },
        { name: "Part 2 open-ended theory quiz", detail: "Week 8" },
        { name: "Part 3 open-ended theory quiz", detail: "Week 12" },
        { name: "Final programming quiz", detail: "Week 13 on HackerEarth" },
        { name: "Class participation", detail: "Attendance counts towards the course grade." },
      ],
    },
    seniorComments: [
      "This module combines two foundational computing modules: SC1001 Introduction to Computational Thinking & Programming and SC1007 Data Structures & Algorithms.",
    ],
    links: [{ label: "SC1303 on NTUMods", href: "https://ntumods.com/mods/SC1303" }],
  },
  mh1805: {
    majors: TAISP_MAJORS,
    academicUnits: 4,
    courseType: "T-Core",
    seniorComments: [
      "This module is highly self-directed, so try to keep up with the material each week.",
    ],
    assessment: {
      components: [
        { name: "Individual quizzes", weight: 10, detail: "Two quizzes focused on concepts and reasoning." },
        { name: "Team quizzes", weight: 10, detail: "Teams answer the same questions after each individual quiz." },
        { name: "Application exercises", weight: 10, detail: "Team problem-solving tasks that often involve Python." },
        { name: "Peer evaluation", weight: 10, detail: "Teammates evaluate your contribution to team assessments." },
        { name: "Final exam", weight: 60, detail: "Written individual exam." },
      ],
    },
    revisionFolder: "https://entuedu-my.sharepoint.com/:f:/r/personal/ilakkiya002_e_ntu_edu_sg/Documents/TASK%20REPOSITORY/1.%20Y1S1%20NEW/CALC%20MH1805?d=w9a8733372715418b987c1c5e6b8582d2&csf=1&web=1&e=Dc4lex",
    links: [{ label: "Calculus on NTUMods", href: "https://ntumods.com/mods/MH1805" }],
  },
  mh1812: {
    majors: TAISP_MAJORS,
    academicUnits: 3,
    courseType: "T-Core",
    seniorComments: [
      "The continuous assessments are easier than the final exam, so aim for full marks on them.",
    ],
    assessment: {
      components: [
        { name: "Continuous assessment 1", weight: 25 },
        { name: "Continuous assessment 2", weight: 25 },
        { name: "Final exam", weight: 50 },
      ],
    },
    revisionFolder: "https://entuedu-my.sharepoint.com/:f:/r/personal/ilakkiya002_e_ntu_edu_sg/Documents/TASK%20REPOSITORY/1.%20Y1S1%20NEW/DISC%20MH1812?d=wbeb30ccd81ab4c09b9cc6f62e50d5950&csf=1&web=1&e=VF1phE",
    links: [{ label: "Discrete Mathematics on NTUMods", href: "https://ntumods.com/mods/MH1812/2026/1" }],
  },
  sc1301: {
    majors: TAISP_MAJORS,
    academicUnits: 3,
    courseType: "C-Core",
    assessment: {
      components: [
        { name: "CA1: Essay 1 or midterm", weight: 20, detail: "Individual." },
        { name: "CA2: Essay 2", weight: 30, detail: "Individual." },
        { name: "Presentation", weight: 20, detail: "Either fully individual or split into 10% team and 10% individual." },
        { name: "Reflections", weight: 10, detail: "Individual." },
        { name: "Participation", weight: 20, detail: "Individual." },
      ],
      note: "Assessment formats may vary by instructor.",
    },
    links: [{ label: "Language & Logic on NTUMods", href: "https://ntumods.com/mods/SC1301" }],
  },
  nh0007: {
    majors: TAISP_MAJORS,
    academicUnits: 3,
    courseType: "C-Core",
    curriculumTitle: "Science & Technology for Humanity",
    assessment: {
      components: [
        { name: "Individual in-class quizzes (iRA)", weight: 15, detail: "Closed-book. The best four of five scores count." },
        { name: "Team in-class quizzes (tRA)", weight: 5, detail: "Closed-book. The best four of five scores count." },
        { name: "Class participation", weight: 10, detail: "Split into 5% group and 5% individual." },
        { name: "Source library", weight: 20, detail: "Group assignment." },
        { name: "Poster and presentation", weight: 25, detail: "Group assignment." },
        { name: "Reflection paper", weight: 25, detail: "Individual submission required to pass the module." },
      ],
      note: "There is no final exam. The assessment table and assignment brief both list the reflection at 25%, while a syllabus footnote lists 20%. Confirm the weighting on NTULearn.",
    },
    links: [
      { label: "NH0007 on NTUMods", href: "https://ntumods.com/mods/NH0007/2026/1" },
      { label: "NTU Honours College course overview", href: "https://www.ntu.edu.sg/honours-college/key-highlights" },
    ],
  },
  sc5401: {
    majors: TAISP_MAJORS,
    academicUnits: 3,
    courseType: "BDE",
    corequisite: "MH1812 Discrete Mathematics",
    seniorComments: [
      "Professor Peter Millican from the University of Oxford teaches this masterclass, combining philosophy with mathematics.",
    ],
    assessment: {
      components: [
        { name: "Quiz 1", weight: 20, detail: "75 minutes." },
        { name: "Quiz 2", weight: 20, detail: "75 minutes." },
        { name: "Quiz 3", weight: 40, detail: "110 minutes." },
        { name: "Class participation", weight: 20 },
      ],
      note: "This breakdown was reported informally. Confirm the final weighting on NTULearn.",
    },
    revisionFolder: "https://entuedu-my.sharepoint.com/:f:/r/personal/ilakkiya002_e_ntu_edu_sg/Documents/TASK%20REPOSITORY/1.%20Y1S1%20NEW/Master%20Class%20SC5401?d=w72075c9945d14d298b990297a4d20d62&csf=1&web=1&e=954PeD",
    links: [
      { label: "SC5401 on NTUMods", href: "https://ntumods.com/mods/SC5401" },
      { label: "NTU TAISP masterclass overview", href: "https://www.ntu.edu.sg/computing/our-faculty/taisp-masterclass-instructors" },
    ],
  },
};

export const YEAR1_SEMESTERS = ["y1s1", "y1s2"] as const;
export type Year1Semester = (typeof YEAR1_SEMESTERS)[number];

export const YEAR1_MODULE_DETAILS: Record<Year1Semester, Partial<Record<string, Year1ModuleDetails>>> = {
  y1s1: semester1ModuleDetails,
  y1s2: {
    sc1006: {
      majors: ["CSC"],
      academicUnits: 3,
      courseType: "Core",
      prerequisite: "SC1005",
      curriculumNote: "NTUMods lists SC1005 as a corequisite. The TAISP CSC study plan places SC1005 in Semester 1 and lists it as a prerequisite for this module.",
      revisionFolder: "https://entuedu-my.sharepoint.com/:f:/r/personal/ilakkiya002_e_ntu_edu_sg/Documents/TASK%20REPOSITORY/2.%20Y1S2%20old/COM%20SC1006?d=w7ea4d5ecd1bf4c9bb556c0dabe41e3a1&csf=1&web=1&e=MPP9lq",
      links: [{ label: "SC1006 on NTUMods", href: "https://ntumods.com/mods/SC1006" }],
    },
    sc1008: {
      majors: ["CSC"],
      academicUnits: 3,
      courseType: "Core",
      prerequisite: "SC1303",
      links: [{ label: "SC1008 on NTUMods", href: "https://ntumods.com/mods/SC1008" }],
    },
    sc1305: {
      majors: TAISP_MAJORS,
      academicUnits: 3,
      courseType: "T-Core",
      links: [{ label: "SC1305 on NTUMods", href: "https://ntumods.com/mods/SC1305" }],
    },
    sc1315: {
      majors: TAISP_MAJORS,
      academicUnits: 3,
      courseType: "T-Core",
      prerequisite: "SC1303",
      links: [{ label: "SC1315 on NTUMods", href: "https://ntumods.com/mods/SC1315" }],
    },
    sc2500: {
      majors: TAISP_MAJORS,
      academicUnits: 4,
      courseType: "T-Core",
      prerequisite: "MH1805",
      links: [{ label: "SC2500 on NTUMods", href: "https://ntumods.com/mods/SC2500" }],
    },
    nh0003: {
      majors: TAISP_MAJORS,
      academicUnits: 2,
      courseType: "C-Core",
      curriculumNote: "The TAISP study plans list NH0003 as the CC0003 equivalent.",
      links: [{ label: "NH0003 on NTU Honours College", href: "https://www.ntu.edu.sg/honours-college/key-highlights" }],
    },
    ml0004: {
      majors: ["CSC"],
      academicUnits: 2,
      courseType: "C-Core",
      links: [{ label: "ML0004 on NTUMods", href: "https://ntumods.com/mods/ML0004" }],
    },
    sc1002: {
      majors: TAISP_MAJORS,
      academicUnits: 2,
      courseType: "Professional Series",
      prerequisite: "SC1001",
      links: [{ label: "SC1002 on NTUMods", href: "https://ntumods.com/mods/SC1002" }],
    },
    sc3021: {
      majors: ["DSAI"],
      academicUnits: 3,
      courseType: "Core",
      prerequisite: "SC1303",
      links: [{ label: "SC3021 on NTUMods", href: "https://ntumods.com/mods/SC3021" }],
    },
    cc0015: {
      majors: ["DSAI"],
      academicUnits: 2,
      courseType: "C-Core",
      links: [{ label: "CC0015 on NTUMods", href: "https://ntumods.com/mods/CC0015" }],
    },
    hw0218: {
      majors: ["DSAI"],
      academicUnits: 2,
      courseType: "Professional Series",
      prerequisite: "SC1301",
      links: [{ label: "HW0218 on NTUMods", href: "https://ntumods.com/mods/HW0218" }],
    },
    sc1304: {
      majors: ["AISC"],
      academicUnits: 3,
      courseType: "Core",
      links: [{ label: "SC1304 on NTUMods", href: "https://ntumods.com/mods/SC1304" }],
    },
  },
};

const resources: Resource[] = [
  {
    id: "cs50x",
    title: "Harvard CS50x",
    description: "A world-class, free programming crash course.",
    link: { label: "cs50.harvard.edu/x", href: "https://cs50.harvard.edu/x/" },
  },
  {
    id: "dlai-ml",
    title: "DeepLearning.AI Machine Learning",
    description: "Go from zero to coding your own neural network.",
    link: { label: "deeplearning.ai", href: "https://www.deeplearning.ai/courses/machine-learning-specialization/" },
  },
  {
    id: "pytorch-book",
    title: "Deep Learning with PyTorch (Stevens et al.)",
    description: "Get familiar with PyTorch, a crucial machine learning library.",
  },
  {
    id: "cognitive-load",
    title: "Cognitive Load is what matters",
    description: "A good read on writing readable code.",
    link: { label: "github.com/zakirullin/cognitive-load", href: "https://github.com/zakirullin/cognitive-load" },
  },
];

// Seed content for Year 1. FAQs live in ./faqs.ts.
export const YEAR1_CONTENT: YearContent = {
  checklist,
  tips,
  modules: [...semester1Modules, ...semester2Modules],
  resources,
  customSections: [],
};
