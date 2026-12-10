/** Free and disposable providers. The backend MUST enforce the same list: client checks can be bypassed. */
export const BLOCKED_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  // free providers
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'ymail.com', 'outlook.com', 'hotmail.com',
  'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com',
  'rediffmail.com', 'zoho.com', 'mail.com', 'gmx.com', 'yandex.com',
  // common disposable providers
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', '10minutemail.com',
  'tempmail.com', 'temp-mail.org', 'tempmail.net', 'yopmail.com', 'trashmail.com', 'getnada.com',
  'nada.email', 'dispostable.com', 'throwawaymail.com', 'maildrop.cc', 'fakeinbox.com',
  'mintemail.com', 'mohmal.com', 'emailondeck.com', 'spamgourmet.com', 'moakt.com', 'tempail.com',
  '33mail.com', 'mailnesia.com',
]);

export const normaliseEmail = (value: string) => value.trim().toLowerCase();

export type EmailProblem = 'format' | 'blocked' | null;

export function checkBusinessEmail(value: string): EmailProblem {
  const email = normaliseEmail(value);
  const match = /^[^\s@]+@([^\s@.]+(?:\.[^\s@.]+)+)$/.exec(email);
  if (!match) return 'format';
  const parts = match[1].split('.');
  // also reject subdomains of blocked providers (x.mailinator.com)
  for (let i = 0; i < parts.length - 1; i++) {
    if (BLOCKED_EMAIL_DOMAINS.has(parts.slice(i).join('.'))) return 'blocked';
  }
  return null;
}
