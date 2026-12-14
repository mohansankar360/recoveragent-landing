import type { Metadata } from 'next';
import { V2Landing } from '@/components/v2/V2Landing';

// Design preview of the homepage content, kept out of search so it doesn't compete with "/".
export const metadata: Metadata = {
  title: 'RecoverAgent | Stop shipping orders that come back',
  robots: { index: false, follow: false },
};

export default function V2Page() {
  return <V2Landing />;
}
