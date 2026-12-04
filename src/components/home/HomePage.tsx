'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle,
  ClockCountdown,
  Copy,
  Lightning,
  PhoneCall,
  Play,
  ShieldCheck,
  Storefront,
  Tag,
  Translate,
  UserSwitch,
  WhatsappLogo,
} from '@phosphor-icons/react';
import {
  CallExperience,
  CaseStudySection,
  FaqSection,
  FinalSection,
  IntegrationStrip,
  LossSection,
  PricingSection,
  ShipOrHoldGame,
  TrialSiteFrame,
  WhatsAppSection,
  useTrial,
} from '@/components/landing/TrialHomepage';
import { CASE_STUDY, COST_PER_RTO } from '@/lib/case-study';
import { formatInr } from '@/lib/calculator';
import { trackEvent } from '@/lib/analytics';
import { FeaturePanels } from './FeaturePanels';
import s from './HomePage.module.css';

const SIGNUP_URL = 'https://dashboard.recoveragent.ai/signup';

/** Fades a block up once it scrolls into view. Content stays visible without motion. */
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Wave({ bars = 18 }: { bars?: number }) {
  return (
    <span className={s.wave} aria-hidden>
      {Array.from({ length: bars }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 6) * 0.12}s`, height: `${30 + ((i * 41) % 60)}%` }} />)}
    </span>
  );
}

/* ───────── Hero ───────── */

function HomeHero() {
  const onTrial = useTrial();
  return (
    <section className={s.hero} id="top">
      <div className={s.heroBlobs} aria-hidden />
      <div className={s.heroInner}>
        <div className={s.heroCopy}>
          <p className={s.heroBadge}><span className={s.dot} />AI voice agent for Indian D2C brands</p>
          <h1>Stop shipping orders <span>that come back.</span></h1>
          <p className={s.heroLead}>
            RecoverAgent calls every COD buyer before you dispatch, recovers abandoned checkouts and saves failed
            deliveries — in Hindi, English and four more Indian languages.
          </p>
          <div className={s.heroActions}>
            <button type="button" className={s.btnPrimary} onClick={() => { trackEvent('cta_clicked', { cta: 'book_demo', source: 'hero' }); onTrial(); }}>
              <CalendarCheck size={18} weight="bold" aria-hidden /> Book a demo
            </button>
            <a className={s.btnSecondary} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { cta: 'sign_up', source: 'hero' })}>
              <span><b>Start free trial</b><small>14 days free · No setup fee</small></span><ArrowRight size={17} weight="bold" aria-hidden />
            </a>
          </div>
          <ul className={s.heroTicks}>
            <li><CheckCircle size={18} weight="fill" aria-hidden />Shopify &amp; WooCommerce</li>
            <li><CheckCircle size={18} weight="fill" aria-hidden />Live in 2–3 days</li>
            <li><CheckCircle size={18} weight="fill" aria-hidden />No annual lock-in</li>
          </ul>
        </div>

        <div className={s.heroVisual}>
          <div className={s.heroPhoto}>
            <Image src="/images/home/hero.webp" alt="A D2C brand founder checking order updates on her phone in her warehouse" fill priority sizes="(max-width: 900px) 92vw, 520px" />
          </div>
          <div className={`${s.float} ${s.floatCall}`} aria-hidden>
            <span className={s.floatIconBlue}><PhoneCall size={18} weight="fill" /></span>
            <div><small>AI calling buyer · Hindi</small><Wave bars={16} /></div>
          </div>
          <div className={`${s.float} ${s.floatVerified}`} aria-hidden>
            <span className={s.floatIconGreen}><CheckCircle size={20} weight="fill" /></span>
            <div><strong>Order #1042 verified</strong><small>Shopify tag added · Ready to ship</small></div>
          </div>
          <div className={`${s.float} ${s.floatWa}`} aria-hidden>
            <span className={s.floatIconWa}><WhatsappLogo size={18} weight="fill" /></span>
            <div><strong>WhatsApp sent</strong><small>Payment link for ₹899</small></div>
          </div>
          <div className={`${s.float} ${s.floatRto}`} aria-hidden>
            <small>Average RTO</small>
            <div className={s.rtoBars}><span><i style={{ height: '100%' }} /><em>32%</em></span><span><i style={{ height: '53%' }} /><em>17%</em></span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Impact numbers ───────── */

function ImpactStats() {
  const tiles = [
    { tone: 'blue', value: '32% → 17%', label: 'Average RTO across 100+ brands on RecoverAgent' },
    { tone: 'green', value: CASE_STUDY.orders.toLocaleString('en-IN'), label: 'COD orders called for one apparel brand in 30 days' },
    { tone: 'amber', value: formatInr(CASE_STUDY.cancelled * COST_PER_RTO), label: 'RTO cost that brand avoided in a single month' },
    { tone: 'violet', value: '6', label: 'Indian languages, including Hinglish' },
  ];
  return (
    <section className={s.stats} aria-label="Results">
      <div className={s.wrap}>
        <div className={s.statGrid}>
          {tiles.map((tile, i) => (
            <Reveal key={tile.label} delay={i * 0.08} className={s.stat}>
              <div data-tone={tile.tone} className={s.statInner}>
                <strong>{tile.value}</strong>
                <p>{tile.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Hear a real call ───────── */

function ListenSection() {
  return (
    <section className={s.listen} id="listen" aria-labelledby="listen-title">
      <div className={`${s.wrap} ${s.listenGrid}`}>
        <Reveal className={s.listenMedia}>
          <div className={s.listenPhoto}>
            <Image src="/images/home/listen.webp" alt="A buyer smiling while taking a call about his order" fill sizes="(max-width: 900px) 92vw, 520px" />
          </div>
          <div className={s.listenQuote}>
            <span><Translate size={18} weight="bold" aria-hidden /></span>
            <p><strong id="listen-title">Your buyer hears a polite call in their own language.</strong> Not a robot reading a script.</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className={s.listenPlayer}>
          <CallExperience />
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── How it works ───────── */

const STEPS = [
  { img: '/images/home/step-order.webp', title: 'A COD order lands', text: 'Shopify or WooCommerce sends the order to RecoverAgent the moment it is placed.' },
  { img: '/images/home/step-call.webp', title: 'The AI calls the buyer', text: 'At the time you set, in the buyer’s language. Retries and a WhatsApp nudge if they miss it.' },
  { img: '/images/home/step-understand.webp', title: 'It understands the answer', text: 'Confirmed, cancelled, wrong address or unreachable. Questions are handled on the call.' },
  { img: '/images/home/step-update.webp', title: 'Your store updates itself', text: 'The order is tagged in Shopify and the buyer gets a WhatsApp confirmation. Your team only sees exceptions.' },
];

function HowItWorks() {
  return (
    <section className={s.how} id="how" aria-labelledby="how-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>How it works</p>
          <h2 id="how-title">From order to outcome, without your team picking up a phone.</h2>
        </Reveal>
        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.1} className={s.step}>
                <span className={s.stepNum}>{i + 1}</span>
                <div className={s.stepArt}><Image src={step.img} alt="" width={180} height={180} /></div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Who it is for ───────── */

const CATEGORIES = [
  { img: '/images/home/fashion.webp', title: 'Fashion & apparel', text: 'Size doubts and impulse COD orders. Confirm intent before the parcel leaves.' },
  { img: '/images/home/beauty.webp', title: 'Beauty & personal care', text: 'Small parcels, lots of fake and duplicate orders. Catch them on the call.' },
  { img: '/images/home/electronics.webp', title: 'Electronics & gadgets', text: 'High order values make every return expensive. Hold the risky ones.' },
  { img: '/images/home/home.webp', title: 'Home & kitchen', text: 'Bulky, fragile parcels cost the most to bring back. Fix the address first.' },
];

function WhoItsFor() {
  const onTrial = useTrial();
  return (
    <section className={s.who} aria-labelledby="who-title">
      <div className={s.wrap}>
        <Reveal className={s.headRow}>
          <div>
            <p className={s.eyebrow}>Who it’s for</p>
            <h2 id="who-title">Built for brands that sell on cash on delivery.</h2>
          </div>
          <p>Shopify and WooCommerce brands doing 500+ orders a month, across every category.</p>
        </Reveal>
        <div className={s.catGrid}>
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat.title} delay={i * 0.08} className={s.cat}>
              <div className={s.catPhoto}><Image src={cat.img} alt="" fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 280px" /></div>
              <div className={s.catBody}><h3>{cat.title}</h3><p>{cat.text}</p></div>
            </Reveal>
          ))}
        </div>
        <div className={s.centerCta}>
          <button type="button" className={s.btnPrimary} onClick={() => { trackEvent('cta_clicked', { cta: 'book_demo', source: 'who' }); onTrial(); }}>
            See it on your store <ArrowRight size={17} weight="bold" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────── Trust ───────── */

const HELLOS = [
  { word: 'Hello', lang: 'English', tone: 'blue' },
  { word: 'नमस्ते', lang: 'Hindi', tone: 'amber' },
  { word: 'வணக்கம்', lang: 'Tamil', tone: 'green' },
  { word: 'నమస్కారం', lang: 'Telugu', tone: 'violet' },
  { word: 'ನಮಸ್ಕಾರ', lang: 'Kannada', tone: 'rose' },
  { word: 'നമസ്കാരം', lang: 'Malayalam', tone: 'cyan' },
];

function TrustSection() {
  return (
    <section className={s.trust} id="safety" aria-labelledby="trust-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>Safe for your brand</p>
          <h2 id="trust-title">Built so your ops team can trust it.</h2>
        </Reveal>
        <div className={s.bento}>
          <Reveal className={`${s.tile} ${s.tileLang}`}>
            <span className={s.tileIcon}><Translate size={22} weight="duotone" aria-hidden /></span>
            <h3>Calls in 6 languages</h3>
            <p>Buyers hear their own language, including mixed Hinglish.</p>
            <ul className={s.hellos}>
              {HELLOS.map((h) => <li key={h.lang} data-tone={h.tone}><span lang={h.lang === 'English' ? 'en' : undefined}>{h.word}</span><small>{h.lang}</small></li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.05} className={s.tile}>
            <span className={s.tileIcon}><ShieldCheck size={22} weight="duotone" aria-hidden /></span>
            <h3>Verified means a clear yes</h3>
            <p>Unclear answers stay unverified for your team to review.</p>
            <div className={s.miniTags}><span data-ok>Verified</span><span>Needs review</span></div>
          </Reveal>
          <Reveal delay={0.1} className={s.tile}>
            <span className={s.tileIcon}><ClockCountdown size={22} weight="duotone" aria-hidden /></span>
            <h3>Quiet hours</h3>
            <p>Orders placed late are called once your quiet window ends.</p>
            <div className={s.miniClock}><b>9 pm</b><i /><b>9 am</b><small>No calls</small></div>
          </Reveal>
          <Reveal delay={0.05} className={s.tile}>
            <span className={s.tileIcon}><PhoneCall size={22} weight="duotone" aria-hidden /></span>
            <h3>Up to 3 retries</h3>
            <p>Missed calls are retried, with a WhatsApp nudge in between.</p>
            <div className={s.miniRetry}><span>1</span><span>2</span><span data-ok>3 ✓</span></div>
          </Reveal>
          <Reveal delay={0.1} className={s.tile}>
            <span className={s.tileIcon}><Copy size={22} weight="duotone" aria-hidden /></span>
            <h3>Duplicate orders caught</h3>
            <p>Repeat COD orders from the same number are flagged.</p>
            <div className={s.miniTags}><span>#2041</span><span data-warn>#2047 · Duplicate</span></div>
          </Reveal>
          <Reveal delay={0.15} className={s.tile}>
            <span className={s.tileIcon}><UserSwitch size={22} weight="duotone" aria-hidden /></span>
            <h3>Human handoff</h3>
            <p>Anything the AI shouldn’t handle goes to your team with full context.</p>
            <div className={s.miniTags}><span data-blue>Escalated to ops</span></div>
          </Reveal>
          <Reveal delay={0.2} className={`${s.tile} ${s.tileWide}`}>
            <span className={s.tileIcon}><Play size={22} weight="duotone" aria-hidden /></span>
            <div>
              <h3>Every call recorded and tagged</h3>
              <p>Listen to any call from the dashboard. Outcomes sync to Shopify as tags.</p>
            </div>
            <div className={s.miniPlayer}><span><Play size={14} weight="fill" aria-hidden /></span><Wave bars={30} /><small>1:01</small></div>
            <div className={s.miniTags}><span data-ok><Tag size={12} weight="fill" aria-hidden /> RA_COD_verified</span><span data-warn><Tag size={12} weight="fill" aria-hidden /> RTO-Hold</span><span data-blue><Storefront size={12} weight="fill" aria-hidden /> Synced</span></div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── Trial strip ───────── */

function TrialStrip() {
  const onTrial = useTrial();
  const steps = [
    { icon: Storefront, day: 'Day 1', title: 'Connect your store' },
    { icon: Lightning, day: 'Day 2–3', title: 'Go live on real orders' },
    { icon: CheckCircle, day: 'Day 14', title: 'Decide with your numbers' },
  ];
  return (
    <section className={s.trialStrip} aria-labelledby="trial-strip-title">
      <div className={`${s.wrap} ${s.trialCard}`}>
        <div>
          <p className={s.eyebrowLight}>14-day free trial</p>
          <h2 id="trial-strip-title">Don’t take our word for it. Take your own numbers.</h2>
        </div>
        <ol>
          {steps.map(({ icon: Icon, day, title }) => <li key={day}><span><Icon size={20} weight="duotone" aria-hidden /></span><small>{day}</small><strong>{title}</strong></li>)}
        </ol>
        <button type="button" className={s.btnLight} onClick={() => { trackEvent('cta_clicked', { cta: 'book_demo', source: 'trial_strip' }); onTrial(); }}>
          Book a demo <ArrowRight size={17} weight="bold" aria-hidden />
        </button>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <TrialSiteFrame isHome>
      <HomeHero />
      <IntegrationStrip />
      <ImpactStats />
      <FeaturePanels />
      <ListenSection />
      <HowItWorks />
      <CaseStudySection />
      <WhoItsFor />
      <ShipOrHoldGame />
      <WhatsAppSection />
      <LossSection />
      <TrustSection />
      <TrialStrip />
      <PricingSection />
      <FaqSection />
      <FinalSection />
    </TrialSiteFrame>
  );
}
