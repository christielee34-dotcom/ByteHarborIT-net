// @polsia:user-owned

export type AdminIdentity =
  | {
      email?: string | null;
      emailVerified?: boolean;
      role?: string | null;
    }
  | null
  | undefined;

/** Admin access requires both a verified email and the admin role. */
export function hasVerifiedAdminAccess(user: AdminIdentity): boolean {
  return (
    user?.emailVerified === true &&
    (user.role?.split(',').some((role) => role.trim() === 'admin') ?? false)
  );
}

/** Request data is private to the configured owner, even if another admin exists. */
export function hasVerifiedOwnerAccess(user: AdminIdentity, ownerEmail?: string): boolean {
  const configuredEmail = ownerEmail?.trim().toLowerCase();
  return (
    hasVerifiedAdminAccess(user) &&
    Boolean(configuredEmail) &&
    user?.email?.trim().toLowerCase() === configuredEmail
  );
}
