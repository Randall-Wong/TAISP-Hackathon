// User roles. Safe to import from client components.

/**
 * scholar: regular app user.
 * moderator: TAISP Club moderator. Reviews contributions, sees the audit log.
 * office: TAISP Office staff. Same review powers as moderators.
 */
export type Role = "scholar" | "moderator" | "office";

export const ROLE_LABELS: Record<Role, string> = {
  scholar: "Scholar",
  moderator: "Moderator",
  office: "TAISP Office",
};

export function isReviewer(role: Role): boolean {
  return role === "moderator" || role === "office";
}
