export function parseAdminEmails(raw = process.env.ADMIN_EMAILS) {
  return (raw ?? "")
    .split(/[,;\s]+/)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.includes("@"));
}

export function isAllowlistedAdmin(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return parseAdminEmails().includes(normalized);
}
