/**
 * Pure log parsing and time sync for the demo player. No imports, so it runs in Node tests as-is.
 *
 * Log line shape: [HH:MM:SS.mmm] <emoji> <LABEL>: text, or [HH:MM:SS.mmm]      · detail.
 * Agent turn: "bot speaking (turn n)" .. "bot stopped", text from the BOT line in between.
 * Caller turn: first "vad open" (minus VAD_LEAD) .. last "vad close" before the USER line, text from the USER line.
 */
export type EventType = 'call' | 'intent' | 'kb' | 'crm' | 'api' | 'whatsapp' | 'analysis';

export interface DemoTurn { id: string; speaker: 'agent' | 'caller'; text: string; start: number; end: number }
export interface DemoEvent { id: string; type: EventType; time: number; title: string; rows: { label: string; value: string }[] }
export type LogStage = 'listen' | 'transcribe' | 'decide' | 'think' | 'act' | 'speak' | 'call';
/** One engine log line, already on the audio clock. */
export interface DemoLog { id: string; time: number; turn: number | null; tag: string; message: string; ms?: number; stage: LogStage }
export interface CallTimeline { turns: DemoTurn[]; events: DemoEvent[]; logs: DemoLog[]; end: number }

export interface SyncState {
  activeTurnId: string | null;
  /** turns that have started by now (captions never run ahead of the voice) */
  shownTurns: number;
  visibleEvents: DemoEvent[];
  /** how many engine log lines have happened by now */
  logCount: number;
}

export const EMPTY_SYNC: SyncState = { activeTurnId: null, shownTurns: 0, visibleEvents: [], logCount: 0 };

const LINE = /^\[(\d{2}):(\d{2}):(\d{2})\.(\d{3})\]\s+(.*)$/;
const TAGGED = /^\S+\s+([A-Z]+)\s*:\s?(.*)$/;
const EVENT_LABELS: Record<string, EventType> = {
  CALL: 'call', INTENT: 'intent', KB: 'kb', CRM: 'crm', API: 'api', WHATSAPP: 'whatsapp', ANALYSIS: 'analysis',
};
const round = (n: number) => Math.round(n * 1000) / 1000;
/** The voice detector opens about 0.6 s after the caller starts talking (measured against the recordings). */
export const VAD_LEAD = 0.6;

function parseEvent(text: string): { title: string; rows: { label: string; value: string }[] } {
  const cut = text.indexOf(' — ');
  if (cut < 0) return { title: text.trim(), rows: [] };
  const rows = text.slice(cut + 3).split(' | ').map((part) => {
    const colon = part.indexOf(': ');
    return colon < 0 ? { label: '', value: part.trim() } : { label: part.slice(0, colon).trim(), value: part.slice(colon + 2).trim() };
  });
  return { title: text.slice(0, cut).trim(), rows };
}

const EVENT_STAGE: Record<EventType, LogStage> = {
  call: 'call', intent: 'decide', kb: 'think', crm: 'act', api: 'act', whatsapp: 'act', analysis: 'call',
};
const short = (text: string, n = 46) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);
const num = (v: string) => Math.round(parseFloat(v));

/** Turns a "· detail" line into a readable engine log line. Unknown lines are kept as they are. */
export function describeDetail(raw: string): Omit<DemoLog, 'id' | 'time' | 'turn'> {
  const body = raw.replace(/^·\s*/, '').replace(/\s*\(turn \d+\)/g, '').trim();
  let m: RegExpExecArray | null;
  if (/^vad open/.test(body)) return { tag: 'VAD', message: 'caller started speaking', stage: 'listen' };
  if ((m = /^vad close ([\d.]+)s/.exec(body))) return { tag: 'VAD', message: `caller paused · ${m[1]}s of speech`, stage: 'listen' };
  if ((m = /^STT ttfb ([\d.]+)ms/.exec(body))) return { tag: 'STT', message: 'first words transcribed', ms: num(m[1]), stage: 'transcribe' };
  if ((m = /^LLM ttfb ([\d.]+)ms/.exec(body))) return { tag: 'LLM', message: 'first token of the reply', ms: num(m[1]), stage: 'think' };
  if ((m = /^TTS ttfb ([\d.]+)ms/.exec(body))) return { tag: 'TTS', message: 'first audio chunk ready', ms: num(m[1]), stage: 'speak' };
  if ((m = /^voice→voice ([\d.]+)ms(?: · waited ([\d.]+)ms \((\w+)\))?/.exec(body))) {
    const waited = m[2] ? ` · held ${num(m[2])}ms (${m[3].replace(/_/g, ' ')})` : '';
    return { tag: 'LATENCY', message: `caller stop → agent voice${waited}`, ms: num(m[1]), stage: 'speak' };
  }
  if ((m = /^decider (\w+)(?: \(forced: ([\w_]+)\))? p_end=([\d.]+) in (\d+)ms \(lang (\w+), pause ([\d.]+)s\) → (.+)$/.exec(body))) {
    const forced = m[2] ? ` (${m[2].replace(/_/g, ' ')})` : '';
    return { tag: 'DECIDER', message: `${m[1]}${forced} · end-of-turn ${m[3]} · ${m[5]} · ${m[7]}`, ms: +m[4], stage: 'decide' };
  }
  if ((m = /^audio in: \d+ frames \/ ([\d.]+)s audio \/ longest gap ([\d.]+)s/.exec(body))) {
    return { tag: 'MIC', message: `${m[1]}s of caller audio buffered · longest gap ${m[2]}s`, stage: 'listen' };
  }
  if ((m = /^turn end ([\d.]+)ms/.exec(body))) return { tag: 'TURN', message: `turn closed after ${(+m[1] / 1000).toFixed(1)}s`, stage: 'decide' };
  if (/^opener /.test(body)) return { tag: 'LLM', message: body, stage: 'think' };
  if (/^reply notes/.test(body)) return { tag: 'LLM', message: body, stage: 'think' };
  if (/^(repeat caught|said once|two questions)/.test(body)) return { tag: 'GUARD', message: short(body, 72), stage: 'think' };
  if (/^(caller|split turn|cut off|dead air)/.test(body)) return { tag: 'TURN', message: short(body, 72), stage: 'decide' };
  return { tag: 'ENGINE', message: short(body, 72), stage: 'decide' };
}

export function parseCallLog(source: string, offset: number): CallTimeline {
  const lines: { at: number; body: string }[] = [];
  for (const raw of source.split(/\r?\n/)) {
    const m = LINE.exec(raw);
    if (m) lines.push({ at: +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000, body: m[5].trim() });
  }
  const first = lines.find((l) => /AUDIO: bot speaking/.test(l.body)) ?? lines[0];
  const t0 = first ? first.at : 0;
  const time = (at: number) => round(Math.max(0, at - t0 + offset));

  const turns: DemoTurn[] = [];
  const events: DemoEvent[] = [];
  const logs: DemoLog[] = [];
  const log = (t: number, turn: number | null, line: Omit<DemoLog, 'id' | 'time' | 'turn'>) =>
    logs.push({ id: `l${logs.length + 1}`, time: t, turn, ...line });
  let agentStart: number | null = null;
  let openAgent: DemoTurn | null = null;
  let vadStart: number | null = null;
  let vadEnd: number | null = null;
  let end = 0;

  for (const { at, body } of lines) {
    const t = time(at);
    end = Math.max(end, t);
    const turnNo = /\(turn (\d+)\)/.exec(body);
    const engineTurn = turnNo ? +turnNo[1] : null;
    if (body.startsWith('·')) {
      log(t, engineTurn, describeDetail(body));
      if (/^· vad open/.test(body)) { if (vadStart === null) vadStart = t; }
      else if (/^· vad close/.test(body)) vadEnd = t;
      continue;
    }
    const tag = TAGGED.exec(body);
    if (!tag) continue;
    const [, label, text] = tag;
    if (label === 'AUDIO') {
      const stopped = /bot stopped after ([\d.]+)s/.exec(text);
      log(t, engineTurn, /bot speaking/.test(text)
        ? { tag: 'AUDIO', message: 'agent voice streaming to the caller', stage: 'speak' }
        : { tag: 'AUDIO', message: stopped ? `agent finished · spoke ${stopped[1]}s` : text, stage: 'speak' });
      if (/bot speaking/.test(text)) agentStart = t;
      else if (/bot stopped/.test(text) && openAgent) { openAgent.end = Math.max(t, openAgent.start + 0.1); openAgent = null; }
    } else if (label === 'BOT') {
      log(t, engineTurn, { tag: 'AGENT', message: `said “${short(text.trim())}”`, stage: 'speak' });
      const prev = turns[turns.length - 1];
      const start = agentStart ?? (prev ? prev.end : t);
      if (openAgent) openAgent.end = start;
      openAgent = { id: `t${turns.length + 1}`, speaker: 'agent', text: text.trim(), start, end: t };
      turns.push(openAgent);
      agentStart = null;
    } else if (label === 'USER') {
      log(t, engineTurn, { tag: 'STT', message: `final “${short(text.trim())}”`, stage: 'transcribe' });
      const prev = turns[turns.length - 1];
      const start = Math.max(prev ? prev.end : 0, vadStart !== null ? round(vadStart - VAD_LEAD) : t - 1.5, 0);
      const stop = vadEnd !== null && vadEnd > start ? vadEnd : t;
      turns.push({ id: `t${turns.length + 1}`, speaker: 'caller', text: text.trim(), start, end: stop });
      vadStart = null;
      vadEnd = null;
    } else if (EVENT_LABELS[label]) {
      const ev: DemoEvent = { id: `e${events.length + 1}`, type: EVENT_LABELS[label], time: t, ...parseEvent(text) };
      events.push(ev);
      log(t, engineTurn, { tag: label, message: short(ev.rows[0] ? `${ev.title} · ${ev.rows[0].value}` : ev.title, 72), stage: EVENT_STAGE[ev.type] });
    }
  }
  events.sort((a, b) => a.time - b.time);
  logs.sort((a, b) => a.time - b.time);
  return { turns, events, logs, end };
}

/** Everything that should be on screen at audio time t (seconds). */
export function syncAt(timeline: CallTimeline | null, t: number): SyncState {
  if (!timeline) return EMPTY_SYNC;
  let active: DemoTurn | null = null;
  let shown = 0;
  for (const turn of timeline.turns) {
    if (turn.start <= t) {
      shown += 1;
      if (t < turn.end && (!active || turn.start >= active.start)) active = turn;
    }
  }
  let count = 0;
  while (count < timeline.events.length && timeline.events[count].time <= t) count += 1;
  let logCount = 0;
  while (logCount < timeline.logs.length && timeline.logs[logCount].time <= t) logCount += 1;
  return { activeTurnId: active ? active.id : null, shownTurns: shown, visibleEvents: timeline.events.slice(0, count), logCount };
}

/** True when two states would render the same. */
export function sameSync(a: SyncState, b: SyncState) {
  return a.activeTurnId === b.activeTurnId && a.shownTurns === b.shownTurns
    && a.visibleEvents.length === b.visibleEvents.length && a.logCount === b.logCount;
}
