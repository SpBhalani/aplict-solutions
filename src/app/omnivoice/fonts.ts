import { Noto_Sans_Devanagari, Noto_Sans_Gujarati } from 'next/font/google';

// Self-hosted by next/font. Not preloaded: the browser downloads them only when Hindi, Marathi or Gujarati text is shown.
export const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], display: 'swap', preload: false, variable: '--font-deva' });
export const gujarati = Noto_Sans_Gujarati({ subsets: ['gujarati'], display: 'swap', preload: false, variable: '--font-guj' });
