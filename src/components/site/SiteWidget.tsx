'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FloatingVoiceAgent } from './FloatingVoiceAgent';

// The AI-agent pages sell the website chat widget, so the real widget stays there as the live demo.
const CHAT_WIDGET_PATHS = /^\/(?:v\d+\/)?ai-agent(?:\/|$)/;
// Pages where a floating button would get in the way of what the visitor is doing.
const NO_BUTTON_PATHS = /^\/(?:calendar|ideas|policies)(?:\/|$)/;

/** Chat widget on the AI-agent pages, the floating voice agent everywhere else. */
export function SiteWidget() {
  const path = usePathname() ?? '/';
  const chat = CHAT_WIDGET_PATHS.test(path);
  // A "page not found" screen marks itself, and gets no call-to-action.
  const [missing, setMissing] = useState(false);
  useEffect(() => { setMissing(!!document.querySelector('[data-not-found]')); }, [path]);

  // The chat widget stays mounted once loaded, so hide it again when navigating to another page.
  useEffect(() => {
    const root = document.getElementById('chat-widget-root');
    if (root) root.style.display = chat ? '' : 'none';
  }, [chat, path]);

  // The chat launcher already sits bottom-right here, so the voice agent opens from the hero link instead of a second floating button.
  if (chat) return (
    <>
      <Script src="https://wa.recoveragent.ai/widget.js" data-key="wgt_013f8c17e7444924bbb5ed12efa0ddd5" strategy="afterInteractive" />
      <FloatingVoiceAgent pill={false} />
    </>
  );
  return missing || NO_BUTTON_PATHS.test(path) ? null : <FloatingVoiceAgent />;
}
