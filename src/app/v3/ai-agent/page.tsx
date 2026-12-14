import type { Metadata } from 'next';
import { V2AgentLanding } from '@/components/v2/V2AgentLanding';

// /ai-agent in the /v3 design, kept out of search so it doesn't compete with the live page.
export const metadata: Metadata = {
  title: 'AI Agent for Shopify Brands | RecoverAgent',
  robots: { index: false, follow: false },
};

export default function V3AgentPage() {
  return <V2AgentLanding calm />;
}
