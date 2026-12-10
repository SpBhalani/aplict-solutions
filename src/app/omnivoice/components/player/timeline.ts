import type { BusinessEvent, Lang, Stage, Turn, UseCase } from '../../data/useCases';

/** Missing text or audio falls back to English silently. */
export const textFor = (turn: Turn, lang: Lang) => turn.text[lang] || turn.text.en;
export const audioFor = (turn: Turn, lang: Lang) => turn.audio[lang] || turn.audio.en;

export interface LogItem {
  start: number; end: number; turn: number; stage: Stage; tag: string; message: string;
  /** shown on the right of the line */
  ms?: number;
  /** position in the call, for the timestamp column */
  at: number;
  event?: BusinessEvent;
}
export interface SayItem { start: number; end: number; turn: number; speaker: Turn['speaker'] }
export interface Timeline { logs: LogItem[]; says: SayItem[]; total: number; stops: number[]; callMs: number }

const LANG_NAME: Record<Lang, string> = { en: 'English', hi: 'Hindi mixed with English', gu: 'Gujarati', mr: 'Marathi' };

/** How long a log line stays highlighted on screen (the real work takes milliseconds). */
const BEAT = 300;
const TOOL_BEAT = 520;

/** Flattens a call into one timeline, so playback is just a single clock. */
export function buildTimeline(useCase: UseCase, lang: Lang, durations: Record<string, number>): Timeline {
  const logs: LogItem[] = [];
  const says: SayItem[] = [];
  const stops: number[] = [];
  let t = 0;
  let call = 200;

  useCase.turns.forEach((turn, index) => {
    const text = textFor(turn, lang);
    const speech = durations[audioFor(turn, lang)] || turn.durationMs || Math.min(6500, Math.max(1800, text.length * 34));
    const log = (stage: Stage, tag: string, message: string, ms?: number, extra: { beat?: number; event?: BusinessEvent } = {}) => {
      const beat = extra.beat ?? BEAT;
      logs.push({ start: t, end: t + beat, turn: index, stage, tag, message, ms, at: call, event: extra.event });
      t += beat;
      call += ms ?? 0;
    };
    const say = () => {
      says.push({ start: t, end: t + speech, turn: index, speaker: turn.speaker });
      t += speech;
      call += speech;
    };

    if (turn.speaker === 'customer') {
      log('listen', 'VAD', 'caller started speaking');
      say();
      log('listen', 'VAD', 'caller paused', 240);
      log('listen', 'LANG', `detected ${LANG_NAME[lang]}`, 38);
      log('transcribe', 'STT', 'transcript ready', 214);
      log('decide', 'DECIDER', 'wait: caller may continue', 60);
      log('decide', 'DECIDER', 'caller finished, respond', 81);
      turn.pipelineSteps.forEach((s) =>
        log(s.stage, s.tag, s.message, s.ms, { beat: s.stage === 'act' || s.stage === 'knowledge' ? TOOL_BEAT : BEAT, event: s.event }));
    } else {
      log('think', 'LLM', 'first words of the reply ready', 126);
      log('speak', 'TTS', 'first audio ready', 82);
      log('speak', 'AUDIO', 'OmniVoice speaking');
      say();
      log('speak', 'AUDIO', 'OmniVoice finished');
      stops.push(t);
    }
    if (turn.speaker === 'customer' && useCase.turns[index + 1]?.speaker !== 'ai') stops.push(t);
  });

  return { logs, says, stops, total: t, callMs: call };
}

export const clockLabel = (ms: number) => `0:${(ms / 1000).toFixed(1).padStart(4, '0')}`;
