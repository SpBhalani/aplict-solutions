import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { BOOKING_URL, DECK_FILE, DECK_PATH } from '@/app/omnivoice/data/config';
import { Application, PLAN_NAMES, normaliseApplication, validateApplication } from '@/app/omnivoice/data/application';
import { PRICE_DISCLAIMER } from '@/app/omnivoice/data/content';

/**
 * OmniVoice beta application: 1) notify the team, 2) auto-reply to the applicant with deck and booking link.
 * The deck file (public/omnivoice/deck, named in data/config.ts) is attached; if it is missing the email links OMNIVOICE_DECK_URL instead.
 * Env: RESEND_API_KEY, RESEND_FROM_EMAIL (verified domain), OMNIVOICE_DECK_URL, OMNIVOICE_BOOKING_URL (overrides the
 * Calendly link), OMNIVOICE_NOTIFY_EMAIL (default contact@aplictsolutions.com).
 */
const TEAM = 'contact@aplictsolutions.com';

// Best effort only: memory is per server instance. The auto-reply makes abuse worth limiting.
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });
const httpsUrl = (v?: string) => (v && /^https:\/\/\S+$/.test(v) ? v : '');

// Email theme: the site's navy and green. Solid colours with bgcolor fallbacks, because many mail apps drop gradients.
const C = { page: '#0C1729', card: '#12233F', line: '#2F5AA0', green: '#65DD93', text: '#E8EEF8', mut: '#9DB0CC' };
const FONT = "'Work Sans',Arial,Helvetica,sans-serif";

const layout = (title: string, body: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"></head>
<body style="margin:0;padding:0;background:${C.page}" bgcolor="${C.page}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td style="padding:0 4px 16px;font-family:${FONT};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${C.mut}">Aplict Solutions &middot; <span style="color:${C.green}">OmniVoice AI</span></td></tr>
<tr><td bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-top:4px solid ${C.green};border-radius:14px;padding:28px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.text}">
<h1 style="margin:0 0 18px;font-family:'Space Grotesk',${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${C.text}">${title}</h1>
${body}
</td></tr></table></td></tr></table></body></html>`;

const p = (html: string, extra = '') => `<p style="margin:0 0 14px;color:${C.text}${extra}">${html}</p>`;
const small = (html: string) => `<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:${C.mut}">${html}</p>`;

const button = (href: string, label: string, primary = true) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px"><tr><td bgcolor="${primary ? C.green : C.card}" style="border-radius:99px;border:1px solid ${primary ? C.green : C.line}">
<a href="${esc(href)}" style="display:inline-block;padding:12px 24px;font-family:${FONT};font-size:15px;font-weight:700;text-decoration:none;color:${primary ? C.page : C.text};border-radius:99px">${label}</a></td></tr></table>`;

async function deckAttachment() {
  try {
    return { filename: DECK_FILE, content: await readFile(path.join(process.cwd(), 'public', DECK_PATH)) };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  // browsers always send Origin on cross-site POSTs; reject any that is not this site (including "null")
  const origin = request.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* malformed or "null" */ }
    if (host !== request.headers.get('host')) return fail('Not allowed.', 403);
  }
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return fail('Invalid request.', 415);

  const raw = await request.text();
  if (raw.length > 5000) return fail('Request too large.', 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return fail('Invalid request.', 400);
  }

  // honeypot: pretend success, send nothing
  if (body.website) return NextResponse.json({ success: true });

  const str = (k: string) => (typeof body[k] === 'string' ? (body[k] as string) : '');
  const input: Application = {
    fullName: str('fullName'), countryCode: str('countryCode'), mobile: str('mobile'), email: str('email'),
    company: str('company'), department: str('department'), level: str('level'), consent: body.consent === true,
  };
  const errors = validateApplication(input);
  if (Object.keys(errors).length) return fail(Object.values(errors)[0] as string, 400);
  const a = normaliseApplication(input);
  const plan = PLAN_NAMES.includes(str('plan')) ? str('plan') : 'Not selected';

  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  if (limited(`ip:${ip}`, 5, 10 * 60_000) || limited(`mail:${a.email}`, 2, 60 * 60_000)) {
    return fail('Too many attempts. Please try again a little later.', 429);
  }

  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV !== 'production') return NextResponse.json({ success: true, demo: true });
    console.error('RESEND_API_KEY is not configured');
    return fail('We cannot take applications right now. Please email contact@aplictsolutions.com.', 503);
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL || 'Aplict Solutions <onboarding@resend.dev>';
  const team = process.env.OMNIVOICE_NOTIFY_EMAIL || TEAM;
  const attachment = await deckAttachment();
  const deckUrl = httpsUrl(process.env.OMNIVOICE_DECK_URL);
  const deck = Boolean(attachment || deckUrl);
  const booking = httpsUrl(process.env.OMNIVOICE_BOOKING_URL) || BOOKING_URL;

  const utm = typeof body.utm === 'object' && body.utm ? Object.entries(body.utm).slice(0, 8).map(([k, v]) => `${k}=${String(v)}`).join(', ') : '';
  const rows: [string, string][] = [
    ['Name', a.fullName], ['Mobile', `${a.countryCode} ${a.mobile}`], ['Business email', a.email], ['Company', a.company],
    ['Department', a.department], ['Level', a.level], ['Beta plan', plan], ['Consent', 'Yes'],
    ['Campaign', utm.slice(0, 300) || 'None'], ['Page', str('pageUrl').slice(0, 300)],
    ['Submitted', `${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`],
  ];
  const missing = [!deck && 'pitch deck', !booking && 'booking link'].filter(Boolean).join(' and ');

  try {
    const notify = await resend.emails.send({
      from, to: team, replyTo: a.email,
      subject: `New OmniVoice beta application: ${a.company}`,
      html: layout('New OmniVoice beta application',
        `<table role="presentation" cellpadding="6" cellspacing="0" border="0" style="font-size:14px;color:${C.text}">${rows.map(([k, v]) => `<tr><td valign="top" style="color:${C.mut};padding-right:16px">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>
         ${missing ? p(`<b>Action needed:</b> the applicant was not sent the ${missing}. Please send it yourself.`, ';margin-top:16px;color:#FF6B6B') : ''}`),
    });
    if (notify.error) throw new Error(notify.error.message);
  } catch (error) {
    console.error('OmniVoice notification failed:', error);
    return fail('We could not send your application. Please try again.', 502);
  }

  let replied = false;
  try {
    const reply = await resend.emails.send({
      from, to: a.email, replyTo: team,
      subject: 'Thank you for your interest in the OmniVoice AI beta',
      html: layout('Thanks for applying to the OmniVoice AI beta', `
        ${p(`Hi ${esc(a.fullName.split(' ')[0])},`)}
        ${p('We have received your application. Our team will review it and get back to you.')}
        ${attachment
          ? p('Our deck is attached to this email.')
          : deckUrl ? `${p('Here is our beta deck:')}${button(deckUrl, 'Download the deck', false)}` : p('We will send you our beta deck shortly.')}
        ${p('Pick a time for a short discovery call with us:')}
        ${button(booking, 'Book a 30-minute call')}
        ${p('Regards,<br>Team Aplict Solutions', ';margin:0')}
        ${small(`${PRICE_DISCLAIMER}<br>If you did not apply, you can ignore this email.`)}`),
      ...(attachment ? { attachments: [attachment] } : {}),
    });
    if (reply.error) throw new Error(reply.error.message);
    replied = true;
  } catch (error) {
    // the application is already with the team, so this is not a failure for the visitor
    console.error('OmniVoice auto-reply failed:', error);
  }

  return NextResponse.json({ success: true, replied, deck: replied && deck, booking: replied });
}
