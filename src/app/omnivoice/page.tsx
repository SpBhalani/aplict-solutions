import type { Metadata } from 'next';
import Landing from './components/Landing';
import './omnivoice.css';

const title = 'OmniVoice AI Beta Program';
const description = 'Enterprise voice AI for inbound and outbound calls. Apply for the OmniVoice beta. Open to businesses in India, limited slots.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/omnivoice' },
  openGraph: { title, description, url: '/omnivoice', type: 'website' },
};

export default function OmniVoicePage() {
  return <Landing />;
}
