import React from 'react';
import OmniVoiceDemo from './OmniVoiceDemo';

export default function HearItLive() {
  return (
    <section className="ov-section ov-tint" id="call-flow" aria-labelledby="ov-demo-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Hear it live</p>
          <h2 id="ov-demo-title">Hear OmniVoice handle a call</h2>
          <p className="ov-lead">Pick a call and press play. The conversation runs in the circle while every engine step and tool call happens around it, in real time.</p>
        </div>
        <OmniVoiceDemo />
      </div>
    </section>
  );
}
