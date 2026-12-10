// Run: npm run test:omnivoice   (Node 22+, no extra dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCallLog, syncAt, sameSync, VAD_LEAD } from './sync.ts';

const fake = {
  turns: [
    { id: 't1', speaker: 'agent', text: 'Hello', start: 1, end: 4 },
    { id: 't2', speaker: 'caller', text: 'Hi', start: 5, end: 7 },
    { id: 't3', speaker: 'agent', text: 'Booked', start: 8, end: 12 },
  ],
  events: [
    { id: 'e1', type: 'call', time: 0.5, title: 'Connected', rows: [] },
    { id: 'e2', type: 'kb', time: 7.2, title: 'Lookup', rows: [] },
    { id: 'e3', type: 'api', time: 7.5, title: 'Booking', rows: [] },
  ],
  logs: [
    { id: 'l1', time: 1, turn: 1, tag: 'AUDIO', message: 'x', stage: 'speak' },
    { id: 'l2', time: 5.6, turn: 2, tag: 'VAD', message: 'x', stage: 'listen' },
    { id: 'l3', time: 7.1, turn: 2, tag: 'STT', message: 'x', stage: 'transcribe' },
  ],
  end: 12,
};

test('active turn at a given time', () => {
  assert.equal(syncAt(fake, 0).activeTurnId, null);
  assert.equal(syncAt(fake, 1).activeTurnId, 't1');
  assert.equal(syncAt(fake, 3.99).activeTurnId, 't1');
  assert.equal(syncAt(fake, 4).activeTurnId, null, 'end is exclusive');
  assert.equal(syncAt(fake, 6).activeTurnId, 't2');
  assert.equal(syncAt(fake, 9).activeTurnId, 't3');
  assert.equal(syncAt(fake, 6).shownTurns, 2, 'captions never run ahead');
});

test('events visible at a given time', () => {
  assert.deepEqual(syncAt(fake, 0.4).visibleEvents.map((e) => e.id), []);
  assert.deepEqual(syncAt(fake, 0.5).visibleEvents.map((e) => e.id), ['e1']);
  assert.deepEqual(syncAt(fake, 7.3).visibleEvents.map((e) => e.id), ['e1', 'e2']);
  assert.deepEqual(syncAt(fake, 30).visibleEvents.map((e) => e.id), ['e1', 'e2', 'e3']);
});

test('seeking back removes later events and seeking forward restores them', () => {
  const late = syncAt(fake, 10);
  const back = syncAt(fake, 2);
  assert.equal(late.visibleEvents.length, 3);
  assert.deepEqual(back.visibleEvents.map((e) => e.id), ['e1']);
  assert.equal(back.activeTurnId, 't1');
  assert.equal(syncAt(fake, 7.6).visibleEvents.length, 3);
  assert.equal(late.logCount, 3);
  assert.equal(back.logCount, 1, 'engine log lines after the seek point are removed');
  assert.equal(sameSync(syncAt(fake, 2), syncAt(fake, 3)), true, 'no re-render inside one turn');
  assert.equal(sameSync(back, late), false);
});

test('real call 1 log parses onto the audio clock', () => {
  const log = readFileSync(new URL('../../../../public/omnivoice/logs/cb4a8a5f-1_24_7.log', import.meta.url), 'utf8');
  const tl = parseCallLog(log, 1.45);
  assert.equal(tl.turns.length, 11);
  assert.equal(tl.turns[0].speaker, 'agent');
  assert.equal(tl.turns[0].start, 1.45, 'first agent word sits at the offset');
  // caller turn 2: vad open 09:18:22.827, first bot speech 09:18:15.335
  assert.equal(tl.turns[1].start, Math.round((22.827 - 15.335 + 1.45 - VAD_LEAD) * 1000) / 1000);
  assert.ok(Math.abs(tl.turns[tl.turns.length - 1].end - 62.97) < 0.01, 'last turn ends with the 62.95 s recording');
  assert.equal(tl.events.length, 13);
  const kb = tl.events.find((e) => e.type === 'kb');
  assert.equal(kb.title, 'Knowledge base lookup');
  assert.deepEqual(kb.rows[0], { label: 'Query', value: 'skin care treatment · doctor availability' });
  assert.ok(tl.logs.length > 80, 'every engine line becomes a log line');
  assert.ok(['VAD', 'STT', 'DECIDER', 'LLM', 'TTS', 'LATENCY', 'KB', 'API', 'WHATSAPP'].every((tag) => tl.logs.some((l) => l.tag === tag)));
  assert.ok(tl.logs.every((l, i, all) => i === 0 || all[i - 1].time <= l.time), 'logs are in time order');
  assert.ok(!tl.logs.some((l) => /\(turn \d+\)/.test(l.message)), 'turn markers are stripped');
  assert.ok(tl.events.every((e, i, all) => i === 0 || all[i - 1].time <= e.time), 'events are in time order');
});
