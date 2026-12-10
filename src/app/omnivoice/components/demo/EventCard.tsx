import React from 'react';
import OvIcon, { IconName } from '../../assets/icons';
import { DemoEvent, EventType } from '../../demo/sync';

const LOOK: Record<EventType, { icon: IconName; label: string }> = {
  call: { icon: 'phone', label: 'Call' },
  intent: { icon: 'intent', label: 'Intent' },
  kb: { icon: 'knowledge', label: 'Knowledge base' },
  crm: { icon: 'person', label: 'CRM' },
  api: { icon: 'systems', label: 'API' },
  whatsapp: { icon: 'chat', label: 'WhatsApp' },
  analysis: { icon: 'chart', label: 'Analysis' },
};

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function EventCard({ event, latest }: { event: DemoEvent; latest: boolean }) {
  const look = LOOK[event.type];
  return (
    <li className={`ov-ev type-${event.type} ${latest ? 'is-latest' : ''}`}>
      <span className="ov-ev-icon"><OvIcon name={look.icon} size={16} /></span>
      <div>
        <p className="ov-ev-head"><b>{look.label}</b><time>{clock(event.time)}</time></p>
        <p className="ov-ev-title">{event.title}</p>
        {event.rows.length > 0 && (
          <dl>
            {event.rows.map((r, i) => (
              <div key={i}>{r.label && <dt>{r.label}</dt>}<dd>{r.value}</dd></div>
            ))}
          </dl>
        )}
      </div>
    </li>
  );
}
