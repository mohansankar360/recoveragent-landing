'use client';

import { useContext, useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { Check, CheckCircle, Headset, List, Microphone, Plus, ShieldCheck, Sparkle, Tray, UserSwitch, X, Globe, WhatsappLogo } from '@phosphor-icons/react';
import {
  GIFT_CHAT,
  ORDER_CHAT,
  RECOVERY_CHAT,
  RECOVERY_STEPS,
  WEBSITE_CHAT,
  channels,
  faqs,
  flows,
  guardrails,
  inbox,
  included,
  journey,
  steps,
} from '@/components/ai-agent/AiAgentLanding';
import { ShopifyLogo } from '@/components/ai-agent/ShopifyLogo';
import { trackEvent } from '@/lib/analytics';
import { DEMO_URL } from '@/lib/constants';
import { generateMetaEventId } from '@/lib/meta-pixel';
import { HeroLeadForm } from './HeroLeadForm';
import { Mascot } from './Mascot';
import { WebsitePhone, WhatsAppPhone, type ChatLine } from './Phones';
import { Calm, Footer, Head, SwipeCards, useChatAboveBar } from './V2Landing';
import s from './V2Landing.module.css';

// ?product tells the shared signup page to show AI agent copy.
const SIGNUP_URL = 'https://dashboard.recoveragent.ai/signup?product=ai-agent';
const LOGIN_URL = 'https://wa.recoveragent.ai/';
const STORE = 'The Everyday Store';

const NAV = [
  ['#channels', 'WhatsApp + website'],
  ['#features', 'What it does'],
  ['#flows', 'Flows'],
  ['#pricing', 'Pricing'],
  ['#faq', 'FAQ'],
] as const;

const toPhone = (lines: typeof GIFT_CHAT): ChatLine[] => lines.map((line) => ({ me: line.from === 'buyer', text: line.text, link: line.link, products: line.products }));

function TrialLink({ location, className }: { location: string; className: string }) {
  const calm = useContext(Calm);
  return <a className={className} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { location, product: 'ai_agent', price: 999, cta: 'start_trial' })}>{calm ? 'Start 14-day free trial' : <><span className={s.long}>Try 14-day free trial</span><span className={s.short}>Free trial</span></>}</a>;
}

function DemoLink({ location, className }: { location: string; className: string }) {
  const calm = useContext(Calm);
  return <a className={className} href={DEMO_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_clicked', { location, product: 'ai_agent', cta: 'book_demo' })}>{calm ? 'Book a demo' : 'Book a free demo'}</a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const home = useContext(Calm) ? '/' : '/v2';
  return (
    <header className={s.header}>
      <a href={home} className={s.brand} aria-label="RecoverAgent home">
        <Image src="/recover-agent-logo-transparent.png" width={500} height={250} alt="RecoverAgent" priority />
      </a>
      <nav className={s.desktopNav} aria-label="Primary">
        {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        <a href={LOGIN_URL}>Log in</a>
      </nav>
      <DemoLink location="navigation" className={s.headerCta} />
      <TrialLink location="navigation" className={`${s.headerCta} ${s.headerTrial}`} />
      <button type="button" className={s.menuButton} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
      </button>
      {open && (
        <nav className={s.mobileNav} aria-label="Mobile">
          {NAV.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a href={LOGIN_URL}>Log in</a>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.agentHero}>
        <div>
          <p className={s.badge}><span />AI agent for <ShopifyLogo /> brands</p>
          <h1>Your AI salesperson <em>for WhatsApp and your website.</em></h1>
          <p className={s.heroLead}>It answers shoppers day and night, recommends products and handles “where is my order?” on WhatsApp.</p>
          <div className={s.agentForm}>
            <HeroLeadForm product="ai-agent" />
            <a className={s.liveLink} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { location: 'hero', product: 'ai_agent', price: 999, cta: 'start_trial' })}>Or start a 14-day free trial</a>
          </div>
          <ul className={s.assurances}>
            <li><Check size={15} weight="bold" aria-hidden />Built for <ShopifyLogo /></li>
            <li><Check size={15} weight="bold" aria-hidden />Free 1:1 setup call</li>
            <li><Check size={15} weight="bold" aria-hidden />Chats in your shopper’s own language</li>
          </ul>
          <button type="button" className={s.liveLink} onClick={() => { trackEvent('cta_clicked', { location: 'hero', product: 'ai_agent', cta: 'talk_to_ai' }); window.dispatchEvent(new Event('open-voice-agent')); }}>Want to know more? Ask our AI</button>
        </div>
        <div className={s.agentPhone}>
          <Mascot pose="wave" className={s.agentMascot} priority />
          <WhatsAppPhone lines={toPhone(GIFT_CHAT)} name={STORE} />
        </div>
      </div>
    </section>
  );
}

function CalmHero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.calmHero}>
        <div className={s.calmCopy}>
          <p className={s.badge}><span />AI agent for <ShopifyLogo /> brands</p>
          <h1>Your AI salesperson <em>for WhatsApp and your website.</em></h1>
          <p className={s.heroLead}>It answers shoppers day and night, recommends products and handles “where is my order?” on WhatsApp.</p>
        </div>
        <div className={s.calmForm}>
          <Mascot pose="wave" className={s.formMascot} />
          <HeroLeadForm product="ai-agent" compact />
          <p className={s.heroProof}>Built for Shopify · Replies in your shopper’s own language</p>
          <button type="button" className={s.liveLink} onClick={() => { trackEvent('cta_clicked', { location: 'hero', product: 'ai_agent', cta: 'talk_to_ai' }); window.dispatchEvent(new Event('open-voice-agent')); }}>Want to know more? Ask our AI</button>
        </div>
        <div className={s.product}>
          <WhatsAppPhone lines={toPhone(GIFT_CHAT)} name={STORE} live />
        </div>
      </div>
    </section>
  );
}

function Journey() {
  return (
    <section className={s.section} id="features">
      <div className={s.wrap}>
        <Head pose="point" eyebrow="What it does" title="From their first question" mark="to their next order." />
        <ol className={s.steps}>
          {journey.map((item, i) => (
            <li key={item.title}>
              <span className={s.stepNum}>{i + 1}</span>
              <div>
                <small>“{item.quote}”</small>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Channels() {
  const calm = useContext(Calm);
  return (
    <section className={`${s.section} ${s.marigold}`} id="channels">
      <div className={s.wrap}>
        <Head eyebrow="One agent, two channels" title="Wherever shoppers ask," mark={calm ? <mark className={s.marker}>it answers.</mark> : 'it answers.'} sub="The same agent, trained once on your Shopify store, replies on WhatsApp and in a chat bubble on your site." />
        <SwipeCards label="Jump to a channel" tabs={channels.map((item) => item.tab)} icons={[WhatsappLogo, Globe]} pair>
          {channels.map((item) => (
            <article key={item.id} className={s.job}>
              {item.id === 'whatsapp'
                ? <WhatsAppPhone lines={toPhone(ORDER_CHAT)} name={STORE} live={calm} />
                : <WebsitePhone lines={toPhone(WEBSITE_CHAT)} name={STORE} live={calm} />}
              {!calm && <p className={s.phoneNote}>Example conversation for illustration.</p>}
              <h3>{item.title}</h3>
              <p>{item.lead}</p>
              <ul className={s.points}>
                {item.points.map(([Icon, label]) => <li key={label}><Icon size={18} weight="duotone" aria-hidden />{label}</li>)}
              </ul>
            </article>
          ))}
        </SwipeCards>
      </div>
    </section>
  );
}

function Flows() {
  const calm = useContext(Calm);
  return (
    <section className={s.section} id="flows">
      <div className={s.wrap}>
        <Head eyebrow="Flows included" title="The messages every order needs," mark="ready on day one." sub="Switch them on from your Shopify store. When a shopper writes back, the agent replies." />
        <ul className={s.flows}>
          {flows.map(({ icon: Icon, title, text }) => (
            <li key={title} className={s.tile}>
              <span><Icon size={24} weight="bold" aria-hidden /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <div className={s.split}>
          <div className={s.saved}>
            <small>Abandoned checkout</small>
            <h3 className={s.recoveryTitle}>Left at 11:40 pm. Ordered by 11:44.</h3>
            <ol className={s.timeline}>
              {RECOVERY_STEPS.map(([time, Icon, label]) => (
                <li key={time}><span><Icon size={16} weight="bold" aria-hidden /></span><b>{time}</b>{label}</li>
              ))}
            </ol>
            <p>Without the agent: no reply till morning. Sale lost.</p>
          </div>
          <WhatsAppPhone
            live={calm}
            name={STORE}
            lines={[
              { text: 'Hi Riya, your Linen co-ord set is still in your cart. Complete your order here 👇', button: 'Complete order' },
              // The last message is the order going through, after the shopper taps the button.
              ...toPhone(RECOVERY_CHAT).map((line, i, all) => ({ ...line, afterTap: i === all.length - 1 })),
            ]}
          />
        </div>
      </div>
    </section>
  );
}

function Control() {
  return (
    <section className={`${s.section} ${s.blue}`}>
      <div className={s.wrap}>
        <Head light eyebrow="You stay in control" title="Your team is" mark="one tap away." />
        <div className={s.split}>
          <ul className={s.controlList}>
            <li><Tray size={24} weight="duotone" aria-hidden />One inbox</li>
            <li><Sparkle size={24} weight="duotone" aria-hidden />AI summary on handoff</li>
            <li><UserSwitch size={24} weight="duotone" aria-hidden />Take over anytime</li>
          </ul>
          <div className={s.card}>
            <div className={s.boardTop}><span>Inbox</span><small>WhatsApp + website · Sample</small></div>
            <ul className={s.inbox}>
              {inbox.map((chat) => (
                <li key={chat.name} data-you={chat.tone === 'you' || undefined}>
                  <span>{chat.name[0]}</span>
                  <div><strong>{chat.name}</strong><small>{chat.text}</small></div>
                  <em>{chat.tag}</em>
                  {chat.tone === 'you' && <p><b>AI summary:</b> Wants to change the delivery address on order #1042. Order has shipped.</p>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Guardrails() {
  return (
    <section className={s.section}>
      <div className={`${s.wrap} ${s.narrow}`}>
        <Head pose="checklist" eyebrow="Guardrails" title="Built not to" mark="make things up." sub="Always on. A cross marks what your agent never does." />
        <ul className={s.guard}>
          {guardrails.map((rule) => (
            <li key={rule.text} data-never={rule.never || undefined}>
              <span>{rule.never ? <X size={16} weight="bold" aria-label="Never" /> : <Check size={16} weight="bold" aria-label="Always" />}</span>
              {rule.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Setup() {
  return (
    <section className={s.section} id="how-it-works">
      <div className={s.wrap}>
        <Head pose="idea" eyebrow="Done with you" title="You sign up." mark="We set it up with you." />
        <p className={s.setupCall}><Headset size={28} weight="duotone" aria-hidden /><span><strong>A free 1:1 setup call after signup.</strong> Our team connects your WhatsApp number and trains your agent with you, live.</span></p>
        <ol className={s.steps}>
          {steps.map(({ day, title, text }, i) => (
            <li key={day}>
              <span className={s.stepNum}>{i + 1}</span>
              <div><small>{day}</small><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
        <p className={s.fine}>Meta business verification and template approvals apply. We guide you through both.</p>
      </div>
    </section>
  );
}

function Pricing() {
  const calm = useContext(Calm);
  return (
    <section className={`${s.section} ${s.marigold}`} id="pricing">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <Head pose="star" eyebrow="Pricing" title="Try it free." mark="Then half price." sub="One AI agent for WhatsApp and your Shopify store, with your team one tap away." />
          <p className={s.official}><ShieldCheck size={22} weight="fill" aria-hidden />Powered by the official WhatsApp Business API.</p>
        </div>
        <div className={s.card}>
          <span className={s.badgePill}>Special offer · 50% off</span>
          <p className={s.priceLead}><mark className={calm ? s.marker : s.plain}>14 days free</mark>, then</p>
          <p className={s.price}><del aria-label="Regular price ₹1,999">₹1,999</del> ₹999<small>/month</small></p>
          <TrialLink location="pricing" className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} />
          {calm && <p className={s.underButton}>14 days free, then 50% off · Free 1:1 setup call</p>}
          <ul className={s.included}>{included.map((item, i) => <li key={i}><CheckCircle size={18} weight="fill" aria-hidden /><span>{item}</span></li>)}</ul>
          <p className={s.fine}>₹999/month covers the platform. WhatsApp messaging charges are billed separately; taxes and usage rates are explained before activation.</p>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const calm = useContext(Calm);
  return (
    <section className={s.section} id="faq">
      <div className={`${s.wrap} ${s.narrow}`}>
        {calm ? <Head eyebrow="FAQ" title="Questions founders and" mark="ops teams ask." /> : <Head pose="question" eyebrow="Quick answers" title="Good" mark="questions." />}
        <div className={s.faq}>
          {faqs.map(([question, answer]) => (
            <details key={question} onToggle={(event) => { if (event.currentTarget.open) trackEvent('faq_opened', { product: 'ai_agent', question }); }}>
              <summary>{question}<span><Plus size={16} weight="bold" aria-hidden /></span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Same fields and endpoint as the form on /ai-agent. */
function CallbackForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'sending') return;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name)).trim();
    const metaEventId = generateMetaEventId();
    setState('sending');
    setError('');
    try {
      const response = await fetch('/api/whatsapp-lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: value('name'), whatsapp: value('whatsapp'), email: value('email'), storeUrl: value('storeUrl'), storePlatform: 'shopify', form: 'ai-agent', metaEventId }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Please try again shortly.');
      setState('success');
      trackEvent('lead_form_submitted', { product: 'ai_agent', value: 999, currency: 'INR', event_id: metaEventId });
    } catch (cause) {
      setState('error');
      setError(cause instanceof Error && cause.name !== 'TimeoutError' ? cause.message : 'The request timed out. Please try again.');
    }
  };

  if (state === 'success') {
    return <div className={s.card} role="status"><h3>Thanks, we’ll call you.</h3><p>Our team will call you on the number you shared to answer your questions.</p></div>;
  }
  return (
    <form className={`${s.card} ${s.form}`} onSubmit={submit}>
      <h3>Questions before you sign up?</h3>
      <p>Share your details and our team will call you.</p>
      <label>Your name<input name="name" autoComplete="name" placeholder="Aanya Sharma" maxLength={120} required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@yourbrand.com" maxLength={254} required /></label>
      <label>WhatsApp number (+91)<input name="whatsapp" type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9" placeholder="9876543210" maxLength={10} required /></label>
      <label>Shopify store URL<input name="storeUrl" autoComplete="url" placeholder="yourbrand.com" maxLength={500} required /></label>
      {state === 'error' && <p className={s.checkError} role="alert">{error}</p>}
      <button type="submit" className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request a call'}</button>
      <small>By submitting, you agree to be contacted about onboarding. WhatsApp messaging charges are extra.</small>
    </form>
  );
}

function Final() {
  const calm = useContext(Calm);
  return (
    <section className={`${s.section} ${s.blue}`} id="start">
      <div className={`${s.wrap} ${s.split}`}>
        <div className={s.finalCopy}>
          <Mascot pose={calm ? 'wave' : 'cheer'} className={s.finalMascot} />
          <h2>Put an AI agent on your store, <em>free for 14 days.</em></h2>
          <ul>
            {['WhatsApp and website chat included', 'Free 1:1 call to set up your agent and WhatsApp', 'Test it before any customer sees it', 'Your team can take over any chat', '₹999/month after the trial · 50% off'].map((line) => <li key={line}><CheckCircle size={20} weight="fill" aria-hidden />{line}</li>)}
          </ul>
          <div className={s.finalButtons}>
            <TrialLink location="final" className={`${s.btn} ${s.btnMarigold}`} />
            <DemoLink location="final" className={`${s.btn} ${s.btnWhite}`} />
          </div>
        </div>
        <CallbackForm />
      </div>
    </section>
  );
}

export function V2AgentLanding({ calm = false }: { calm?: boolean }) {
  const [showSticky, setShowSticky] = useState(false);

  useChatAboveBar(showSticky);

  useEffect(() => {
    // Hide the bottom bar while the hero or the final form is on screen.
    const watched = ['top', 'start'].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const visible = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
      setShowSticky(!watched.some((el) => visible.get(el)));
    }, { threshold: 0 });
    watched.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <Calm.Provider value={calm}>
    <div className={`${s.page} ${calm ? s.calm : ''}`}>
      <Header />
      <main>
        {calm ? <CalmHero /> : <Hero />}
        <Journey />
        <Channels />
        <Flows />
        <Control />
        <Guardrails />
        <Setup />
        <Pricing />
        <Faq />
        <Final />
      </main>
      <Footer />
      <div className={`${s.sticky} ${showSticky ? s.stickyOn : ''}`} inert={showSticky ? undefined : true} data-voice-bar>
        {/* Same single button as the home page. The header already has Start free trial. */}
        <button type="button" className={`${s.btn} ${s.btnMarigold} ${s.btnBlock} ${s.voiceCta}`} onClick={() => { trackEvent('cta_clicked', { location: 'mobile_sticky', product: 'ai_agent', cta: 'talk_to_ai' }); window.dispatchEvent(new Event('open-voice-agent')); }}><span className={s.voiceIcon} aria-hidden><Microphone size={18} weight="fill" /></span>Want to know more? Ask our AI</button>
      </div>
    </div>
    </Calm.Provider>
  );
}
