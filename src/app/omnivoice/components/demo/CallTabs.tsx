'use client';

import React from 'react';
import OvIcon from '../../assets/icons';
import { DEMO_CALLS, DemoDirection } from '../../demo/calls';
import SlidingTabs from '../SlidingTabs';

/** Inbound / Outbound switch, then the use cases for that direction. Content slides with the choice. */
export default function CallTabs({ callId, onSelect }: { callId: string; onSelect: (id: string, from: string) => void }) {
  const call = DEMO_CALLS.find((c) => c.id === callId) ?? DEMO_CALLS[0];
  const siblings = DEMO_CALLS.filter((c) => c.direction === call.direction);
  const setDirection = (d: string) => {
    if (d === call.direction) return;
    onSelect(DEMO_CALLS.find((c) => c.direction === (d as DemoDirection))!.id, d === 'outbound' ? 'from-right' : 'from-left');
  };
  const setCase = (id: string) => {
    if (id === callId) return;
    const forward = siblings.findIndex((c) => c.id === id) > siblings.findIndex((c) => c.id === callId);
    onSelect(id, forward ? 'from-left' : 'from-right');
  };
  return (
    <>
      <SlidingTabs tabs className="ov-slide-dir" label="Call direction" controls="ov-demo-stage" value={call.direction} onChange={setDirection}
        items={[{ id: 'inbound', label: 'INBOUND' }, { id: 'outbound', label: 'OUTBOUND' }]} />
      <div key={call.direction} className={`ov-enter ${call.direction === 'outbound' ? 'from-right' : 'from-left'}`}>
        <SlidingTabs tabs className="ov-slide-case" label="Use case" controls="ov-demo-stage" value={callId} onChange={setCase}
          items={siblings.map((c) => ({ id: c.id, label: c.title, icon: <OvIcon name={c.icon} size={18} /> }))} />
      </div>
    </>
  );
}
