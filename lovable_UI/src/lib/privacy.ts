/** Mask an email for privacy display, e.g. jo***@example.com */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain || !local) return "***";
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

/** Mask a display name partially, e.g. Jo*** */
export function maskName(name: string): string {
  if (name.length <= 2) return "***";
  return `${name.slice(0, 2)}***`;
}
