/**
 * Demo recordings for the "Hear it live" player.
 * Each call pairs public/omnivoice/recordings/<file>.mp3 with public/omnivoice/logs/<file>.log.
 * The businesses are fictional. System events in the logs (CALL, INTENT, KB, CRM, API, WHATSAPP,
 * ANALYSIS) are simulated and labelled as such on the page.
 *
 * Sync rule: audio time = log time - first "bot speaking" line + offset (seconds, per call).
 * If a recording is re-edited, rename the file: the files are cached for 30 days.
 */
export type DemoDirection = 'inbound' | 'outbound';
export type DemoIcon = 'reception' | 'help' | 'sales' | 'lead' | 'cart' | 'feedback';

export interface DemoCall {
  id: string;
  direction: DemoDirection;
  title: string;
  icon: DemoIcon;
  scenario: string;
  /** base file name shared by the .mp3 and the .log */
  file: string;
}

/** Seconds from the start of each MP3 to the agent's first word. */
export const CALL_OFFSETS: Record<string, number> = {
  call1: 1.45, call2: 0.9, call3: 0.85, call4: 0.8, call5: 1.1, call6: 0.8,
};

export const DEMO_CALLS: DemoCall[] = [
  { id: 'call1', direction: 'inbound', title: '24/7 Receptionist', icon: 'reception', file: 'cb4a8a5f-1_24_7',
    scenario: 'A caller asks a skin and child clinic for a skin-care appointment.' },
  { id: 'call2', direction: 'inbound', title: 'Helpline', icon: 'help', file: '6b3e9d11-2_shopkart',
    scenario: 'A shopper calls an online store because last week\'s order has not arrived.' },
  { id: 'call3', direction: 'inbound', title: 'Sales Enquiry Desk', icon: 'sales', file: '082a09de-3_apex_motors',
    scenario: 'A business owner calls a vehicle dealer looking for a small truck.' },
  { id: 'call4', direction: 'outbound', title: 'Instant Lead Call', icon: 'lead', file: '2cc8e4bc-4_Instant_Lead_Call',
    scenario: 'A training academy calls back someone who just enquired about a weekend course.' },
  { id: 'call5', direction: 'outbound', title: 'Abandoned Cart Recovery', icon: 'cart', file: '230b5bd9-5_Abandoned_Cart_Recovery',
    scenario: 'A shoe store calls a shopper who left running shoes in the cart.' },
  { id: 'call6', direction: 'outbound', title: 'Feedback and Product Check-in', icon: 'feedback', file: 'a8f7aa82-6_feedback',
    scenario: 'A car dealer calls a new SUV owner for feedback after the purchase.' },
];

export const audioUrl = (c: DemoCall) => `/omnivoice/recordings/${c.file}.mp3`;
export const logUrl = (c: DemoCall) => `/omnivoice/logs/${c.file}.log`;
