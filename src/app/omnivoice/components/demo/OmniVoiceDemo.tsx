'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CALL_OFFSETS, DEMO_CALLS, DemoCall, audioUrl, logUrl } from '../../demo/calls';
import { CallTimeline, DemoTurn, parseCallLog } from '../../demo/sync';
import { useCallSync } from '../../demo/useCallSync';
import { useInView, useReducedMotion } from '../../hooks';
import { track } from '../../hooks/track';
import { scrollToId } from '../scrollToId';
import Wave from '../Wave';
import CallTabs from './CallTabs';
import CallRing from './CallRing';
import EngineLog from './EngineLog';
import EventsPanel from './EventsPanel';
import PlayerBar from './PlayerBar';
import TranscriptPanel from './TranscriptPanel';

const BLUE = [90, 162, 255];
const GREEN = [101, 221, 147];
const UNAVAILABLE = 'This sample is unavailable right now';
const DISCLAIMER = 'Capability demo. The businesses, names and details in these calls are fictional and do not belong to any real business, and the actions shown are illustrative.';

// parsed logs, one per call, fetched the first time that call is shown (a few KB each)
const timelines = new Map<string, Promise<CallTimeline>>();
function loadTimeline(call: DemoCall) {
  let p = timelines.get(call.id);
  if (!p) {
    p = fetch(logUrl(call))
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then((text) => {
        const tl = parseCallLog(text, CALL_OFFSETS[call.id] ?? 0);
        if (!tl.turns.length) throw new Error('empty log');
        return tl;
      });
    p.catch(() => timelines.delete(call.id)); // let a later selection retry
    timelines.set(call.id, p);
  }
  return p;
}

export default function OmniVoiceDemo() {
  const root = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const near = useInView(root, { once: true, margin: '300px' });
  const reduced = useReducedMotion();
  const [callId, setCallId] = useState(DEMO_CALLS[0].id);
  const [slide, setSlide] = useState('from-right');
  const [timeline, setTimeline] = useState<CallTimeline | null>(null);
  const [failed, setFailed] = useState(false);
  const [armed, setArmed] = useState(false); // the user picked a call or pressed play
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const call = DEMO_CALLS.find((c) => c.id === callId) ?? DEMO_CALLS[0];
  const { activeTurnId, shownTurns, visibleEvents, logCount } = useCallSync(audioRef, timeline);
  const voice = useRef({ alive: 0.06, tint: GREEN });

  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    setTimeline(null);
    loadTimeline(call).then((tl) => { if (live) setTimeline(tl); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [near, call]);

  // points the single <audio> at the selected call; nothing downloads before the user acts
  const attach = useCallback((c: DemoCall) => {
    const a = audioRef.current;
    if (!a) return null;
    const url = audioUrl(c);
    if (a.getAttribute('src') !== url) { a.pause(); a.setAttribute('src', url); a.load(); }
    return a;
  }, []);

  // release the decoded audio when the section unmounts
  useEffect(() => () => {
    const a = audioRef.current;
    if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
  }, []);

  const select = (id: string, from: string) => {
    const next = DEMO_CALLS.find((c) => c.id === id);
    if (!next || id === callId) return;
    audioRef.current?.pause();
    setSlide(from);
    setCallId(id);
    setFailed(false);
    setFinished(false);
    setPlaying(false);
    setArmed(true);
    attach(next);
  };

  const play = () => {
    const a = attach(call);
    if (!a) return;
    setArmed(true);
    if (!a.paused) { a.pause(); return; }
    track('omnivoice_demo_play', { call: call.id });
    a.play().catch(() => { if (a.error) setFailed(true); });
  };
  const replay = () => {
    const a = attach(call);
    if (!a) return;
    a.currentTime = 0;
    setFinished(false);
    a.play().catch(() => undefined);
  };
  const seekTo = (turn: DemoTurn) => {
    const a = attach(call);
    if (!a) return;
    a.currentTime = turn.start;
    a.play().catch(() => undefined);
  };
  const join = () => { track('omnivoice_apply_click', { place: 'demo' }); scrollToId('apply'); };

  const active = timeline?.turns.find((t) => t.id === activeTurnId);
  const speaker = playing && active ? active.speaker : null;
  voice.current = { alive: speaker ? 1 : 0.06, tint: speaker === 'caller' ? BLUE : GREEN };
  const shown = finished && timeline ? timeline.turns.length : shownTurns;
  const logs = timeline ? timeline.logs.slice(0, finished ? timeline.logs.length : logCount) : [];
  const status = failed ? 'Unavailable' : speaker ? `${speaker === 'agent' ? 'Agent' : 'Caller'} speaking` : finished ? 'Call ended' : playing ? 'On the line' : 'Ready';
  const empty = failed ? UNAVAILABLE : timeline ? 'Press play to hear the call.' : 'Loading the call…';

  return (
    <div ref={root} className={`ov-player ov-live dir-${call.direction}`}>
      <CallTabs callId={callId} onSelect={select} />
      <p className="ov-live-disclaimer">{DISCLAIMER}</p>
      <div id="ov-demo-stage" role="tabpanel" aria-label={call.title} key={callId} className={`ov-enter ${slide}`}>
        <p className="ov-scenario">{call.scenario}</p>
        <div className="ov-live-body">
          <PlayerBar audioRef={audioRef} resetKey={callId} fallbackDuration={timeline?.end ?? 0} playing={playing}
            ready={!failed} finished={finished} onToggle={play} onReplay={replay} onJoin={join} />
          {failed ? (
            <p className="ov-demo-error" role="status">{UNAVAILABLE}</p>
          ) : (
            <div className={`ov-live-stage ${playing ? 'is-playing' : ''}`}>
              <EngineLog logs={logs} running={playing} reduced={reduced} />
              <div className="ov-orb-wrap">
                <i key={`l${logs.length}`} className="ov-beam to-left" aria-hidden="true" />
                <i key={`r${visibleEvents.length}`} className="ov-beam to-right" aria-hidden="true" />
                <CallRing audioRef={audioRef} timeline={timeline} activeTurnId={activeTurnId} shownTurns={shown}
                  eventCount={visibleEvents.length} speaker={speaker} resetKey={callId}>
                  <p className="ov-orb-status"><span aria-hidden="true" />{status}</p>
                  <Wave className="ov-orb-wave" state={() => voice.current} />
                  <TranscriptPanel turns={timeline?.turns ?? []} shown={shown} activeTurnId={activeTurnId}
                    onSeek={seekTo} reduced={reduced} empty={empty} />
                </CallRing>
              </div>
              <EventsPanel events={visibleEvents} running={playing} reduced={reduced} />
            </div>
          )}
        </div>
      </div>
      <audio ref={audioRef} preload={armed ? 'auto' : 'none'} hidden
        onPlay={() => { setPlaying(true); setFinished(false); }}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setFinished(true); track('omnivoice_demo_complete', { call: call.id }); }}
        onError={() => { if (audioRef.current?.getAttribute('src')) { setFailed(true); setPlaying(false); } }} />
    </div>
  );
}
