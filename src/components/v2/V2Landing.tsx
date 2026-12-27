'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Microphone,
  CheckCircle,
  ClockCountdown,
  Copy,
  List,
  Pause,
  ChatCircleDots,
  PhoneCall,
  Play,
  Plus,
  Robot,
  ShieldCheck,
  Translate,
  UserSwitch,
  WhatsappLogo,
  X,
  ShoppingCart,
  Truck,
  Globe,
} from '@phosphor-icons/react';
import {
  CATEGORIES,
  CHAT_OUTCOMES,
  CHECKOUT_OUTCOMES,
  COD_OUTCOMES,
  COD_ROWS,
  COMPARE_COLS,
  COMPARE_ROWS,
  HELLOS,
  MORE_CATEGORIES,
  NDR_OUTCOMES,
  ONBOARDING,
  type Outcome,
  CompareSection as LiveCompare,
  Onboarding as LiveOnboarding,
} from '@/components/home/HomePage';
import {
  COST_FIELDS,
  LossSection as LiveCalculator,
  PricingSection as LivePricing,
  TrialContext,
  TrialDialog,
  faqOverrides,
  footerColumns,
  formatTime,
  partnerLogos,
  useCountUp,
  scenarios,
  trialFaqs,
  useCallPlayer,
  type ScenarioKey,
} from '@/components/landing/TrialHomepage';
import trial from '@/components/landing/TrialHomepage.module.css';
import { LeadCaptureForm } from '@/components/landing/LeadCaptureForm';
import { PRICING_TIERS, calculateRecoveryEstimate, formatInr } from '@/lib/calculator';
import { ALL_PLANS_WHATSAPP, PLAN_FEATURE_ROWS, PLAN_FEATURES } from '@/lib/pricing-plans';
import { CASE_STUDY, COST_PER_RTO, RTO_COST } from '@/lib/case-study';
import { CALL_CAPTIONS } from '@/lib/call-captions';
import { faqs } from '@/lib/faq-data';
import { trackEvent } from '@/lib/analytics';
import { HeroLeadForm } from './HeroLeadForm';
import { ShopifyLogo } from '@/components/ai-agent/ShopifyLogo';
import { Mascot, type MascotPose } from './Mascot';
import { WebsitePhone, WhatsAppPhone } from './Phones';
import s from './V2Landing.module.css';

const SIGNUP_URL = 'https://dashboard.recoveragent.ai/signup';
const PHONE_HREF = 'tel:+919788274333';
const [STARTER, GROWTH, SCALE] = PRICING_TIERS;
const BREAK_EVEN = Math.ceil(STARTER.base / COST_PER_RTO);

const NAV = [
  ['#calls', 'Hear a call'],
  ['#jobs', 'What it does'],
  ['#case-study', 'Case study'],
  ['#calc', 'RTO calculator'],
  ['#pricing', 'Pricing'],
  ['#faq', 'FAQ'],
] as const;

type OpenDemo = (source: string) => void;

/** True on /v3, the calm version of this page. Same content, quieter design. */
export const Calm = createContext(false);


export function Head({ eyebrow, title, mark, sub, light, pose }: { eyebrow: string; title: React.ReactNode; mark: React.ReactNode; sub?: string; light?: boolean; pose?: MascotPose }) {
  const head = (
    <div className={`${s.head} ${light ? s.headLight : ''}`}>
      <p className={s.eyebrow}>{eyebrow}</p>
      <h2>{title} <em>{mark}</em></h2>
      {sub && <p className={s.sub}>{sub}</p>}
    </div>
  );
  if (!pose) return head;
  return <div className={s.headPose}>{head}<Mascot pose={pose} className={s.headMascot} /></div>;
}

function OutcomeList({ items }: { items: Outcome[] }) {
  return (
    <ul className={s.outcomes}>
      {items.map(({ icon: Icon, tone, title, text }) => (
        <li key={title} data-tone={tone}>
          <span><Icon size={18} weight="bold" aria-hidden /></span>
          <div><strong>{title}</strong><small>{text}</small></div>
        </li>
      ))}
    </ul>
  );
}

/* ───────── Header ───────── */

function Header({ onDemo }: { onDemo: OpenDemo }) {
  const calm = useContext(Calm);
  const [open, setOpen] = useState(false);
  return (
    <header className={s.header}>
      <a href="#top" className={s.brand} aria-label="RecoverAgent">
        <Image src="/recover-agent-logo-transparent.png" width={500} height={250} alt="RecoverAgent" priority />
      </a>
      <nav className={s.desktopNav} aria-label="Primary">
        {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <button type="button" className={s.headerCta} onClick={() => onDemo('header')}>{calm ? 'Book a demo' : 'Book a free demo'}</button>
      <a className={`${s.headerCta} ${s.headerTrial}`} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { cta: 'sign_up', source: 'v2_header' })}>{calm ? 'Start 14-day free trial' : <><span className={s.long}>Try 14-day free trial</span><span className={s.short}>Free trial</span></>}</a>
      <button type="button" className={s.menuButton} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
      </button>
      {open && (
        <nav className={s.mobileNav} aria-label="Mobile">
          {NAV.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a href={SIGNUP_URL}>Sign up · 14-day free trial</a>
        </nav>
      )}
    </header>
  );
}

/* ───────── Hero with the three-step lead form ───────── */

function Hero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.heroInner}>
        <div className={s.heroCopy}>
          <p className={s.badge}><span />For Indian D2C brands selling on <ShopifyLogo /></p>
          <h1>Get more orders delivered <em>without increasing your ad spend.</em></h1>
          <p className={s.heroLead}>Our AI voice agent confirms COD orders and recovers abandoned checkouts, in 6 languages. Our WhatsApp agent follows up and answers questions, so fewer parcels come back.</p>
        </div>
        <Mascot pose="hello" className={s.heroMascot} priority />

        <HeroLeadForm />

        <div className={s.heroFoot}>
          <p className={s.heroProof}>Average RTO <strong>32% → 17%</strong> across 100+ brands <a href="#case-study">See the data</a></p>
          <p>From {formatInr(STARTER.base)}/month · Pays for itself after {BREAK_EVEN} stopped returns</p>
          <a href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { cta: 'sign_up', source: 'hero' })}>Start a 14-day free trial <ArrowRight size={14} weight="bold" aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}

/* ───────── Integrations ticker ───────── */

function Ticker() {
  const items = ['Shopify', 'WooCommerce', ...partnerLogos.map((logo) => logo.name), '20+ integrations'];
  return (
    <section className={s.ticker} aria-label={`Works with your store, checkout and courier: ${items.join(', ')}`}>
      <div aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy}>
            <li>Works with</li>
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ))}
      </div>
    </section>
  );
}

/* ───────── Hear a call ───────── */

const SCENARIO_KEYS = Object.keys(scenarios) as ScenarioKey[];

function CallCard() {
  const calm = useContext(Calm);
  const [scenario, setScenario] = useState<ScenarioKey>('cod');
  const player = useCallPlayer(scenario);
  const item = scenarios[scenario];
  const playing = player.status === 'live';
  const started = playing || player.status === 'paused';
  const caption = started ? [...CALL_CAPTIONS[scenario]].reverse().find((line) => line.at <= player.progress) : undefined;
  const preview = scenario === 'cod' ? CALL_CAPTIONS.cod[4] : scenario === 'checkout' ? CALL_CAPTIONS.checkout[10] : CALL_CAPTIONS.ndr[5];

  return (
        <div className={s.callCard}>
          {calm && <p className={s.realLabel}><span aria-hidden />Real recording</p>}
          <div className={calm ? s.tabs : s.pills} role="group" aria-label="Choose a call">
            {SCENARIO_KEYS.map((key) => {
              const Icon = scenarios[key].icon;
              return <button key={key} type="button" aria-pressed={key === scenario} onClick={() => { player.hangUp(); setScenario(key); }}>{calm && <Icon size={17} weight="bold" aria-hidden />}{scenarios[key].short}</button>;
            })}
          </div>
          <div className={s.callBody}>
            <p className={s.callMeta}>{item.label} · {item.language}</p>
            <p className={s.callContext}>{item.context}</p>
            <div className={s.player}>
              <button type="button" onClick={() => (playing ? player.pause() : player.play())} aria-label={playing ? 'Pause' : 'Play sample call'}>
                {playing ? <Pause size={24} weight="fill" /> : <Play size={24} weight="fill" />}
              </button>
              <div>
                <div className={s.track}><i style={{ width: `${player.duration ? (player.progress / player.duration) * 100 : 0}%` }} /></div>
                <small>{formatTime(player.progress)} / {player.duration ? formatTime(player.duration) : '—:—'}</small>
              </div>
            </div>
            <div className={s.caption} aria-live="polite">
              {player.status === 'ended'
                ? <><small>The outcome</small><strong>{item.outcome}</strong></>
                : caption
                  ? <><small>{caption.speaker === 'agent' ? 'AI agent' : 'Buyer'}</small><strong>{caption.text}</strong></>
                  : <><small>Buyer {scenario !== 'ndr' && '· translated from Hindi'}</small><strong>“{preview.text}”</strong>{calm && <button type="button" className={s.hearPrompt} onClick={() => player.play()}>Hear how the AI responds →</button>}</>}
            </div>
            {player.error && <p className={s.checkError} role="alert">{player.error}</p>}
            <audio {...player.audioProps} />
          </div>
          <Mascot pose="wave" className={s.callMascot} />
        </div>
  );
}

function Calls() {
  return (
    <section className={s.section} id="calls">
      <div className={`${s.wrap} ${s.callLayout}`}>
        <Head eyebrow="Hear it call" title="Real calls." mark="Real conversations." sub="Choose a moment and hear how the AI responds." />
        <CallCard />
      </div>
    </section>
  );
}

/** Calm hero: one headline, one form, one proof point, with the product beside them. */
function CalmHero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.calmHero}>
        <div className={s.calmCopy}>
          <p className={s.badge}><span />For Indian D2C brands selling on <ShopifyLogo /></p>
          <h1>Get more orders delivered <em>without increasing your ad spend.</em></h1>
          <p className={s.heroLead}>Our <mark className={s.marker}><PhoneCall size={15} weight="fill" aria-hidden className={s.inlineIcon} />AI voice agent</mark> confirms COD orders and recovers abandoned checkouts, in 6 languages. Our <mark className={s.marker}><WhatsappLogo size={15} weight="fill" aria-hidden className={s.inlineIcon} />WhatsApp agent</mark> follows up and answers questions, so fewer parcels come back.</p>
        </div>
        <div className={s.calmForm}>
          <Mascot pose="wave" className={s.formMascot} />
          <HeroLeadForm compact />
          <p className={s.heroProof}>Average RTO <strong><mark className={s.marker}>32% → 17%</mark></strong> across 100+ brands <a href="#case-study">See the data</a></p>
        </div>
        <div className={s.product} id="calls">
          <p className={s.productTitle}><strong>Real calls. Real conversations.</strong> Choose a moment and hear how the AI responds.</p>
          <CallCard />
       </div>
      </div>
    </section>
  );
}

/** Quiet, static replacement for the scrolling strip. */
function LogoRow() {
  const logos = [
    { name: 'Shopify', src: '/shopify-logo.svg', width: 84, height: 24 },
    { name: 'WooCommerce', src: '/woocommerce-logo.png', width: 88, height: 24 },
    ...partnerLogos,
  ];
  return (
    <section className={s.logoRow} aria-label="Works with">
      <p>Works with your store, checkout and courier</p>
      <ul>
        {logos.map((logo) => (
          <li key={logo.name}>{logo.src ? <Image src={logo.src} width={logo.width} height={logo.height ?? 24} alt={logo.name} style={{ height: logo.height ?? 24, width: 'auto' }} /> : logo.name}</li>
        ))}
        <li>20+ integrations</li>
      </ul>
    </section>
  );
}

/* ───────── Cards that swipe on phones, sit side by side on desktop ───────── */

export function SwipeCards({ label, tabs, pair, icons, children }: { label: string; tabs: string[]; pair?: boolean; icons?: React.ElementType[]; children: React.ReactNode }) {
  const calm = useContext(Calm);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const step = () => ((scroller.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + 16;
  return (
    <>
      <div className={`${calm ? s.tabs : s.pills} ${s.jobPills}`} role="group" aria-label={label}>
        {tabs.map((tab, i) => { const Icon = calm ? icons?.[i] : undefined; return <button key={tab} type="button" aria-pressed={active === i} onClick={() => { setActive(i); scroller.current?.scrollTo({ left: i * step(), behavior: 'smooth' }); }}>{Icon && <Icon size={17} weight="bold" aria-hidden />}{tab}</button>; })}
      </div>
      <div className={`${s.jobs} ${pair ? s.jobsPair : ''}`} ref={scroller} onScroll={(event) => setActive(Math.min(tabs.length - 1, Math.round(event.currentTarget.scrollLeft / step())))}>
        {children}
      </div>
    </>
  );
}

/* ───────── What it does: three jobs ───────── */

function jobList() {
  return [
    {
      tab: 'COD', dash: 'Orders · Today', badge: 'Included in every plan', title: 'COD confirmation calls', outcomes: COD_OUTCOMES,
      text: 'Every order gets one of four outcomes. Your team only looks at the exceptions.',
      stats: [['Called', '48'], ['Verified', '36'], ['Held', '7']],
      sample: <ul className={s.sampleRows}>{COD_ROWS.map((row) => <li key={row.id}><span>{row.id} · {row.name}</span><b data-tone={row.tone}>{row.status}</b></li>)}</ul>,
      tag: 'Tags synced to Shopify',
    },
    {
      tab: 'Checkout', dash: 'Abandoned checkouts · Today', badge: `Add-on · ${GROWTH.name} ${formatInr(GROWTH.base)}/mo`, title: 'Abandoned checkout recovery', outcomes: CHECKOUT_OUTCOMES,
      text: 'The AI calls shoppers who left at checkout, clears the doubt that stopped them and sends a payment link on WhatsApp.',
      stats: [['Abandoned', '24'], ['Reached', '17'], ['Recovered', '5']],
      sample: <ul className={s.sampleRows}><li><span>Shopper: Is size M available in black?</span></li><li><span>AI: Yes, it’s in stock. Shall I send the link?</span></li><li><span>Shopper: Haan, bhej do.</span></li><li><b data-tone="ok">Payment link sent · ₹1,299</b></li></ul>,
      tag: 'Cart-Recovered synced to Shopify',
    },
    {
      tab: 'NDR', dash: 'Failed deliveries · Today', badge: `Add-on · ${SCALE.name} ${formatInr(SCALE.base)}/mo`, title: 'Failed delivery (NDR) follow-up', outcomes: NDR_OUTCOMES,
      text: 'When a courier marks an order undelivered, the AI calls the buyer within minutes and saves the delivery before it turns into a return.',
      stats: [['NDRs', '12'], ['Reached', '9'], ['Rebooked', '7']],
      sample: <ul className={s.sampleRows}><li><span>10:12 · Courier: buyer not available · #1051</span></li><li><span>10:15 · AI calls buyer · Hindi</span></li><li><span>10:16 · Landmark added: near Ram Mandir gate</span></li><li><b data-tone="ok">10:17 · Re-attempt booked for tomorrow</b></li></ul>,
      tag: 'NDR-Reattempt synced to Shopify',
    },
  ];
}

function Jobs() {
  const jobs = jobList();
  return (
    <section className={s.section} id="jobs">
      <div className={s.wrap}>
        <Head eyebrow="What it does" title="Pick a job." mark="We’ll call it." sub="Every COD order confirmed before it ships. Then add checkout recovery and failed delivery follow-up, on the same AI agent." />
        <SwipeCards label="Jump to a workflow" tabs={jobs.map((job) => job.tab)}>
          {jobs.map((job) => (
            <article key={job.tab} className={s.job}>
              <div className={s.sample}>
                <dl>{job.stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                {job.sample}
                <p>{job.tag} · Sample data</p>
              </div>
              <span className={s.badgePill}>{job.badge}</span>
              <h3>{job.title}</h3>
              <p>{job.text}</p>
              <OutcomeList items={job.outcomes} />
            </article>
          ))}
        </SwipeCards>
      </div>
    </section>
  );
}

/** /v3 follows the live home page: the job is named first, then its sample dashboard. Phones show one job at a time. */
function CalmJobs() {
  const [active, setActive] = useState(0);
  const jobs = jobList();
  return (
    <section className={s.section} id="jobs">
      <div className={s.wrap}>
        <Head eyebrow="What it does" title="Confirm orders. Recover checkouts." mark="Save deliveries." sub="COD confirmation is in every plan. Add the other two on the same AI agent." />
        <div className={s.segment} role="group" aria-label="Choose a workflow">
          {jobs.map((job, i) => {
            const Icon = [PhoneCall, ShoppingCart, Truck][i];
            return <button key={job.tab} type="button" aria-pressed={active === i} onClick={() => setActive(i)}><Icon size={17} weight="bold" aria-hidden />{job.tab}</button>;
          })}
        </div>
        {jobs.map((job, i) => (
          <article key={job.tab} className={s.panel} data-inactive={active !== i || undefined}>
            <div>
              <span className={s.badgePill}>{job.badge}</span>
              <h3>{job.title}</h3>
              <p>{job.text}</p>
              <ul className={s.outcomeChips}>
                {job.outcomes.map(({ icon: Icon, tone, title }) => <li key={title} data-tone={tone}><Icon size={17} weight="bold" aria-hidden />{title}</li>)}
              </ul>
            </div>
            <div className={s.sample}>
              <div className={s.dashTop}><strong>{job.dash}</strong><span><PhoneCall size={13} weight="fill" aria-hidden />Calling</span></div>
              <dl>{job.stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              {job.sample}
              <p>{job.tag} · Sample data</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ───────── Chat agent ───────── */

const CHATS = [
  {
    label: 'WhatsApp',
    title: 'WhatsApp agent',
    text: 'Replies in seconds, day and night, while the shopper still wants to buy. It can also look up the buyer’s own orders.',
    outcomes: CHAT_OUTCOMES,
    lines: [
      ['me', 'Need an anniversary gift for my wife, under ₹1000'],
      ['ai', 'Lovely! Something personalised with your photos, or a keepsake she can wear?'],
      ['me', 'Personalised please'],
      ['ai', 'Here are two she’ll love: Photo standee ₹690 and Engraved frame ₹990.'],
      ['me', 'COD available?'],
      ['ai', 'Yes, COD is available on all orders.'],
    ],
  },
  {
    label: 'Website chat',
    title: 'Website chat agent',
    text: 'Answers shoppers on your store while they are still deciding: stock, policies and the next step to buy.',
    outcomes: CHAT_OUTCOMES.filter((item) => !item.title.includes('where is my order')),
    lines: [
      ['me', 'Is this kurta available in M?'],
      ['ai', 'Yes, M is in stock in both black and blue.'],
      ['me', 'What’s your return policy?'],
      ['ai', 'You can return unused items within 7 days of delivery. Size M is already selected, so just tap Add to cart.'],
    ],
  },
];

function ChatAgent() {
  const calm = useContext(Calm);
  return (
    <section className={`${s.section} ${s.marigold}`} id="ai-chat">
      <div className={s.wrap}>
        {calm
          ? <Head eyebrow="Also on chat" title={<>Not just calls. <mark className={s.marker}>It{'\u00a0'}sells</mark></>} mark="on WhatsApp and your website." sub="The same AI agent, trained on your Shopify store. It replies day and night, recommends products and hands the chat to your team when needed." />
          : <Head eyebrow="Also on chat" title="It answers on WhatsApp" mark="and your website." sub="The same AI agent, trained on your Shopify store. It hands the chat to your team when a person should step in." />}
        <SwipeCards label="Jump to a chat channel" tabs={CHATS.map((chat) => chat.label)} icons={[WhatsappLogo, Globe]} pair>
          {CHATS.map((chat) => (
            <article key={chat.label} className={s.job}>
              {chat.label === 'WhatsApp'
                ? <WhatsAppPhone lines={chat.lines.map(([who, text]) => ({ me: who === 'me', text }))} />
                : <WebsitePhone lines={chat.lines.map(([who, text]) => ({ me: who === 'me', text }))} />}
              {!calm && <p className={s.phoneNote}>Your team can take over any chat · Sample chat</p>}
              {!calm && <span className={s.badgePill}>{chat.label}</span>}
              <h3>{chat.title}</h3>
              <p>{chat.text}</p>
              <OutcomeList items={chat.outcomes} />
            </article>
          ))}
        </SwipeCards>
      </div>
    </section>
  );
}

/* ───────── Onboarding ───────── */

function Onboarding() {
  return (
    <section className={s.section} id="how">
      <div className={s.wrap}>
        <Head pose="checklist" eyebrow="Onboarding" title="Real results" mark="in 14 days." />
        <ol className={s.steps}>
          {ONBOARDING.map((step, i) => (
            <li key={step.day}>
              <span className={s.stepNum}>{i + 1}</span>
              <div>
                <small>{step.day}</small>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
              <Image src={step.img} alt="" width={92} height={92} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Case study ───────── */

function CaseStudy({ onDemo }: { onDemo: OpenDemo }) {
  const study = CASE_STUDY;
  const calm = useContext(Calm);
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!calm || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } }, { threshold: 0.15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [calm]);
  const saved = useCountUp(study.cancelled * COST_PER_RTO, calm && seen);
  const orders = useCountUp(study.orders, calm && seen);
  const rows = [
    ['Verified and shipped', study.verified, 'Buyer clearly confirmed on the call'],
    ['Stopped before shipping', study.cancelled, 'Buyer cancelled or did not want the order'],
    ['Duplicate orders caught', study.duplicates, 'Repeat COD orders from the same number'],
    ['Escalated to your team', study.escalated, 'Needed a human decision, sent with full context'],
  ] as const;
  return (
    <section className={`${s.section} ${s.blue}`} id="case-study" ref={ref}>
      <div className={s.wrap}>
        <Head light pose="growth" eyebrow="Case study · live data" title="A men’s apparel brand," mark="last 30 days." sub="Every COD order got a call before dispatch. Here is what came out of those calls, straight from their RecoverAgent dashboard." />
        <div className={s.split}>
          <div className={s.saved}>
            <small>RTO cost avoided in 30 days</small>
            <strong>{formatInr(calm ? Math.round(saved) : study.cancelled * COST_PER_RTO)}</strong>
            <p>{study.cancelled} unwanted orders never shipped, at ₹{COST_PER_RTO} per returned order.</p>
            <p>The same agent also worked <b>{study.abandoned.toLocaleString('en-IN')} abandoned checkouts</b> and <b>{study.ndr} failed deliveries</b> that month.</p>
            <button type="button" className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} onClick={() => onDemo('case_study')}>Get these numbers for my store</button>
          </div>
          <div className={s.card}>
            <div className={s.boardTop}><span>COD orders called</span><strong>{(calm ? Math.round(orders) : study.orders).toLocaleString('en-IN')}</strong></div>
            <ul className={s.board}>
              {rows.map(([label, value, note]) => {
                const share = (value / study.orders) * 100;
                return (
                  <li key={label}>
                    <p><span>{label}</span><strong>{value.toLocaleString('en-IN')} <small>{Math.round(share)}%</small></strong></p>
                    <div className={s.track}><i style={{ width: `${Math.max(share, 1.5)}%` }} /></div>
                    <small>{note}</small>
                  </li>
                );
              })}
            </ul>
            <p className={s.fine}>Brand name withheld. Results from one store; yours will differ.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Why a call ───────── */

function Compare({ onDemo }: { onDemo: OpenDemo }) {
  const [other, setOther] = useState(0);
  const names = ['RTO scores', 'WhatsApp / SMS', 'Calling team'];
  return (
    <section className={s.section} id="compare">
      <div className={s.wrap}>
        <Head pose="idea" eyebrow="Why calls" title="Why a call," mark="and not another tool?" />
        <div className={`${s.pills} ${s.comparePills}`} role="group" aria-label="Compare RecoverAgent with">
          {names.map((name, i) => <button key={name} type="button" aria-pressed={other === i} onClick={() => setOther(i)}>{name}</button>)}
        </div>
        <ul className={s.compareCards}>
          {COMPARE_ROWS.map((row) => (
            <li key={row.label}>
              <h3>{row.label}</h3>
              <p><small>{COMPARE_COLS[other]}</small>{row.cells[other]}</p>
              <p data-us><small>RecoverAgent</small>{row.cells[3]}</p>
            </li>
          ))}
        </ul>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th scope="col"><span className={s.srOnly}>Compare</span></th>{COMPARE_COLS.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
            <tbody>{COMPARE_ROWS.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{row.cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className={s.after}>
          <p><strong>Already use RTO scores?</strong> Keep them. RecoverAgent calls the orders they flag.</p>
          <button type="button" className={`${s.btn} ${s.btnBlue}`} onClick={() => onDemo('compare')}>Book a free demo</button>
        </div>
      </div>
    </section>
  );
}

/* ───────── Who it is for ───────── */

function Who() {
  return (
    <section className={s.section}>
      <div className={s.wrap}>
        <Head eyebrow="Who it’s for" title="Built for Indian" mark="D2C brands." sub="If you sell on Shopify or WooCommerce, it fits. Whatever you sell." />
        <ul className={s.photos}>
          {CATEGORIES.map((cat) => (
            <li key={cat.title}>
              <Image src={cat.img} alt="" fill sizes="(max-width: 760px) 92vw, 290px" />
              <div><h3>{cat.title}</h3><p>{cat.text}</p></div>
            </li>
          ))}
        </ul>
        <ul className={s.chips} aria-label="Also works for">
          {MORE_CATEGORIES.map((name) => <li key={name}>{name}</li>)}
          <li>+ whatever you sell</li>
        </ul>
      </div>
    </section>
  );
}

/* ───────── Trust ───────── */

const TRUST = [
  { icon: ShieldCheck, title: 'Verified means a clear yes', text: 'Unclear answers stay unverified for your team to review.' },
  { icon: ClockCountdown, title: 'Quiet hours', text: 'Orders placed late are called once your quiet window ends (for example 9 pm to 9 am).' },
  { icon: Copy, title: 'Duplicate orders caught', text: 'Repeat COD orders from the same number are flagged.' },
  { icon: UserSwitch, title: 'Human handoff', text: 'Anything the AI shouldn’t handle goes to your team with full context.' },
];

function Trust() {
  return (
    <section className={s.section} id="safety">
      <div className={s.wrap}>
        <Head eyebrow="Safe for your brand" title="Your ops team" mark="can trust it." />
        <div className={s.tiles}>
          <div className={s.langTile}>
            <Translate size={26} weight="bold" aria-hidden />
            <h3>Calls in 6 languages</h3>
            <p>Buyers hear their own language, including mixed Hinglish.</p>
            <ul>{HELLOS.map((hello) => <li key={hello.lang}><strong>{hello.word}</strong><small>{hello.lang}</small></li>)}</ul>
          </div>
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title} className={s.tile}>
              <span><Icon size={24} weight="bold" aria-hidden /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Each line matches what the dashboard and voice agent do today.
const ANSWERS = [
  { icon: ShieldCheck, title: 'No clear yes, no Verified tag.', text: 'A hesitant or unclear answer stays unverified for your team to review.' },
  { icon: ClockCountdown, title: 'No calls in your quiet hours.', text: 'Late orders wait in a queue and are called when your window ends.' },
  { icon: PhoneCall, title: 'One missed call isn’t the end.', text: 'Unanswered COD orders get up to 3 retries, at the gaps you choose.' },
  { icon: ChatCircleDots, title: 'It answers back.', text: 'Buyers ask about price, size or stock mid-call and get answers from your Shopify store.' },
  { icon: UserSwitch, title: 'Your team gets the hard ones.', text: 'Anything the AI shouldn’t handle is escalated with the full context.' },
  { icon: Play, title: 'Don’t take our word. Listen.', text: 'Calls are recorded, and the outcome is tagged on the order in Shopify.' },
];

function CalmTrust() {
  return (
    <section className={s.section} id="safety">
      <div className={`${s.wrap} ${s.worries}`}>
        <Head eyebrow="Safe for your brand" title="Worried about AI calling" mark={<span className={s.marker}>your customers?</span>} />
        <p className={s.founder}><span aria-hidden />Built by a D2C founder, for D2C brands</p>
        <ul className={s.answers}>
          {ANSWERS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon size={22} weight="bold" aria-hidden />
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ul>
        <div className={s.tongues}>
          <p><strong>Calls in 6 languages</strong>, including mixed Hinglish</p>
          <ul>{HELLOS.map((hello) => <li key={hello.lang}><strong>{hello.word}</strong><small>{hello.lang}</small></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

/* ───────── Calculator ───────── */

function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; format: (value: number) => string }) {
  return (
    <label className={s.slider}>
      <span>{label}<strong>{format(value)}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function Calculator({ cod, setCod, onDemo }: { cod: number; setCod: (value: number) => void; onDemo: OpenDemo }) {
  const [rto, setRto] = useState(25);
  const [aov, setAov] = useState(1200);
  const [cart, setCart] = useState(600);
  const [current, setCurrent] = useState(8);
  const [costs, setCosts] = useState<Record<keyof typeof RTO_COST, string>>(() => ({
    forward: String(RTO_COST.forward), return: String(RTO_COST.return), packaging: String(RTO_COST.packaging), acquisition: String(RTO_COST.acquisition),
  }));
  const [withAgent, setWithAgent] = useState(false);
  const started = useRef(false);
  const touch = (setter: (value: number) => void) => (value: number) => {
    if (!started.current) { started.current = true; trackEvent('calculator_started', { source: 'v2_sliders' }); }
    setter(value);
  };

  const cost = (key: keyof typeof RTO_COST) => Math.max(0, Number(costs[key]) || 0);
  const estimate = calculateRecoveryEstimate({ cod, rtoPct: rto, cart, aov, forwardCost: cost('forward'), returnCost: cost('return'), packagingCost: cost('packaging'), acquisitionCost: cost('acquisition'), extraMonthlyCost: 0 });
  const [low, high] = estimate.outcomes;
  const extraOrders = (cart * Math.max(0, 18 - current)) / 100;
  const extraRevenue = extraOrders * aov;
  const net = (savings: number) => formatInr(Math.max(0, savings - estimate.plan.cost));

  return (
    <section className={s.section} id="calc">
      <div className={s.wrap}>
        <Head pose="report" eyebrow="RTO calculator" title="Your RTO bill" mark="in ten seconds." sub="Move the sliders. No form, no email." />
        <div className={s.calc}>
          <div className={s.calcControls}>
            <Slider label="COD orders per month" value={cod} min={200} max={10000} step={100} onChange={touch(setCod)} format={(v) => `${v.toLocaleString('en-IN')}${v >= 10000 ? '+' : ''}`} />
            <Slider label="RTO rate on COD" value={rto} min={5} max={60} step={1} onChange={touch(setRto)} format={(v) => `${v}%`} />
            <Slider label="Average order value" value={aov} min={300} max={3000} step={50} onChange={touch(setAov)} format={(v) => `${formatInr(v)}${v >= 3000 ? '+' : ''}`} />
            <Slider label="Abandoned checkouts per month" value={cart} min={0} max={10000} step={50} onChange={touch(setCart)} format={(v) => `${v.toLocaleString('en-IN')}${v >= 10000 ? '+' : ''}`} />
            <Slider label="Your current recovery rate" value={current} min={0} max={30} step={1} onChange={touch(setCurrent)} format={(v) => `${v}%`} />
            <details className={s.costs}>
              <summary>Cost per RTO: {formatInr(estimate.costPerRto + estimate.acquisitionCostPerOrder)}<Plus size={16} weight="bold" aria-hidden /></summary>
              <div>
                {COST_FIELDS.map(({ key, label }) => (
                  <label key={key}>{label} (₹)
                    <input type="number" inputMode="numeric" min={0} value={costs[key]} onChange={(event) => setCosts((old) => ({ ...old, [key]: event.target.value }))} />
                  </label>
                ))}
              </div>
            </details>
          </div>

          <div className={s.calcResult}>
            <p>RTO is costing you</p>
            <strong>{formatInr(estimate.rtoCost)}<small>/month</small></strong>
            <p>{formatInr(estimate.rtoCost * 12)} a year · {Math.round(estimate.rtoOrders).toLocaleString('en-IN')} parcels coming back every month</p>
            {estimate.adCostPerDeliveredOrder !== undefined && estimate.reportedRoas !== undefined && estimate.realRoas !== undefined && (
              <dl>
                <div><dt>Ad cost per delivered order</dt><dd>{formatInr(estimate.adCostPerDeliveredOrder)} <small>not {formatInr(estimate.acquisitionCostPerOrder)}</small></dd></div>
                <div><dt>Real ROAS on COD</dt><dd>{estimate.realRoas.toFixed(1)}x <small>Meta shows {estimate.reportedRoas.toFixed(1)}x</small></dd></div>
              </dl>
            )}
            <button type="button" className={`${s.btn} ${s.btnMarigold} ${s.btnBlock}`} aria-pressed={withAgent} onClick={() => { setWithAgent(!withAgent); trackEvent('calculator_completed', { source: 'v2_sliders', cod, rto, aov, cart }); }}>
              {withAgent ? 'Hide RecoverAgent estimate' : 'Show me with RecoverAgent'}
            </button>
            {withAgent && (
              <div className={s.savings} aria-live="polite">
                <p><span>RTO shipping &amp; packaging saved</span><b>{formatInr(low.rtoSavings)} – {formatInr(high.rtoSavings)}</b></p>
                {cart > 0 && <p><span>Additional checkouts recovered ({extraOrders.toLocaleString('en-IN', { maximumFractionDigits: 1 })} orders)</span><b>{formatInr(extraRevenue)} in sales</b></p>}
                <p><span>{estimate.plan.tier.name} plan fee</span><b>− {formatInr(estimate.plan.cost)}</b></p>
                <em>{cart > 0 ? 'Back each month, before the plan fee' : 'Estimated saving after the plan fee'}</em>
                <strong>{cart > 0 ? `${formatInr(low.rtoSavings + extraRevenue)} – ${formatInr(high.rtoSavings + extraRevenue)}` : `${net(low.rtoSavings)} – ${net(high.rtoSavings)}`}<small>/month</small></strong>
              </div>
            )}
            <button type="button" className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} onClick={() => { trackEvent('calculator_cta_clicked', { source: 'v2_sliders' }); onDemo('calculator'); }}>Measure it on my orders, free</button>
          </div>
        </div>
        <p className={s.fine}>Savings count only shipping and packaging, because ad spend is already paid. Assumes a {low.reduction}–{high.reduction}% reduction in RTO{cart > 0 ? ' and an 18% checkout recovery rate' : ''}. Every store is different. The trial measures yours.</p>
      </div>
    </section>
  );
}

/* ───────── Pricing ───────── */

const TAGLINES = { starter: 'Verify COD before dispatch', growth: 'Verify COD + recover checkouts', scale: 'COD, checkout + failed delivery recovery' };

function Pricing({ onDemo }: { onDemo: OpenDemo }) {
  const calm = useContext(Calm);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { trackEvent('pricing_viewed'); observer.disconnect(); }
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <section className={`${s.section} ${s.marigold}`} id="pricing" ref={ref}>
      <div className={s.wrap}>
        <Head eyebrow="Pricing" title="Every plan starts" mark="with 14 days free." sub="Priced per workflow. Each COD order, abandoned checkout or NDR case counts as one. Zero setup fee and no annual lock-in." />
        {calm && <p className={s.priceLine}>From {formatInr(STARTER.base)}/month · Pays for itself after {BREAK_EVEN} stopped returns</p>}
        <div className={s.plans}>
          {PRICING_TIERS.map((tier) => (
            <article key={tier.id} className={tier.recommended ? s.planTop : undefined}>
              {tier.recommended && <span className={s.badgePill}>Most popular</span>}
              <h3>{tier.name}</h3>
              <p>{TAGLINES[tier.id]}</p>
              <strong>{formatInr(tier.base)}<small>/month</small></strong>
              <p className={s.fine}>{tier.includedCalls.toLocaleString('en-IN')} workflows included · ₹{tier.overagePerOrder} per extra workflow</p>
              <ul>
                {PLAN_FEATURE_ROWS.map((row) => {
                  const included = PLAN_FEATURES[tier.id][row.key];
                  return <li key={row.key} data-off={!included || undefined}>{included ? <CheckCircle size={18} weight="fill" aria-hidden /> : <X size={14} aria-hidden />}{row.label}{!included && <span className={s.srOnly}> (not included)</span>}</li>;
                })}
              </ul>
              <a className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { cta: 'sign_up', source: 'v2_pricing', tier: tier.id })}>Try 14-day free trial</a>
              <button type="button" className={s.textButton} onClick={() => onDemo(`pricing_${tier.id}`)}>Book a free demo</button>
            </article>
          ))}
        </div>
        <div className={s.waIncluded}>
          <p><WhatsappLogo size={20} weight="fill" aria-hidden /> WhatsApp flows in every plan</p>
          <ul>{ALL_PLANS_WHATSAPP.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </div>
        <p className={s.fine}>Running more than 1,800 workflows a month? Start a trial and we will size a plan to your volume.</p>
      </div>
    </section>
  );
}

/* ───────── FAQ ───────── */

function Faq() {
  const calm = useContext(Calm);
  const items = [...trialFaqs, ...faqs.filter((item) => item.question !== 'Who can book a live demo?').map((item) => ({ q: item.question, a: faqOverrides[item.question] ?? item.answer }))];
  return (
    <section className={s.section} id="faq">
      <div className={`${s.wrap} ${s.narrow}`}>
        {calm
          ? <Head eyebrow="FAQ" title="Questions founders and" mark="ops teams ask." />
          : <Head pose="question" eyebrow="Quick answers" title="Good" mark="questions." />}
        <div className={s.faq}>
          {items.map((item) => (
            <details key={item.q} onToggle={(event) => { if (event.currentTarget.open) trackEvent('faq_opened', { question: item.q }); }}>
              <summary>{item.q}<span><Plus size={16} weight="bold" aria-hidden /></span></summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Final sign-up and footer ───────── */

function Final() {
  const calm = useContext(Calm);
  return (
    <section className={`${s.section} ${s.blue}`} id="start">
      <div className={s.wrap}>
        <div className={s.split}>
          <div className={s.finalCopy}>
            <Mascot pose={calm ? 'wave' : 'cheer'} className={s.finalMascot} />
            <h2>See your RTO drop, <em>free for 14 days.</em></h2>
            <ul>
              {['AI calls on your real COD orders', 'WhatsApp follow-up and full dashboard', 'Results reviewed with you on day 14', 'Zero setup fee · No annual lock-in'].map((line) => <li key={line}><CheckCircle size={20} weight="fill" aria-hidden />{line}</li>)}
            </ul>
            <a className={`${s.btn} ${s.btnWhite}`} href={PHONE_HREF}><PhoneCall size={18} weight="bold" aria-hidden /> Call +91 97882 74333</a>
          </div>
          <div className={`${trial.page} ${s.skin}`} style={{ display: 'contents' }}>
            <div className={trial.finalForm}><LeadCaptureForm idPrefix="v2-inline" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const agentPage = useContext(Calm) ? '/ai-agent' : '/v2/ai-agent';
  return (
    <footer className={s.footer}>
      <div className={s.wrap}>
        <div className={s.footerCols}>
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p>{column.title}</p>
              {column.links.map(([label, href]) => <a key={href} href={href === '/ai-agent' ? agentPage : href}>{label}</a>)}
            </nav>
          ))}
        </div>
        <p>AI calls and WhatsApp that stop RTO before it ships. © {new Date().getFullYear()} RecoverAgent.</p>
      </div>
    </footer>
  );
}

/** Gives live home page sections their own styles and a working demo popup. */
function LiveStyle({ children, onDemo }: { children: React.ReactNode; onDemo: OpenDemo }) {
  return (
    <TrialContext.Provider value={() => onDemo('live_section')}>
      <div data-live className={trial.page} style={{ display: 'contents' }}>{children}</div>
    </TrialContext.Provider>
  );
}

/** Lifts the chat widget above the bottom bar on phones and tablets, so it never covers a button. */
export function useChatAboveBar(barShown: boolean) {
  useEffect(() => {
    let timer = 0;
    let tries = 0;
    const place = () => {
      const root = document.getElementById('chat-widget-root')?.shadowRoot?.querySelector<HTMLElement>('.root');
      if (!root) {
        // The widget loads after the page, so look again for a little while.
        if (++tries < 20) timer = window.setTimeout(place, 500);
        return;
      }
      for (const name of ['--mobile-bottom', '--desktop-bottom']) {
        const saved = `data-own${name}`;
        if (!root.hasAttribute(saved)) root.setAttribute(saved, root.style.getPropertyValue(name));
        const bar = document.querySelector<HTMLElement>(`[class*="sticky"][class*="stickyOn"]`);
        const lift = barShown && window.innerWidth <= 980 && bar ? `${bar.offsetHeight + 26}px` : root.getAttribute(saved)!;
        root.style.setProperty(name, lift);
      }
    };
    place();
    return () => window.clearTimeout(timer);
  }, [barShown]);
}

/* ───────── Page ───────── */

export function V2Landing({ calm = false }: { calm?: boolean }) {
  const [cod, setCod] = useState(1500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const closeDialog = useCallback(() => setDialogOpen(false), []);
  const openDemo: OpenDemo = useCallback((source) => {
    trackEvent('cta_clicked', { cta: 'book_demo', source: `v2_${source}` });
    setDialogOpen(true);
  }, []);

  useChatAboveBar(showSticky);

  useEffect(() => {
    // Show the bottom bar once the hero form card has scrolled up under the header, and hide it
    // again while the final form is on screen. The card is looked up each time because it is
    // replaced after the last step.
    const update = () => {
      const card = document.querySelector('[data-hero-form]');
      const header = document.querySelector('header')?.offsetHeight ?? 0;
      const final = document.getElementById('start')?.getBoundingClientRect();
      const atEnd = Boolean(final && final.top < window.innerHeight && final.bottom > 0);
      setShowSticky(Boolean(card && card.getBoundingClientRect().bottom <= header) && !atEnd);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  return (
    <Calm.Provider value={calm}>
    <div className={`${s.page} ${calm ? s.calm : ''}`}>
      <div inert={dialogOpen ? true : undefined}>
        <Header onDemo={openDemo} />
        <main>
          {calm ? <><CalmHero /><LogoRow /></> : <><Hero /><Ticker /><Calls /></>}
          {calm ? <CalmJobs /> : <Jobs />}
          <ChatAgent />
          {calm ? <LiveStyle onDemo={openDemo}><LiveOnboarding /></LiveStyle> : <Onboarding />}
          <CaseStudy onDemo={openDemo} />
          {calm ? (
            // Comparison, calculator and pricing are the home page's own sections, by request.
            <>
            <LiveStyle onDemo={openDemo}>
              <LiveCompare markClass={s.marker} />
            </LiveStyle>
            <CalmTrust />
            <LiveStyle onDemo={openDemo}>
              <LiveCalculator markClass={s.marker} />
              <LivePricing withTrial freeClass={s.marker} />
            </LiveStyle>
            </>
          ) : (
            <>
              <Compare onDemo={openDemo} />
              <Who />
              <Trust />
              <Calculator cod={cod} setCod={setCod} onDemo={openDemo} />
              <Pricing onDemo={openDemo} />
            </>
          )}
          <Faq />
          <Final />
        </main>
        <Footer />
        <div className={`${s.sticky} ${showSticky ? s.stickyOn : ''}`} inert={showSticky ? undefined : true} data-voice-bar>
          {/* On phones the floating voice button steps aside and lives here. The header already has Start free trial. */}
          <button type="button" className={`${s.btn} ${s.btnMarigold} ${s.btnBlock} ${s.voiceCta}`} onClick={() => { trackEvent('cta_clicked', { location: 'mobile_sticky', cta: 'talk_to_ai' }); window.dispatchEvent(new Event('open-voice-agent')); }}><span className={s.voiceIcon} aria-hidden><Microphone size={18} weight="fill" /></span>Want to know more? Ask our AI</button>
        </div>
      </div>
      <div className={`${trial.page} ${s.skin}`} style={{ display: 'contents' }}>
        <TrialDialog open={dialogOpen} onClose={closeDialog} eyebrow="Free 1:1 demo" title="Get a free 1:1 demo." firstPoint="A live demo on the call" />
      </div>
    </div>
    </Calm.Provider>
  );
}
