'use client';

import React, { useEffect, useRef } from 'react';
import { DemoEvent } from '../../demo/sync';
import EventCard from './EventCard';

/** Right of the circle: tools and integrations called during the call, newest at the bottom. */
export default function EventsPanel({ events, running, reduced }: { events: DemoEvent[]; running: boolean; reduced: boolean }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [events.length, reduced]);
  return (
    <div className={`ov-feed ov-feed-tools ${running ? 'is-running' : ''}`}>
      <div className="ov-feed-head">
        <span className="ov-feed-pulse" aria-hidden="true" />
        <h3>Tools and actions</h3>
        <span className="ov-feed-count">{events.length} calls</span>
      </div>
      <ol ref={list} className="ov-events" aria-label="Tools and actions" tabIndex={0}>
        {events.length === 0 && <li className="ov-feed-empty">CRM, knowledge base, calendar and WhatsApp actions appear here.</li>}
        {events.map((e, i) => <EventCard key={e.id} event={e} latest={i === events.length - 1} />)}
      </ol>
    </div>
  );
}
