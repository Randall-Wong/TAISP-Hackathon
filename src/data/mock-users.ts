import type { YearOfStudy } from "./types";

// MOCK user directory standing in for the real scholar database.
// Demo accounts only: these are not real NTU accounts or passwords.
// In production, sign-in should go through NTU's SSO rather than the app
// handling NTU passwords itself (see HANDOFF.md).

export type Role = "scholar" | "moderator";

export type MockUserRecord = {
  id: string;
  name: string;
  email: string;
  year: YearOfStudy;
  role: Role;
  /** Demo password. A real database would store a salted hash, never plain text. */
  demoPassword: string;
};

export const DEMO_PASSWORD = "taisp-demo-2026";

export const MOCK_USERS: MockUserRecord[] = [
  { id: "u-1001", name: "Alex Tan", email: "alex.tan@e.ntu.edu.sg", year: 1, role: "scholar", demoPassword: DEMO_PASSWORD },
  { id: "u-1002", name: "Jordan Lim", email: "jordan.lim@e.ntu.edu.sg", year: 1, role: "scholar", demoPassword: DEMO_PASSWORD },
  { id: "u-2001", name: "Sam Wee", email: "sam.wee@e.ntu.edu.sg", year: 2, role: "scholar", demoPassword: DEMO_PASSWORD },
  { id: "u-3001", name: "Priya Raman", email: "priya.raman@e.ntu.edu.sg", year: 3, role: "scholar", demoPassword: DEMO_PASSWORD },
  { id: "u-9001", name: "TAISP Committee", email: "taisp.committee@e.ntu.edu.sg", year: 4, role: "moderator", demoPassword: DEMO_PASSWORD },
];
