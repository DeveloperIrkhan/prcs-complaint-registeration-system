/**
 * Where each role lands after signing in. Employees file complaints, while
 * support staff and admins work from their dashboards.
 */
export function homeRouteForRole(role?: string | null) {
  switch (role) {
    case "admin":
      return "/dashboard";
    case "technician":
      return "/user-dashboard";
    case "employee":
    default:
      return "/register-complaint";
  }
}

/**
 * Prevent open redirects by only allowing same-site absolute paths.
 */
export function isSafeInternalPath(value?: string | null) {
  if (!value) return false;
  if (!value.startsWith("/")) return false;
  if (value.startsWith("//")) return false;

  return true;
}
