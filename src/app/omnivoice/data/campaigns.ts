/**
 * Proof campaigns. No business names or logos: the brand is not named.
 * Use the rounded figures on the page; exact figures are for case-study PDFs and decks.
 * TODO: confirm the client approves publishing before launch. Do not claim sales or revenue:
 * the campaign produced leads, valuations and test-drive bookings only.
 */
export const CAMPAIGN_TABS = [
  { id: 'revival', label: 'Lead revival' },
  { id: 'reengage', label: 'Customer re-engagement' },
];

export const REENGAGE = {
  label: 'Commercial vehicle brand, past-customer re-engagement campaign',
  intro:
    'A Hindi-speaking voice AI agent called past owners of small commercial vehicles for a dealer network, to find who needs an exchange, a new vehicle or service help.',
  /** value = exact count (bar length), shown = rounded figure for the page */
  funnel: [
    { value: 12650, shown: 12650, suffix: '', prefix: '', label: 'past owners called, in 4 days' },
    { value: 7257, shown: 7250, suffix: '+', prefix: '', label: 'spoke with the AI' },
    { value: 2886, shown: 2800, suffix: '+', prefix: '', label: 'real conversations (stayed past the greeting)' },
    { value: 698, shown: 700, suffix: '', prefix: '~', label: 'sales opportunities found' },
  ],
  tiles: [
    { value: '4 days', label: 'from first call to final report' },
    { value: '160+', label: 'ready-to-buy leads' },
    { value: '140+', label: 'valuations and test drives agreed on the call' },
    { value: '430+', label: 'service complaints captured for follow-up' },
    { value: 'Rs 5', label: 'cost for each customer called' },
    { value: 'Under Rs 100', label: 'cost for each sales opportunity' },
    { value: '16', label: 'calls running at the same time (peak)' },
    { value: '650+', label: 'calls in a single hour' },
  ],
  sources: {
    title: 'Where the sales opportunities came from',
    parts: [
      { weight: 161, label: 'Ready to buy', shown: '160+' },
      { weight: 245, label: 'Interested in 3 to 12 months', shown: '240+' },
      { weight: 92, label: 'Complaint, plus interest in an upgrade', shown: '90+' },
      { weight: 61, label: 'Interest recovered on review', shown: '60+' },
      { weight: 139, label: 'Won back from other brands', shown: '130+' },
    ],
  },
  insights: {
    title: 'What owners told the AI',
    subtitle: 'Fuel they want in their next vehicle (owners who answered)',
    bars: [
      { label: 'Diesel', pct: 53 }, { label: 'CNG', pct: 22 }, { label: 'Electric', pct: 15 },
      { label: 'Petrol', pct: 7 }, { label: 'No preference', pct: 4 },
    ],
    fact: 'Owners who shared it run about 55 km a day, and every customer left the campaign with a clear next action.',
  },
  caveat: 'Results from one campaign; individual results vary. These are leads, valuations and test-drive bookings, not confirmed sales.',
};
