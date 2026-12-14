import type { Metadata } from 'next';
import { V2AgentLanding } from '@/components/v2/V2AgentLanding';

// Design preview of /ai-agent, kept out of search so it doesn't compete with the live page.
export const metadata: Metadata = {
  title: 'AI Agent for Shopify Brands | RecoverAgent',
  robots: { index: false, follow: false },
};

export default function V2AgentPage() {
  return <V2AgentLanding />;
}
