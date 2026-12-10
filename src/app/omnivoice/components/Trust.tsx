'use client';

import React from 'react';
import Link from 'next/link';
import { Disclosure, FAQS, TERMS } from '../data/content';
import { SHOW_BETA_FEES } from '../data/config';
import { PriceNote } from './ui';

const Item = ({ item }: { item: Disclosure }) => (
  <details className="ov-card ov-details">
    <summary>{item.title}</summary>
    <p>{item.body}</p>
    {item.fee && SHOW_BETA_FEES && <><p>{item.feeBody}</p><PriceNote /></>}
  </details>
);

export default function Trust() {
  return (
    <section className="ov-section" id="faq" aria-labelledby="ov-trust-title">
      <div className="ov-wrap ov-narrow">
        <h2 id="ov-trust-title" className="ov-center">Trust and terms</h2>
        {TERMS.map((t) => <Item key={t.title} item={t} />)}
        <p className="ov-center"><Link href="/privacy-policy">Privacy policy</Link> · <Link href="/terms-of-service">Terms of service</Link></p>
        <h2 className="ov-center ov-faq-title">Questions</h2>
        {FAQS.map((f) => <Item key={f.title} item={f} />)}
      </div>
    </section>
  );
}
