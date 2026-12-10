/** TODO: set to false to hide every beta fee (amounts, refund lines, fee FAQ). No other change needed. */
export const SHOW_BETA_FEES: boolean = true;

/** Set to false to remove the three-question fit check. */
export const SHOW_FIT_CHECK: boolean = true;

/** POST target for the application form. The built-in route emails the team and the applicant (see README). */
export const FORM_ENDPOINT = process.env.NEXT_PUBLIC_OMNIVOICE_FORM_ENDPOINT || '/api/omnivoice/apply';

/** Submissions faster than this after the form appears are treated as suspicious. */
export const MIN_FILL_MS = 3000;

/** Discovery-call booking page, shown on the site and sent in the applicant email. */
export const BOOKING_URL = 'https://calendly.com/contact-aplictsolutions/30min';

/** The beta deck: put the PDF at public/omnivoice/deck/OmniVoice-AI-Beta-Deck.pdf. */
export const DECK_FILE = 'OmniVoice-AI-Beta-Deck.pdf';
export const DECK_PATH = `/omnivoice/deck/${DECK_FILE}`;
