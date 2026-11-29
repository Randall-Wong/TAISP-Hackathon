import type { ChecklistItem, ModuleInfo, Resource, SeniorTip, YearContent } from "./types";

// Source: TAISP Welcome Information Pack 2026 (TAISP Club Committee).
// Mock content: replace with a backend/CMS once one exists.

const checklist: ChecklistItem[] = [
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
    title: "Get a JetBrains student licence and install PyCharm",
    detail: "PyCharm is used in SC1303. IntelliJ is recommended for SC2002/SC2302 group work.",
    category: "Tools",
    link: { label: "JetBrains for students", href: "https://www.jetbrains.com/community/education/#students" },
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

const modules: ModuleInfo[] = [
  {
    id: "sc1303",
    code: "SC1303",
    name: "Programming with Data Structures and Algorithms",
    summary: "Core programming module. Seniors found the rigour of CS50x good preparation for it.",
    tools: ["PyCharm"],
    prep: ["Work through Harvard CS50x", "Install PyCharm with a JetBrains student licence", "Get comfortable with git"],
    needsVerification: true,
  },
  {
    id: "sc1006",
    code: "SC1006",
    name: "Computer Architecture and Organisation",
    summary: "How machines work at a lower level. CS50x builds useful intuition for it.",
    tools: [],
    prep: ["CS50x's lower-level material (memory, C) builds the intuition you need"],
    needsVerification: true,
  },
];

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
  modules,
  resources,
  customSections: [],
};
