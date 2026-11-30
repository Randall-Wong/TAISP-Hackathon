import type { Faq } from "./types";

// Source: TAISP Welcome Information Pack 2026 (TAISP Club Committee).
export const FAQS: Faq[] = [
  {
    id: "faq-getting-to-ntu",
    question: "How do I get to NTU?",
    answer:
      "Two easy options. (1) Bus 179 from Boon Lay Bus Interchange: 11 stops to NTU's North Spine. (2) The free NTU Campus Rider shuttle from the bus stop at Pioneer MRT Station Exit B, which comes every 10-15 minutes.",
    years: [1, 2, 3, 4],
    keywords: ["get to ntu", "bus", "179", "shuttle", "campus rider", "pioneer", "boon lay", "transport", "travel", "mrt", "commute", "north spine"],
  },
  {
    id: "faq-ttop-dates",
    question: "When is TTOP (TAISP Transition & Orientation Programme)?",
    answer:
      "TTOP 2026 runs 20-22 July. TAISP Orientation is 20 July 2pm-8pm, 21 July 9:30am-8pm and 22 July 9:30am-6:30pm. The NTU Honours College Orientation is on the morning of 20 July, 9:45am-1:30pm.",
    years: [1],
    keywords: ["ttop", "orientation", "orientation programme", "transition", "when", "schedule", "timing", "dates", "july", "honours college", "freshie", "o week"],
  },
  {
    id: "faq-what-to-bring",
    question: "What should I bring to orientation?",
    answer: "Bring a water bottle, any medication you need, and your phone. Come with an open mind and a desire to win!",
    years: [1],
    keywords: ["bring", "pack", "what to bring", "water bottle", "medication", "items", "prepare for orientation"],
  },
  {
    id: "faq-essential-apps",
    question: "Which apps should I download?",
    answer:
      "NTU Omnibus (live wait times for campus shuttles and public buses), NTU Pass (access to secured areas and library borrowing), your bank's app (shops on campus are cashless, e.g. PayLah!) and bookmark NTU Maps, a website showing every venue on campus.",
    years: [1, 2, 3, 4],
    keywords: ["app", "apps", "download", "omnibus", "ntu pass", "bank", "paylah", "cashless", "payment", "pay", "maps", "map", "library", "access card"],
  },
  {
    id: "faq-math-refresher",
    question: "Should I take the NTU math refresher course?",
    answer:
      "Yes. Before school starts you should get an email from NTU offering a mathematics preparatory course. It's very helpful, especially for NSFs, to rebuild your fundamentals. Take it seriously once it starts.",
    years: [1],
    keywords: ["math", "maths", "mathematics", "refresher", "preparatory", "prep course", "nsf", "national service", "fundamentals", "rusty"],
  },
  {
    id: "faq-ide",
    question: "Which IDE do I need for my modules?",
    answer:
      "SC1303 uses VS Code and Python. The first seminar covers installation, and you can set up both beforehand. SC2002/SC2302 use Eclipse by default, but seniors recommend IntelliJ because its Code With Me ('code together') feature helps with live group project components. JetBrains IDEs are free with a student licence.",
    years: [1, 2],
    keywords: ["ide", "vs code", "vscode", "python", "intellij", "eclipse", "editor", "jetbrains", "code together", "code with me", "sc1303", "sc2002", "sc2302", "software", "install"],
  },
  {
    id: "faq-free-tools",
    question: "What free tools can I get as a student?",
    answer:
      "Activate the GitHub Student Developer Pack for free GitHub Copilot and more. JetBrains IDEs are also free for students. Your student status usually unlocks many useful coding tools.",
    years: [1, 2, 3, 4],
    keywords: ["free", "github", "student pack", "developer pack", "copilot", "jetbrains", "licence", "license", "discount", "tools"],
    link: { label: "GitHub Student Developer Pack", href: "https://education.github.com/pack" },
  },
  {
    id: "faq-git",
    question: "Do I need to know git?",
    answer:
      "Yes. Once your IDEs are installed, get comfortable with git clone, git push, git branch and git merge. You'll use them for group projects.",
    years: [1, 2],
    keywords: ["git", "github", "version control", "clone", "push", "branch", "merge", "commit"],
  },
  {
    id: "faq-llms",
    question: "Can I use ChatGPT or other AI tools?",
    answer:
      "Get comfortable using several LLMs (ChatGPT, DeepSeek, Claude, Gemini) to work around usage limits, but always verify the output and think critically before copying it. Try to understand the answer to get the most out of each prompt. Perplexity.ai's deep research is useful for understanding the state of the art in research. Always follow each module's rules on AI use.",
    years: [1, 2, 3, 4],
    keywords: ["ai", "llm", "llms", "chatgpt", "claude", "gemini", "deepseek", "perplexity", "gpt", "chatbot", "research"],
  },
  {
    id: "faq-moocs",
    question: "What online courses (MOOCs) do seniors recommend?",
    answer:
      "Harvard CS50x: many TAISP scholars found it prepared them for SC1303 and gave them intuition for SC1006. DeepLearning.AI's Machine Learning course takes you from zero to coding your own neural network.",
    years: [1],
    keywords: ["mooc", "moocs", "online course", "course", "cs50", "cs50x", "harvard", "deeplearning", "machine learning", "ml", "neural network", "prepare", "preparation", "self study", "before school"],
    link: { label: "Harvard CS50x", href: "https://cs50.harvard.edu/x/" },
  },
  {
    id: "faq-reading",
    question: "Is there a reading list?",
    answer:
      "Seniors recommend 'Deep Learning with PyTorch' by Stevens et al. to get familiar with PyTorch, and the article 'Cognitive Load is what matters' for writing readable code.",
    years: [1, 2],
    keywords: ["read", "reading", "book", "books", "pytorch", "deep learning", "cognitive load", "readable code", "clean code"],
  },
  {
    id: "faq-grades",
    question: "How should I approach studying and grades?",
    answer:
      "Keep up with content in sync with your quiz schedule. Falling behind is hard to recover from because quizzes are graded constantly. Grades shouldn't be your only priority: study smart, work out what can be asked in exams and work backwards, and make time for hackathons, projects and mentors.",
    years: [1, 2, 3, 4],
    keywords: ["study", "studying", "grades", "gpa", "quiz", "quizzes", "exam", "exams", "fall behind", "behind", "workload", "consistent", "consistency", "cope"],
  },
];
