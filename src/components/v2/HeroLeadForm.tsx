'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from '@phosphor-icons/react';
import { trackEvent } from '@/lib/analytics';
import { getStoreUrlValidationError, normalizeStoreUrl, parseIndianMobileInput } from '@/lib/demo-booking';
import { saveLeadDetails } from '@/lib/demo-booking-session';
import { detectStorePlatform } from '@/lib/detect-store-platform';
import { generateMetaEventId, getMetaBrowserIds } from '@/lib/meta-pixel';
import { getEngagementSnapshot } from '@/lib/visitor-engagement';
import { LiveDemoCall } from './LiveDemoCall';
import s from './V2Landing.module.css';

type Lead = { whatsapp: string; name?: string; storeUrl?: string; storePlatform?: string; product?: 'ai-agent'; metaEventId?: string; fbc?: string; fbp?: string };

const STEPS = [
  { title: 'Get a free 1:1 demo', hint: 'Start with your WhatsApp number.', label: 'WhatsApp number', placeholder: '98765 43210' },
  { title: 'What’s your name?', hint: 'So we know who to ask for.', label: 'Your name', placeholder: 'Your name' },
  { title: 'Which store is it?', hint: 'Paste your Shopify store address.', label: 'Shopify store URL', placeholder: 'yourstore.com' },
];

async function postLead(lead: Lead, onLeadId?: (id: string) => void): Promise<boolean> {
  try {
    const response = await fetch('/api/demo-lead/partial', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, engagement: getEngagementSnapshot() }),
      keepalive: true,
    });
    if (response.ok && onLeadId) {
      const data = await response.json().catch(() => null);
      if (typeof data?.leadId === 'string') onLeadId(data.leadId);
    }
    return response.ok;
  } catch {
    return false;
  }
}

async function findPlatform(url: string): Promise<string | undefined> {
  const host = new URL(normalizeStoreUrl(url)).hostname.toLowerCase();
  if (host.endsWith('.myshopify.com')) return 'shopify';
  try {
    const { platform } = await detectStorePlatform(url, AbortSignal.timeout(8000));
    return platform === 'shopify' || platform === 'woocommerce' ? platform : undefined;
  } catch {
    return undefined;
  }
}

/** Phone, then name, then store URL. Each answer is saved to the CRM as soon as it is given. */
export function HeroLeadForm({ product, compact }: { product?: 'ai-agent'; compact?: boolean }) {
  const source = product ? 'v2_agent_hero' : 'v2_hero';
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(['', '', '']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  // Each conversion event is sent once, however often someone goes back and forth.
  const phoneSent = useRef(false);
  const leadSent = useRef(false);
  const moved = useRef(false);
  // A store we couldn't verify: a second press sends it anyway, so the lead isn't lost.
  const unverified = useRef('');
  // The CRM's id for this visitor, so the live call can be filed under the same lead.
  const leadId = useRef<string | undefined>(undefined);
  // Saves run one after another, so the number always reaches the CRM before the name.
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  useEffect(() => { if (moved.current) input.current?.focus({ preventScroll: true }); }, [step]);

  const [phone, name, storeUrl] = values;
  const save = (lead: Lead) => {
    queue.current = queue.current.then(() => postLead(product ? { ...lead, product } : lead, (id) => { leadId.current = id; }));
    return queue.current;
  };
  const go = (next: number) => { moved.current = true; setError(''); setStep(next); };

  const change = (value: string) => {
    if (!started.current) { started.current = true; trackEvent('lead_form_started', { source }); }
    const next = step === 0 ? parseIndianMobileInput(value) : value;
    setValues((old) => old.map((item, i) => (i === step ? next : item)));
    setError(step === 0 && next && !/^[6-9]/.test(next) ? 'Mobile numbers start with 6, 7, 8 or 9.' : '');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;

    if (step === 0) {
      if (!/^[6-9]\d{9}$/.test(phone)) { setError('Enter a valid 10-digit mobile number.'); return; }
      void save({ whatsapp: phone });
      if (!phoneSent.current) { phoneSent.current = true; trackEvent('lead_form_step1_completed', { source }); }
      go(1);
      return;
    }

    const cleanName = name.trim().slice(0, 120);
    if (step === 1) {
      if (cleanName.length < 2) { setError('Enter your name.'); return; }
      saveLeadDetails({ name: cleanName, whatsapp: phone });
      void save({ whatsapp: phone, name: cleanName });
      go(2);
      return;
    }

    const invalid = getStoreUrlValidationError(storeUrl);
    if (invalid) { setError(invalid); return; }
    setBusy(true);
    const url = normalizeStoreUrl(storeUrl);
    const detected = await findPlatform(storeUrl);
    // The AI agent needs Shopify; a WooCommerce store gets the same "are you sure?" as an unknown one.
    const platform = product === 'ai-agent' && detected !== 'shopify' ? undefined : detected;
    if (!platform && unverified.current !== url) {
      unverified.current = url;
      setError('We couldn’t confirm this is a Shopify store. Check the address, or press Submit again to send it anyway.');
      setBusy(false);
      return;
    }
    saveLeadDetails({ name: cleanName, whatsapp: phone, storeUrl });
    // The same id goes to the server, so Meta counts the browser and server events once.
    const metaEventId = generateMetaEventId();
    const saved = await save({ whatsapp: phone, name: cleanName, storeUrl: url, ...(platform ? { storePlatform: platform } : {}), ...(leadSent.current ? {} : { metaEventId, ...getMetaBrowserIds() }) });
    setBusy(false);
    if (!saved) { setError('We couldn’t save your details. Please try again, or call +91 97882 74333.'); return; }
    if (!leadSent.current) { leadSent.current = true; trackEvent('lead_form_submitted', { source, event_id: metaEventId }); }
    go(3);
  };

  if (step === 3) {
    return (
      <div className={s.checkCard} role="status" data-hero-form>
        <span className={s.doneMark}><Check size={24} weight="bold" aria-hidden /></span>
        <h2>Thanks, {name.trim().split(/\s+/)[0]}.</h2>
        <p className={s.doneText}>We’ve got your details and will call you on +91 {phone} about {new URL(normalizeStoreUrl(storeUrl)).hostname}.</p>
        <LiveDemoCall whatsapp={phone} name={name.trim()} storeUrl={normalizeStoreUrl(storeUrl)} leadId={leadId.current} product={product} source={source} />
        <a className={s.doneLink} href={product ? '#channels' : '#calls'}>{product ? 'Or see the agent in action' : 'Or hear a sample call'}</a>
      </div>
    );
  }

  const field = STEPS[step];
  return (
    <form className={s.checkCard} onSubmit={submit} noValidate data-hero-form>
      <div className={s.stepBar} role="img" aria-label={`Step ${step + 1} of 3`}>
        {STEPS.map((item, i) => <i key={item.label} data-on={i <= step || undefined} />)}
      </div>
      <h2>{step === 0 && product === 'ai-agent' ? 'See how AI can help sell your products' : step === 0 && compact && !product ? 'See how we’d help your store deliver more orders.' : field.title}</h2>
      <p>{step === 0 && product === 'ai-agent' ? 'Get a free 1:1 demo for your Shopify store.' : field.hint}</p>
      <div className={s.checkRow}>
        {step === 0 && <span className={s.prefix}>+91</span>}
        <label className={s.srOnly} htmlFor="v2-lead">{field.label}</label>
        <input
          key={step}
          ref={input}
          id="v2-lead"
          type={step === 0 ? 'tel' : 'text'}
          inputMode={step === 0 ? 'numeric' : step === 2 ? 'url' : 'text'}
          autoComplete={step === 0 ? 'tel-national' : step === 1 ? 'name' : 'url'}
          autoCapitalize={step === 2 ? 'none' : undefined}
          placeholder={field.placeholder}
          value={values[step]}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'v2-lead-error' : undefined}
          onChange={(event) => change(event.target.value)}
        />
        <button type="submit" disabled={busy}>{busy ? 'Checking…' : step === 2 ? 'Submit' : 'Next'}</button>
      </div>
      {error && <p id="v2-lead-error" className={s.checkError} role="alert">{error}</p>}
      {compact && step === 0 && <p className={s.consent}>By continuing, you agree to a call or WhatsApp. <Link href="/policies/privacy-and-policy">Privacy</Link></p>}
      {!(compact && step === 0) && <div className={s.formFoot}>
        {step > 0 && <button type="button" onClick={() => go(step - 1)}>← Back</button>}
        <span>{step === 0 ? <>We’ll call or WhatsApp you about your demo. <Link href="/policies/privacy-and-policy">Privacy policy</Link></> : `Step ${step + 1} of 3`}</span>
      </div>}
    </form>
  );
}
