/** All page copy. Only approved facts: do not add statistics, names or certifications here. */
export const PRICE_DISCLAIMER =
  'Prices are in INR, excluding GST. Implementations outside the territory of India shall be priced differently in compliance with the extant rules, regulations and laws of the host jurisdiction.';

export const HERO = {
  badge: 'BETA NOW OPEN - LIMITED SLOTS',
  sub: 'Enterprise voice AI for inbound and outbound calls.',
  chips: ['15 days or 1,500 min of live usage', 'Free agent and call-flow build', 'White-glove setup'],
  apply: 'Join the Beta',
  ghost: 'See the problem',
};

export const CRISIS = {
  kicker: 'Act I · The inbound crisis',
  title: 'Callers do not like to wait.',
  hangup: { value: 52, unit: 's', heading: 'Callers give up', text: 'About half of all callers hang up after waiting around 52 seconds.' },
  turnover: { value: 45, unit: '%', heading: 'Support staff keep leaving', text: '45 out of every 100 support agents leave their job.',
    detail: 'Picture these 20 desks: 9 people leave. You keep hiring and training while callers wait.' },
};

export const LEAD = {
  kicker: 'Act II · Slow follow-up',
  title: 'Call a new lead late, and you may lose it.',
  start: 'lead arrives',
  window: 'after this, odds drop by 400%',
  average: 'average time businesses take to reply',
  crm: '9 out of 10 leads sitting in a CRM are never contacted.',
  // TODO: replace with the exact source line from the OmniVoice deck.
  source: 'Source: figures as presented in the OmniVoice beta deck.',
};

export const TURN = {
  title: 'AI that answers and makes your calls.',
  sub: 'OmniVoice picks up incoming calls instantly, calls new leads within 30 seconds and saves the details to your CRM.',
};

export interface Lane {
  id: 'inbound' | 'outbound';
  name: string;
  count: number;
  unit: string;
  caption: string;
  bullets: string[];
}

export const LANES: Lane[] = [
  {
    id: 'inbound', name: 'Inbound AI', count: 1000, unit: '', caption: 'calls answered at the same time, at most',
    bullets: [
      'Answers from your own product and policy documents',
      'Passes the call to your team, with the conversation so far',
      'Handles Hindi, Marathi and Gujarati, even mixed in one sentence',
    ],
  },
  {
    id: 'outbound', name: 'Outbound AI', count: 30, unit: 'sec', caption: 'or less to call a new lead',
    bullets: [
      'Saves what the customer says to your CRM',
      'Sends WhatsApp links while still on the call',
      'Handles Hindi, Marathi and Gujarati, even mixed in one sentence',
    ],
  },
];

export const MOMENTS = [
  { id: 'rag', title: 'Finds the answer', text: 'The AI looks up your product and policy documents while the caller is talking (this is called live RAG).' },
  { id: 'crm', title: 'Saves to your CRM', text: 'Name, need and next step are filled in for your team. No manual typing.' },
  { id: 'wa', title: 'Sends on WhatsApp', text: 'The link or details reach the customer while they are still on the line.' },
  { id: 'human', title: 'Brings in a person', text: 'When a human is needed, your team takes over and already knows what was said.' },
] as const;

export const PROOF = {
  title: 'Results from a real campaign',
  label: 'Commercial vehicle brand, lead revival campaign',
  caveat: 'Results from one campaign; individual results vary.',
  dials: { value: 2500, suffix: '+', label: 'calls made' },
  warm: { value: 22, suffix: '%', label: 'warm and engaged' },
  stats: [
    { value: '3.2 min', label: 'average length of a conversation' },
    { value: '5 to 7', label: 'customer details collected per call' },
    { value: 'Rs 35 to Rs 55', label: 'cost for each qualified lead' },
  ],
  trust: { value: 98, label: 'human trust when switching between Hindi and Marathi' },
};

export const OFFER = {
  title: 'The beta offer',
  sub: 'The same for all plans. Open to Indian businesses.',
  build: {
    title: 'Free AI agent and call-flow build',
    text: 'Agent and call-flow development is free in the beta.',
  },
  setup: { title: 'We set it up with you', text: 'White-glove setup: our team stays with you from the first call to launch.' },
  slots: 'Limited beta slots',
};

export type PlanId = 'explore' | 'integrate' | 'customise';

export interface Plan {
  id: PlanId;
  name: string;
  fee: string;
  connects: string;
  bullets: string[];
}

const COMMON = '15 days or 1,500 minutes of live usage, whichever comes first';
const BUILD = 'Free AI agent and call-flow development';

export const PLANS: Plan[] = [
  { id: 'explore', name: 'Explore', fee: 'Rs 0', connects: 'Spreadsheets or data files',
    bullets: ['Connects to spreadsheets or data files', BUILD, COMMON] },
  { id: 'integrate', name: 'Integrate', fee: 'Rs 20,000', connects: 'API into your system',
    bullets: ['API integration with your system', BUILD, COMMON] },
  { id: 'customise', name: 'Customise', fee: 'Rs 40,000', connects: 'POC and custom flow',
    bullets: ['Simple POC and further customisation', BUILD, COMMON] },
];

export const PLAN_NOTE = 'All plans get the same beta. The only difference is how deeply we connect to your systems.';
export const REFUND_LINE =
  'The beta fee covers integration only. It is refunded if you continue on a paid plan, and is kept (with data and case-study material, as per the beta terms) if you do not.';
export const NO_FEE_LINE = 'Explore has no beta fee.';

export const STEPS = [
  { title: 'Sign up', you: 'Send the application form with your business email.', we: 'Email you the deck and a discovery-call invite.' },
  { title: 'Discovery call', you: 'Walk us through your calls, data and goals.', we: 'Work out the fit and the integration depth.' },
  { title: 'Offer', you: 'Review the offer and its terms and conditions.', we: 'Send the offer with terms and conditions.' },
  { title: 'Configure', you: 'Share product and policy data and access for the agreed integration.', we: 'Build the AI agent and call flow and connect it.' },
  { title: 'Beta launch', you: 'Run live calls for 15 days or 1,500 minutes, whichever comes first.', we: 'Support the live beta.' },
];
export const FORK = { stay: 'Continue on a paid plan', leave: 'Part ways' };

export interface FitQuestion {
  q: string;
  options: { label: string; plan: PlanId }[];
}

export const FIT_QUESTIONS: FitQuestion[] = [
  { q: 'Where do your customer records live today?', options: [
    { label: 'Spreadsheets or data files', plan: 'explore' },
    { label: 'A CRM or system with an API', plan: 'integrate' },
    { label: 'A custom or unusual setup', plan: 'customise' },
  ] },
  { q: 'What should the agent do with your data?', options: [
    { label: 'Read simple information', plan: 'explore' },
    { label: 'Read and update our system', plan: 'integrate' },
    { label: 'Follow special workflows', plan: 'customise' },
  ] },
  { q: 'What do you want the beta to show?', options: [
    { label: 'That voice AI works for our calls', plan: 'explore' },
    { label: 'That it fits our existing stack', plan: 'integrate' },
    { label: 'A proof of concept of our own idea', plan: 'customise' },
  ] },
];

export interface Disclosure {
  title: string;
  body: string;
  /** needs the SHOW_BETA_FEES flag and the price disclaimer */
  fee?: boolean;
  feeBody?: string;
}

// TODO: have legal confirm every statement below against the final beta terms before launch.
export const TERMS: Disclosure[] = [
  // TODO: confirm how calling consent for end customers is collected and recorded.
  { title: 'Consent', body: 'We contact you about the beta only if you tick the consent box. How consent for calls to your customers is handled is agreed with you in the beta terms before launch.' },
  // TODO: add the actual retention period and storage location once decided.
  { title: 'Data and retention', body: 'What data is used, how long it is kept and how it can be removed are set out in the beta terms you receive with your offer. See also our privacy policy.' },
  // TODO: confirm handover channels and hours.
  { title: 'Human handover', body: 'The agent is designed to escalate to a human, passing along the context of the call. The handover route is agreed during configuration.' },
  { title: 'Beta terms', body: 'The beta runs for 15 days or 1,500 minutes of live usage, whichever comes first, for Indian businesses with limited slots. Terms and conditions come with your offer.',
    fee: true, feeBody: 'The beta fee covers integration only. It is refunded if you continue on a paid plan, and is kept (with data and case-study material, as per the beta terms) if you do not.' },
];

export const FAQS: Disclosure[] = [
  { title: 'Who can apply?', body: 'Businesses in India, using a business email address. Slots are limited.' },
  { title: 'How long does the beta last?', body: '15 days or 1,500 minutes of live usage, whichever comes first. The same applies to all plans.' },
  { title: 'What is free?', body: 'AI agent and call-flow development is free in the beta.', fee: true,
    feeBody: 'Explore is Rs 0, Integrate is Rs 20,000 and Customise is Rs 40,000. The fee covers integration only.' },
  { title: 'Which languages are supported?', body: 'OmniVoice is multilingual, including Hindi, Marathi and Gujarati code-switching.' },
];

export const FINAL = { title: 'Stop the clock. Start the beta.', apply: 'Join the Beta' };
