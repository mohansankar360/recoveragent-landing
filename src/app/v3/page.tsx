import type { Metadata } from 'next';
import { V2Landing } from '@/components/v2/V2Landing';

// Calm version of /v2, kept out of search while it is being compared.
export const metadata: Metadata = {
  title: 'RecoverAgent | Stop shipping orders that come back',
  robots: { index: false, follow: false },
};

export default function V3Page() {
  return <V2Landing calm />;
}
