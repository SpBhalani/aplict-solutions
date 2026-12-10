'use client';

import React from 'react';

export interface TabItem { id: string; label: string; icon?: React.ReactNode }

/** Equal-width segmented control whose highlight slides to the selected item. */
export default function SlidingTabs({ items, value, onChange, label, tabs = false, controls, className = '' }: {
  items: TabItem[]; value: string; onChange: (id: string) => void; label: string;
  tabs?: boolean; controls?: string; className?: string;
}) {
  const index = Math.max(0, items.findIndex((i) => i.id === value));
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    e.stopPropagation();
    const next = (index + dir + items.length) % items.length;
    onChange(items[next].id);
    e.currentTarget.querySelectorAll('button')[next]?.focus();
  };
  return (
    <div className={`ov-slide ${className}`} role={tabs ? 'tablist' : 'group'} aria-label={label} onKeyDown={onKey}
      style={{ '--n': items.length, '--i': index } as React.CSSProperties}>
      <i className="ov-thumb" aria-hidden="true" />
      {items.map((item, i) => (
        <button key={item.id} type="button" onClick={() => onChange(item.id)} tabIndex={i === index ? 0 : -1}
          role={tabs ? 'tab' : undefined} aria-selected={tabs ? i === index : undefined}
          aria-pressed={tabs ? undefined : i === index} aria-controls={controls}>
          {item.icon}<span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
