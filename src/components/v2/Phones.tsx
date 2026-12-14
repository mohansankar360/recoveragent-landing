'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowSquareOut, ShoppingBag, WhatsappLogo, X } from '@phosphor-icons/react';
import s from './V2Landing.module.css';

export type ChatLine = { me?: boolean; text: string; link?: string; products?: Array<[string, string]>;
  /** A WhatsApp template button under the message. */
  button?: string;
  /** The shopper taps the button before this message arrives. */
  afterTap?: boolean;
};

/**
 * Plays a chat like a live one: the shopper's message lands, the agent types, then replies.
 * Every message keeps its place from the start, so the phone never changes size.
 * Loops while on screen; shows everything at once for people who prefer less motion.
 */
function useLiveChat(lines: ChatLine[], live: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(live ? 0 : lines.length);
  const [typing, setTyping] = useState(false);
  const [tap, setTap] = useState<'waiting' | 'pressing' | 'done'>('waiting');
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    if (!live || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [live]);

  useEffect(() => {
    if (!live) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(lines.length); return; }
    if (!onScreen) return;
    let timer: number;
    if (shown >= lines.length) {
      // Leave the finished chat up, then start again.
      timer = window.setTimeout(() => { setShown(0); setTap('waiting'); }, 4500);
    } else if (lines[shown].afterTap && tap !== 'done') {
      // Pause, press the button, let go, then carry on.
      timer = tap === 'waiting'
        ? window.setTimeout(() => setTap('pressing'), 1200)
        : window.setTimeout(() => setTap('done'), 800);
    } else if (!lines[shown].me && !typing) {
      timer = window.setTimeout(() => setTyping(true), 350);
    } else {
      timer = window.setTimeout(() => { setTyping(false); setShown(shown + 1); }, lines[shown].me ? 900 : 1300);
    }
    return () => window.clearTimeout(timer);
  }, [live, onScreen, shown, typing, tap, lines.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ref, shown, typing, tap };
}

export function WhatsAppPhone({ lines, name = 'Your store', live = false }: { lines: ChatLine[]; name?: string; live?: boolean }) {
  const { ref, shown, typing, tap } = useLiveChat(lines, live);
  return (
    <div className={s.phone} ref={ref}>
      <div className={`${s.screen} ${s.chatWa}`}>
        <div className={s.phoneBar}>
          <span className={s.notch} aria-hidden />
          <span className={s.avatar} aria-hidden><WhatsappLogo size={18} weight="fill" /></span>
          <div><strong>{name}</strong><small>Business account</small></div>
        </div>
        <div className={s.chat}>
          {lines.map((line, i) => (
            <p key={line.text} data-me={line.me || undefined} data-pending={(live && i >= shown) || undefined} data-new={(live && i < shown) || undefined}>
              {typing && i === shown && <i className={s.typing} aria-hidden><b /><b /><b /></i>}
              <span>
                {line.text}
                {line.link && <b className={s.chatLink}>{line.link}</b>}
                {line.products && (
                  <span className={s.chatProducts}>
                    {line.products.map(([product, price]) => <span key={product}><ShoppingBag size={20} weight="duotone" aria-hidden /><strong>{product}</strong><small>{price}</small><em>Buy now</em></span>)}
                  </span>
                )}
                {line.button && (
                  <span className={s.waButton} data-pressing={tap === 'pressing' || undefined}>
                    <ArrowSquareOut size={15} weight="bold" aria-hidden />{line.button}
                    {tap === 'pressing' && <i className={s.finger} aria-hidden />}
                  </span>
                )}
              </span>
            </p>
          ))}
        </div>
        <div className={s.composer} aria-hidden><span>Type a message</span><i><ArrowRight size={16} weight="bold" /></i></div>
      </div>
    </div>
  );
}

/** Mirrors the mobile view of our real website widget (wacrm/public/widget.js). */
export function WebsitePhone({ lines, name = 'Your store', live = false }: { lines: ChatLine[]; name?: string; live?: boolean }) {
  const messages: ChatLine[] = [{ text: 'Hi! 👋 How can we help you today?' }, ...lines];
  const { ref, shown, typing } = useLiveChat(messages, live);
  return (
    <div className={s.phone} ref={ref}>
      <div className={`${s.screen} ${s.web}`}>
        <span className={s.notch} aria-hidden />
        <span className={s.webHandle} aria-hidden />
        <div className={s.webHeader}>
          <span className={s.webAvatar} aria-hidden>✦</span>
          <div><strong>{name}</strong><small>Your virtual assistant</small></div>
          <span className={s.webReset} aria-hidden>Reset chat</span>
          <X size={18} weight="bold" aria-hidden />
        </div>
        <div className={s.webLog}>
          {messages.map((line, i) => (
            <p key={line.text} data-me={line.me || undefined} data-pending={(live && i >= shown) || undefined} data-new={(live && i < shown) || undefined}>
              {typing && i === shown && <i className={s.typing} aria-hidden><b /><b /><b /></i>}
              {line.text}
            </p>
          ))}
        </div>
        <p className={s.webLink} aria-hidden>Prefer WhatsApp? Chat with us there</p>
        <div className={s.webComposer} aria-hidden>
          <span>Ask me anything...</span>
          <i><svg viewBox="0 0 24 24"><path d="M3 20.5v-6.2l12-2.3-12-2.3V3.5L22 12z" /></svg></i>
        </div>
      </div>
    </div>
  );
}
