import type { Metadata } from "next";
import { AiAgentLanding } from "@/components/ai-agent/AiAgentLanding";

const title = "AI Agent for Shopify Brands on WhatsApp and Website Chat | Recover Agent";
const description = "An AI agent trained on your Shopify store. It recommends products, answers policy and order questions on WhatsApp and your website, and hands the chat to your team when it should. 14 days free.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ai-agent" },
  keywords: ["AI agent for Shopify", "WhatsApp AI agent", "Shopify AI chatbot", "website chat for Shopify", "AI customer support for D2C brands"],
  openGraph: { title, description, url: "/ai-agent", type: "website", images: [] },
  twitter: { card: "summary", title, description, images: [] },
};

export default function AiAgentPage() {
  return <AiAgentLanding />;
}
