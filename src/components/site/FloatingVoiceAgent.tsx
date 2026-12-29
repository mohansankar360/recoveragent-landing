'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Microphone, X } from '@phosphor-icons/react';
import { trackEvent } from '@/lib/analytics';
import { generateMetaEventId, getMetaBrowserIds } from '@/lib/meta-pixel';
import { getEngagementSnapshot } from '@/lib/visitor-engagement';
import s from './FloatingVoiceAgent.module.css';

const SOURCE = 'floating_agent';

/** Moves the button above the mobile bottom bar some pages show, so it never covers a button. */
function useLift() {
  const [lift, setLift] = useState(0);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const measure = () => {
      const bar = document.querySelector<HTMLElement>('[class*="sticky"][class*="stickyOn"]');
      setLift(bar && window.innerWidth <= 980 ? bar.offsetHeight + 16 : 0);
      // Pages with a call-from-our-AI bottom bar use that on phones instead of this pill.
      setHidden(window.innerWidth <= 980 && Boolean(document.querySelector('[data-voice-bar]')));
    };
    measure();
    const id = window.setInterval(measure, 600);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(id); window.removeEventListener('resize', measure); };
  }, []);
  return { lift, hidden };
}

/**
 * Floating "Want to know more? Ask our AI" button for every page. Name, mobile number and a Shopify check;
 * the number is saved as a lead straight away and the AI calls it.
 */
export function FloatingVoiceAgent({ pill = true }: { pill?: boolean }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  // A quick self-reported check so nobody spends a call on a product that doesn't fit their store.
  const [shopify, setShopify] = useState<'' | 'yes' | 'no'>('');
  const [saved, setSaved] = useState('');
  const numberSaved = useRef('');
  const leadSent = useRef(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { lift, hidden } = useLift();

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('open-voice-agent', show);
    return () => window.removeEventListener('open-voice-agent', show);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Not on touch screens: the keyboard would open at once and cover the bottom sheet.
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Phone keyboards cover the bottom of the page without making it shorter, which would hide the
  // lower half of the sheet. Keep the sheet inside the part of the screen that is still visible.
  useEffect(() => {
    const view = window.visualViewport;
    if (!open || !view) return;
    const fit = () => {
      const box = panel.current;
      if (!box) return;
      const covered = window.innerHeight - view.height - view.offsetTop;
      // Small differences are the browser's own toolbars, and a zoomed page is not a keyboard.
      const keyboard = window.innerWidth <= 980 && view.scale < 1.05 && covered > 80;
      box.style.bottom = keyboard ? `${covered}px` : '';
      box.style.maxHeight = keyboard ? `${view.height - 8}px` : '';
    };
    const resized = () => {
      fit();
      const field = document.activeElement;
      if (field instanceof HTMLInputElement && panel.current?.contains(field)) field.scrollIntoView({ block: 'nearest' });
    };
    fit();
    view.addEventListener('resize', resized);
    view.addEventListener('scroll', fit);
    return () => { view.removeEventListener('resize', resized); view.removeEventListener('scroll', fit); };
  }, [open]);

  const save = async (lead: { whatsapp: string; name?: string; metaEventId?: string; fbc?: string; fbp?: string }) => {
    const response = await fetch('/api/demo-lead/partial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, storePlatform: 'shopify', engagement: getEngagementSnapshot() }),
      keepalive: true,
    });
    if (!response.ok) throw new Error('save failed');
  };

  // The number is saved once it is complete and the store is on Shopify, so a lead exists even if they never type a name.
  const saveNumber = (number: string, platform: '' | 'yes' | 'no') => {
    if (platform !== 'yes' || !/^[6-9]\d{9}$/.test(number) || numberSaved.current === number) return;
    numberSaved.current = number;
    trackEvent('lead_form_step1_completed', { source: SOURCE });
    void save({ whatsapp: number }).catch(() => { numberSaved.current = ''; });
  };
  const changePhone = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, 10);
    setPhone(next);
    saveNumber(next, shopify);
  };
  const answer = (value: 'yes' | 'no') => { setShopify(value); setError(''); saveNumber(phone, value); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const cleanName = name.trim().slice(0, 120);
    if (shopify !== 'yes') { setError('Tell us if your store is on Shopify.'); return; }
    if (cleanName.length < 2) { setError('Enter your name.'); return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { setError('Enter a valid 10-digit mobile number.'); return; }
    setError(''); setBusy(true);
    try {
      // One id for the browser and server events, so Meta counts this lead once.
      const metaEventId = generateMetaEventId();
      await save({ whatsapp: phone, name: cleanName, metaEventId, ...getMetaBrowserIds() });
      if (!leadSent.current) { leadSent.current = true; trackEvent('lead_form_submitted', { source: SOURCE, event_id: metaEventId }); }
      setSaved(phone);
    } catch {
      setError('We couldn’t save your number. Please try again, or call +91 97882 74333.');
    }
    setBusy(false);
  };

  if (!open) {
    if (hidden || !pill) return null;
    return (
      <button type="button" className={s.fab} style={{ '--lift': `${lift}px` } as React.CSSProperties} onClick={() => { setOpen(true); trackEvent('cta_clicked', { location: 'floating', cta: 'talk_to_ai' }); }}>
        <Microphone size={20} weight="bold" aria-hidden /> Want to know more? Ask our AI
      </button>
    );
  }

  return (
    <div ref={panel} className={s.panel} style={{ '--lift': `${lift}px` } as React.CSSProperties} role="dialog" aria-label="Talk to our AI agent">
      <div className={s.head}>
        <strong>Want to know more? Ask our AI</strong>
        <button type="button" className={s.close} onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button>
      </div>
      {!saved ? (
        <form onSubmit={submit} noValidate>
          <p className={s.lede}>Our voice AI will call you and show how it can help your store. It’s free, with no sign-up. Just your name and mobile number.</p>
          <input ref={input} className={`${s.input} ${s.stack}`} type="text" autoComplete="name" placeholder="Your name" aria-label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <div className={s.phoneField}>
            <span className={s.prefix}>+91</span>
            <input className={`${s.input} ${s.phoneInput}`} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" aria-label="Mobile number" value={phone} onChange={(e) => changePhone(e.target.value)} />
          </div>
          <div className={s.check} role="group" aria-label="Is your store on Shopify?">
            <span>Is your store on Shopify?</span>
            <button type="button" className={s.pick} aria-pressed={shopify === 'yes'} onClick={() => answer('yes')}>Yes</button>
            <button type="button" className={s.pick} aria-pressed={shopify === 'no'} onClick={() => answer('no')}>No</button>
          </div>
          {shopify === 'no' && <p className={s.sorry} role="status">Thanks for being upfront. Our AI is built for Shopify stores today, so a call wouldn’t be useful for you yet. We’ll be glad to talk once we support your platform.</p>}
          {shopify === 'yes' && <button className={`${s.go} ${s.goBlock}`} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>}
          {error && <p className={s.error} role="alert">{error}</p>}
          <p className={s.fine}>By continuing, you agree to a call from our AI or WhatsApp from us. <Link href="/policies/privacy-and-policy">Privacy</Link></p>
        </form>
      ) : (
        <div className={s.done} role="status">
          <span className={s.doneMark}><Check size={22} weight="bold" aria-hidden /></span>
          <strong>Thanks, {name.trim().split(/\s+/)[0]}.</strong>
          <p>Our AI will call you on +91 {saved} shortly. Please keep your phone nearby.</p>
          <button type="button" className={s.change} onClick={() => { setSaved(''); setError(''); }}>Wrong number? Change it</button>
        </div>
      )}
    </div>
  );
}
