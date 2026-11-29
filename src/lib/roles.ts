// User roles and sign-in rules. Safe to import from client components.

/**
 * scholar: regular app user.
 * moderator: TAISP Club moderator. Reviews contributions, sees the audit log,
 *   invites other moderators.
 * office: TAISP Office staff. Same powers as moderators.
 */
export type Role = "scholar" | "moderator" | "office";

/**
 * Which sign-in page was used. A moderator who is also a scholar uses the same
 * email and password for both; moderator powers only apply in the moderator view.
 */
export type SessionView = "scholar" | "moderator";

export const ROLE_LABELS: Record<Role, string> = {
  scholar: "Scholar",
  moderator: "Moderator",
  office: "TAISP Office",
};

export function isReviewer(role: Role): boolean {
  return role === "moderator" || role === "office";
}

/** Why this account can't use this sign-in page, or null if it can. */
export function signInError(account: { role: Role; year: number | null }, view: SessionView): string | null {
  if (view === "moderator" && !isReviewer(account.role)) {
    return "This account isn't a moderator. Use the scholar sign-in instead.";
  }
  if (view === "scholar" && account.year === null) {
    return "This is a staff account. Use the moderator sign-in instead.";
  }
  return null;
}

/** The role that applies in this session: the scholar view never has moderator powers. */
export function effectiveRole(accountRole: Role, view: SessionView): Role {
  return view === "moderator" && isReviewer(accountRole) ? accountRole : "scholar";
}

/** Reviewers can't approve or reject their own contributions. */
export function canReviewContribution(reviewerId: string, submitterId: string): boolean {
  return reviewerId !== submitterId;
}
