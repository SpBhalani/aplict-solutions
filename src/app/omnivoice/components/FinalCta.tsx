'use client';

import React from 'react';
import Link from 'next/link';
import { FINAL } from '../data/content';
import { BOOKING_URL, DECK_PATH } from '../data/config';
import { track } from '../hooks/track';
import { scrollToId } from './scrollToId';
import { PriceNote, Reveal } from './ui';
import Wave from './Wave';

export default function FinalCta() {
  return (
    <>
      <section id="final" className="ov-final" aria-labelledby="ov-final-title">
        <Wave className="ov-final-wave" state={() => ({ alive: 0.55 })} />
        <Reveal className="ov-wrap ov-center">
          <h2 id="ov-final-title">{FINAL.title}</h2>
          <button type="button" className="ov-btn ov-btn-primary" onClick={() => { track('omnivoice_apply_click', { place: 'footer' }); scrollToId('apply'); }}>{FINAL.apply}</button>
          <p className="ov-final-links">
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('omnivoice_book_click', { place: 'footer' })}>Book a 30-minute call</a>
            <a href={DECK_PATH} target="_blank" rel="noopener" onClick={() => track('omnivoice_deck_click', { place: 'footer' })}>View the beta deck (PDF)</a>
          </p>
        </Reveal>
      </section>
      <footer className="ov-footer">
        <PriceNote />
        <p>Aplict Solutions, Surat, India</p>
        <p><Link href="/">Home</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/terms-of-service">Terms of service</Link></p>
      </footer>
    </>
  );
}
