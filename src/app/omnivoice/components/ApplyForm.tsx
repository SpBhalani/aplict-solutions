'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PLANS, PlanId } from '../data/content';
import { BOOKING_URL, DECK_PATH, FORM_ENDPOINT, MIN_FILL_MS } from '../data/config';
import {
  Application, DEPARTMENTS, EMPTY_APPLICATION, FIELD_ORDER, Field, LEVELS,
  normaliseApplication, validateApplication,
} from '../data/application';
import { track } from '../hooks/track';
import CountrySelect from './CountrySelect';
import { scrollToId } from './scrollToId';

interface Result { demo?: boolean; replied?: boolean; deck?: boolean; booking?: boolean }

function successMessage(r: Result) {
  if (r.deck && r.booking) return "You're on the list. Check your inbox for the deck and a link to book your discovery call.";
  if (r.replied) return "You're on the list. Check your inbox; our team will follow up with the next steps.";
  return "You're on the list. Our team will email you the next steps.";
}

export default function ApplyForm({ plan, onPlanChange }: { plan: PlanId | null; onPlanChange: (p: PlanId | null) => void }) {
  const [values, setValues] = useState<Application>(EMPTY_APPLICATION);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<Result>({});
  const [iso, setIso] = useState('IN');
  const [message, setMessage] = useState('');
  const shownAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const errors = validateApplication(values);
  const invalid = Object.keys(errors).length > 0;
  const planName = PLANS.find((p) => p.id === plan)?.name ?? 'Not selected';
  const planInfo = PLANS.find((p) => p.id === plan);

  useEffect(() => { shownAt.current = Date.now(); }, []);
  useEffect(() => { if (status === 'done') success.current?.focus(); }, [status]);

  const show = (name: Field) => Boolean(touched[name] && errors[name]);
  const bind = (name: Exclude<Field, 'consent'>) => ({
    id: `ov-${name}`,
    name,
    value: values[name],
    required: true,
    'aria-invalid': show(name),
    'aria-describedby': show(name) ? `ov-${name}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  });
  const error = (name: Field) => (show(name) ? <span className="ov-error" id={`ov-${name}-error`}>{errors[name]}</span> : null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (invalid) {
      setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
      form.current?.querySelector<HTMLElement>(`#ov-${FIELD_ORDER.find((f) => errors[f])}`)?.focus();
      return;
    }
    if (Date.now() - shownAt.current < MIN_FILL_MS) {
      setMessage('That was quick. Please wait a moment and send it again.');
      setStatus('error');
      return;
    }
    const utm: Record<string, string> = {};
    new URLSearchParams(window.location.search).forEach((value, key) => { if (key.startsWith('utm_')) utm[key] = value; });
    setStatus('sending');
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...normaliseApplication(values),
          plan: planName,
          website: trap.current?.value ?? '',
          utm,
          pageUrl: window.location.href,
          timestamp: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(data.message || 'We could not send your application. Your details are still here, so please try again.');
        setStatus('error');
        return;
      }
      setResult(data);
      setStatus('done');
      // no personal data in analytics
      if (!data.demo) track('generate_lead', { form: 'omnivoice_beta', plan: planName });
    } catch {
      setMessage('We could not send your application. Your details are still here, so please try again.');
      setStatus('error');
    }
  };

  return (
    <section className="ov-section ov-tint" id="apply" tabIndex={-1} aria-labelledby="ov-apply-title">
      <div className="ov-wrap ov-form-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Limited beta slots</p>
          <h2 id="ov-apply-title">Join the Beta</h2>
          <p className="ov-lead">Run OmniVoice on live calls for 15 days or 1,500 minutes, whichever comes first. Signing up takes a minute.</p>
        </div>
        {result.demo && <p className="ov-demo">Demo mode: not submitted</p>}
        {status === 'done' ? (
          <div ref={success} tabIndex={-1} className="ov-card ov-success" role="status">
            <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" className="ov-draw-now" pathLength={1} /><path className="ov-draw-now" pathLength={1} d="M25 41l11 11 20-22" /></svg>
            <p>{successMessage(result)}</p>
            <div className="ov-success-actions">
              <a className="ov-btn ov-btn-primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('omnivoice_book_click', { place: 'form' })}>Book your discovery call</a>
              <a className="ov-btn ov-btn-ghost" href={DECK_PATH} target="_blank" rel="noopener" onClick={() => track('omnivoice_deck_click', { place: 'form' })}>Download the deck</a>
            </div>
          </div>
        ) : (
          <form ref={form} className="ov-card ov-form" noValidate onSubmit={submit}>
            <label htmlFor="ov-fullName">Full Name<input {...bind('fullName')} autoComplete="name" />{error('fullName')}</label>
            <div className="ov-field">
              <label htmlFor="ov-mobile">Mobile Number</label>
              <div className="ov-phone">
                <CountrySelect iso={iso} invalid={show('mobile')} describedBy={show('mobile') ? 'ov-mobile-error' : undefined}
                  onChange={(c) => { setIso(c.iso); setValues((v) => ({ ...v, countryCode: c.dial })); }} />
                <input {...bind('mobile')} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder={values.countryCode === '+91' ? '10 digits' : 'Mobile number'} />
              </div>
              {error('mobile')}
            </div>
            <label htmlFor="ov-email">Business Email<input {...bind('email')} type="email" inputMode="email" autoComplete="email" placeholder="you@yourcompany.com" />{error('email')}</label>
            <label htmlFor="ov-company">Company Name<input {...bind('company')} autoComplete="organization" />{error('company')}</label>
            <label htmlFor="ov-department">Department
              <select {...bind('department')}>
                <option value="">Choose One</option>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
              {error('department')}
            </label>
            <label htmlFor="ov-level">Level
              <select {...bind('level')}>
                <option value="">Choose One</option>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
              {error('level')}
            </label>
            <div className="ov-hp" aria-hidden="true">
              <label>Website<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <div className="ov-consent">
              <input id="ov-consent" type="checkbox" checked={values.consent} required
                aria-invalid={show('consent')}
                aria-describedby={`ov-consent-links${show('consent') ? ' ov-consent-error' : ''}`}
                onChange={(e) => setValues((v) => ({ ...v, consent: e.target.checked }))}
                onBlur={() => setTouched((t) => ({ ...t, consent: true }))} />
              <label htmlFor="ov-consent">I agree to be contacted about the OmniVoice beta and I accept the beta terms and privacy policy.</label>
              {/* TODO: link a dedicated beta terms document once it exists; the site terms are used meanwhile. */}
              <p id="ov-consent-links">Read the <Link href="/terms-of-service" target="_blank">terms</Link> and <Link href="/privacy-policy" target="_blank">privacy policy</Link>.</p>
              {error('consent')}
            </div>
            <div className="ov-field ov-plan-field">
              <label htmlFor="ov-plan">Beta Plan (Optional)</label>
              <div className="ov-plan-row">
                <select id="ov-plan" name="plan" value={plan ?? ''} onChange={(e) => { const id = (e.target.value || null) as PlanId | null; if (id) track('omnivoice_plan_select', { plan: id }); onPlanChange(id); }}>
                  <option value="">Not Sure Yet</option>
                  {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <button type="button" className="ov-btn ov-btn-ghost ov-btn-small" onClick={() => { track('omnivoice_plan_know_more', { plan: plan ?? 'none' }); scrollToId('plans'); }}>Know More</button>
              </div>
              {planInfo && <span className="ov-plan-hint">{planInfo.connects}</span>}
            </div>
            {status === 'error' && <p className="ov-error ov-form-error" role="alert">{message}</p>}
            <button type="submit" className="ov-btn ov-btn-primary" aria-disabled={invalid || status === 'sending'}>
              {status === 'sending' ? 'Sending…' : status === 'error' ? 'Try again' : 'Sign up. Connect. Discuss. Build. Launch'}
            </button>
          </form>
        )}
        <p className="ov-center ov-muted">Open to businesses in India.</p>
      </div>
    </section>
  );
}
