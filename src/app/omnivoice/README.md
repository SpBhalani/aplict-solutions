# /omnivoice (OmniVoice AI Beta landing page)

Folder: `components/`, `data/` (copy, scripts, flags, email blocklist), `hooks/`, `assets/` (inline SVG icons), `omnivoice.css`.
The global header and footer are hidden on this route (`components/common/PublicChrome.tsx`).

## Application email flow
`src/app/api/omnivoice/apply/route.ts` (deploys with the website, no separate backend) validates the form,
emails the team, then emails the applicant a thank-you with the deck and booking link.

Server env:
- `RESEND_API_KEY`: unset = demo mode in development, error in production.
- `RESEND_FROM_EMAIL`: must be on a domain verified in Resend, otherwise the applicant email is rejected.
- Deck: the file is `public/omnivoice/deck/OmniVoice-AI-Deck-v2.pptx` (name set in `DECK_FILE` in `data/config.ts`). To update it, add the new file under a new name, point `DECK_FILE` at it and delete the old one, so Git, browsers and CDNs never serve a stale copy. The applicant email attaches it, and the site links it from the form's success state and the final section. If the file is missing, the email links `OMNIVOICE_DECK_URL` (https) instead, or promises to send it and the team mail says so.
- Booking: `BOOKING_URL` in `data/config.ts` (the Calendly 30-minute page). `OMNIVOICE_BOOKING_URL` overrides it in the email.
- `OMNIVOICE_NOTIFY_EMAIL`: optional, default contact@aplictsolutions.com.

Build-time: `NEXT_PUBLIC_OMNIVOICE_FORM_ENDPOINT` optionally overrides the POST target.
Flags in `data/config.ts`: `SHOW_BETA_FEES`, `SHOW_FIT_CHECK`.

Payload: `{ fullName, countryCode, mobile, email, company, department, level, consent, plan, website (honeypot), utm, pageUrl, timestamp }`.

Form notes:
- Level has four fixed options (`LEVELS` in `data/application.ts`). Beta Plan is optional and shares state with the plan section, so picking a plan there fills the dropdown and the other way round; "Know More" scrolls to `#plans`.
- Country codes: `data/countries.ts` lists every calling code (242 entries, India first). It was generated once from public phone-number metadata. Indian numbers must be 10 digits starting 6 to 9; other countries accept 6 to 14 digits.
- Flags are emoji. Browsers that cannot draw them (Windows) load `public/omnivoice/fonts/TwemojiCountryFlags.woff2` on demand. Font: Twemoji country flags, CC-BY 4.0, (c) Twitter and contributors, packaged by `country-flag-emoji-polyfill` (MIT).
- Price note: one shared `PRICE_DISCLAIMER` in `data/content.ts`; it is also used in the applicant email.
The rate limit is per server instance only; add a stronger one if the form is abused.

## Analytics
The site-wide Google Analytics tag covers this page. Extra events: `omnivoice_apply_click`,
`omnivoice_plan_select`, `omnivoice_demo_play`, `omnivoice_demo_complete`, `generate_lead`. No personal data is sent.

## Hear it live (recorded demo calls)
- Files: `public/omnivoice/recordings/<name>.mp3` paired with `public/omnivoice/logs/<name>.log` (same base name).
  Call list, titles, scenarios and sync offsets: `demo/calls.ts`. Do not edit the recordings or logs.
- `demo/sync.ts` parses a log onto the audio clock: audio time = log time - first "bot speaking" line + offset.
  Agent turns run from "bot speaking" to "bot stopped"; caller turns from "vad open" minus 0.6 s
  (`VAD_LEAD`, the detector's lag measured against the recordings) to "vad close".
  Every line also becomes an engine log entry (`describeDetail`: VAD, STT, DECIDER, LLM, TTS, LATENCY, MIC, TURN,
  GUARD, AUDIO, plus the tool lines CALL, INTENT, KB, CRM, API, WHATSAPP, ANALYSIS, which are also shown as cards).
- `demo/useCallSync.ts` returns `{ activeTurnId, shownTurns, visibleEvents, logCount }` from the audio element's currentTime.
- Layout: the call sits in a circle (`CallRing`: one lap = the whole recording, turn arcs, tool ticks, playhead drawn
  straight from currentTime). The full transcript is inside it; the spoken turn lights up and scrolls to the middle.
  `EngineLog` (left) and `EventsPanel` (right, tools and actions) fill in around it as the call reaches each line.
- Components: `components/demo/` (`HearItLive`, `OmniVoiceDemo`, `CallTabs`, `PlayerBar`, `CallRing`, `TranscriptPanel`,
  `EngineLog`, `EventsPanel`, `EventCard`). A single disclaimer says the businesses and details are fictional.
- Loading: the section's code loads with the page's lazy chunks; a call's log (a few KB) is fetched when the
  section comes near or the call is picked; its MP3 only after the user picks a call or presses play. One `<audio>`
  element, released on unmount. `next.config.mjs` serves both folders with a 30-day cache, so rename a file if it changes.
- Tests: `npm run test:omnivoice` (Node's built-in runner, no extra packages).

The scripted player in `components/player/` and `data/useCases.ts` is no longer on the page; it is kept for reference.

## Scripts and audio
`data/useCases.ts` holds the player scripts (sample drafts until Appendix A is added).
Audio: `public/omnivoice/audio/<useCaseId>/<lang>/<turnIndex>.mp3`, then set the path in that turn's `audio`.
Work Sans has no Devanagari or Gujarati glyphs; those languages use the device's system fonts.
