'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarCheck,
  ChatCircleDots,
  CheckCircle,
  ClockCountdown,
  Copy,
  Globe,
  MapPinLine,
  Package,
  PauseCircle,
  PhoneCall,
  PhoneSlash,
  Play,
  Robot,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Storefront,
  Tag,
  Translate,
  Truck,
  UserSwitch,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import {
  CallExperience,
  CaseStudySection,
  FaqSection,
  FinalSection,
  IntegrationStrip,
  LossSection,
  PricingSection,
  TrialSiteFrame,
  useTrial,
} from '@/components/landing/TrialHomepage';
import { COST_PER_RTO } from '@/lib/case-study';
import { PRICING_TIERS, formatInr } from '@/lib/calculator';
import { trackEvent } from '@/lib/analytics';
import s from './HomePage.module.css';

const SIGNUP_URL = 'https://dashboard.recoveragent.ai/signup';
const tier = (id: 'starter' | 'growth' | 'scale') => PRICING_TIERS.find((t) => t.id === id)!;
const STARTER = tier('starter');
const GROWTH = tier('growth');
const SCALE = tier('scale');
/** Returns stopped at the average RTO cost that cover the Starter plan. */
const BREAK_EVEN = Math.ceil(STARTER.base / COST_PER_RTO);

/** Fades a block up once it scrolls into view. Content stays visible without motion. */
function Reveal({ children, delay = 0, className, inactive }: { children: React.ReactNode; delay?: number; className?: string; inactive?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      data-inactive={inactive || undefined}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function DemoButton({ source, label = 'Book a demo', light = false }: { source: string; label?: string; light?: boolean }) {
  const onTrial = useTrial();
  return (
    <button type="button" className={light ? s.btnLight : s.btnPrimary} onClick={() => { trackEvent('cta_clicked', { cta: 'book_demo', source }); onTrial(); }}>
      <CalendarCheck size={18} weight="bold" aria-hidden /> {label}
    </button>
  );
}

/* ───────── Hero: the product is the visual ───────── */

function HomeHero() {
  return (
    <section className={s.hero} id="top">
      <div className={s.heroBlobs} aria-hidden />
      <div className={s.heroInner}>
        <div className={s.heroCopy}>
          <p className={s.heroBadge}><span className={s.dot} />For Indian D2C brands selling on COD</p>
          <h1>Get more orders delivered <span>without increasing your ad spend.</span></h1>
          <p className={s.heroLead}>Our AI voice agent confirms COD orders and recovers abandoned checkouts, in 6 languages. Our WhatsApp agent follows up and answers questions, so fewer parcels come back.</p>
          <p className={s.heroProof}>
            Average RTO <strong>32% → 17%</strong> across 100+ brands
            <a href="#case-study">See the data <ArrowRight size={13} weight="bold" aria-hidden /></a>
          </p>
          <div className={s.heroActions}>
            <DemoButton source="hero" />
            <a className={s.textLink} href={SIGNUP_URL} onClick={() => trackEvent('cta_clicked', { cta: 'sign_up', source: 'hero' })}>
              or start a 14-day free trial <ArrowRight size={14} weight="bold" aria-hidden />
            </a>
          </div>
          <p className={s.heroPrice}>
            From {formatInr(STARTER.base)}/month · Pays for itself after {BREAK_EVEN} stopped returns
          </p>
        </div>

        <div className={s.heroPlayer}>
          <CallExperience />
          <div className={s.heroChip} aria-hidden>
            <span><Storefront size={16} weight="fill" /></span>
            <div><strong>Outcome synced to Shopify</strong><small>Tag added · WhatsApp sent to buyer</small></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Product: COD core + two add-on workflows ───────── */

export type Outcome = { icon: React.ElementType; tone: string; title: string; text: string };

export const COD_OUTCOMES: Outcome[] = [
  { icon: CheckCircle, tone: 'ok', title: 'Confirmed', text: 'Tagged verified. You ship it.' },
  { icon: X, tone: 'bad', title: 'Cancelled', text: 'Held before a courier ever picks it up.' },
  { icon: MapPinLine, tone: 'blue', title: 'Wrong address', text: 'Corrected on the call and saved to the order.' },
  { icon: PhoneSlash, tone: 'warn', title: 'Unreachable', text: 'Retried up to 3 times, then flagged for your team.' },
];

export const CHECKOUT_OUTCOMES: Outcome[] = [
  { icon: CheckCircle, tone: 'ok', title: 'Order placed on the call', text: 'Recovered and tagged Cart-Recovered in Shopify.' },
  { icon: ChatCircleDots, tone: 'blue', title: 'Doubt cleared', text: 'Size, delivery date or COD questions answered live.' },
  { icon: WhatsappLogo, tone: 'ok', title: 'Payment link on WhatsApp', text: 'Sent the moment the shopper says yes.' },
  { icon: X, tone: 'warn', title: 'Not interested', text: 'Marked on the cart, so your team stops chasing it.' },
];

export const NDR_OUTCOMES: Outcome[] = [
  { icon: CalendarCheck, tone: 'ok', title: 'Re-attempt booked', text: 'New delivery day confirmed with the buyer.' },
  { icon: MapPinLine, tone: 'blue', title: 'Address or landmark fixed', text: 'Updated before the next attempt goes out.' },
  { icon: X, tone: 'bad', title: 'Buyer cancels', text: 'Known early, so you stop paying for more attempts.' },
  { icon: PhoneSlash, tone: 'warn', title: 'Unreachable', text: 'Retried, then flagged for your team.' },
];

export const COD_ROWS = [
  { id: '#1042', name: 'Priya S. · ₹1,299', status: 'Verified', tone: 'ok', play: true },
  { id: '#1043', name: 'Rahul K. · ₹2,450', status: 'RTO-Hold', tone: 'bad', play: true },
  { id: '#1044', name: 'Anita M. · ₹899', status: 'Address fixed', tone: 'blue', play: true },
  { id: '#1045', name: 'Vikram P. · ₹1,750', status: 'Unreachable · retry 2', tone: 'warn', play: false },
];

function Outcomes({ items }: { items: Outcome[] }) {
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

function DashTop({ title, live }: { title: string; live: string }) {
  return (
    <div className={s.dashTop}>
      <span className={s.dashDots} aria-hidden><i /><i /><i /></span>
      <strong>{title}</strong>
      <span className={s.dashLive}><PhoneCall size={13} weight="fill" aria-hidden />{live}</span>
    </div>
  );
}

function DashFoot({ tag }: { tag: string }) {
  return (
    <div className={s.dashFoot}>
      <span><Tag size={13} weight="fill" aria-hidden /> {tag}</span>
      <small>Sample data</small>
    </div>
  );
}

const PANEL_TABS = [
  { label: 'COD', icon: PhoneCall },
  { label: 'Checkout', icon: ShoppingCart },
  { label: 'NDR', icon: Truck },
];

function ProductSection() {
  const [active, setActive] = useState(0);
  return (
    <section className={s.product} id="features" aria-labelledby="product-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>What it does</p>
          <h2 id="product-title">Every COD order confirmed before it ships.</h2>
          <p className={s.headSub}>Then add checkout recovery and failed delivery follow-up, on the same AI agent.</p>
        </Reveal>

        {/* On phones the three panels become tabs, so only one is on screen at a time. */}
        <div className={s.panelTabs} role="tablist" aria-label="Workflows">
          {PANEL_TABS.map(({ label, icon: Icon }, i) => (
            <button key={label} type="button" role="tab" aria-selected={active === i} onClick={() => setActive(i)}>
              <Icon size={16} weight="bold" aria-hidden /> {label}
            </button>
          ))}
        </div>
        <div className={s.panels}>
          <Reveal className={s.core} inactive={active !== 0}>
            <div className={s.coreCopy}>
              <span className={s.planPill}>Included in every plan</span>
              <h3>COD confirmation calls</h3>
              <p>Every order gets one of four outcomes. Your team only looks at the exceptions.</p>
              <Outcomes items={COD_OUTCOMES} />
            </div>
            <div className={s.dash} role="img" aria-label="Sample dashboard: four COD orders with their call outcomes, tags synced to Shopify">
              <DashTop title="Orders · Today" live="Calling" />
              <div className={s.dashKpis}>
                <div><small>Called</small><b>48</b></div>
                <div><small>Verified</small><b data-tone="ok">36</b></div>
                <div><small>Held</small><b data-tone="bad">7</b></div>
              </div>
              <ul className={s.dashRows}>
                {COD_ROWS.map((row) => (
                  <li key={row.id}>
                    <span className={s.dashId}>{row.id}</span>
                    <span className={s.dashName}>{row.name}</span>
                    <span className={s.dashStatus} data-tone={row.tone}>{row.status}</span>
                    <span className={s.dashPlay} data-off={!row.play || undefined}>{row.play ? <Play size={11} weight="fill" /> : <ClockCountdown size={13} weight="bold" />}</span>
                  </li>
                ))}
              </ul>
              <DashFoot tag="Tags synced to Shopify" />
            </div>
          </Reveal>

          <Reveal className={s.core} inactive={active !== 1}>
            <div className={s.coreCopy} data-tone="green">
              <span className={s.planPill} data-tone="green"><ShoppingCart size={14} weight="bold" aria-hidden /> Add-on · {GROWTH.name} plan {formatInr(GROWTH.base)}/mo</span>
              <h3>Abandoned checkout recovery</h3>
              <p>The AI calls shoppers who left at checkout, clears the doubt that stopped them and sends a payment link on WhatsApp.</p>
              <Outcomes items={CHECKOUT_OUTCOMES} />
            </div>
            <div className={s.dash} role="img" aria-label="Sample recovery call: the shopper asks about size, the AI confirms stock and sends a payment link on WhatsApp">
              <DashTop title="Abandoned checkouts · Today" live="Calling" />
              <div className={s.dashKpis}>
                <div><small>Abandoned</small><b>24</b></div>
                <div><small>Reached</small><b>17</b></div>
                <div><small>Recovered</small><b data-tone="ok">5</b></div>
              </div>
              <div className={s.chat}>
                <p className={s.chatLine} data-me><span className={s.chatCall}><PhoneCall size={12} weight="fill" /></span><span>Is size M available in black?</span></p>
                <p className={s.chatLine}><span className={s.chatCall} data-ai><PhoneCall size={12} weight="fill" /></span><span>Yes, M in black is in stock. Shall I send the link to complete your order?</span></p>
                <p className={s.chatLine} data-me><span className={s.chatCall}><PhoneCall size={12} weight="fill" /></span><span>Haan, bhej do.</span></p>
                <span className={s.chatWa}><WhatsappLogo size={13} weight="fill" /> Payment link sent · ₹1,299</span>
              </div>
              <DashFoot tag="Cart-Recovered synced to Shopify" />
            </div>
          </Reveal>

          <Reveal className={s.core} inactive={active !== 2}>
            <div className={s.coreCopy} data-tone="indigo">
              <span className={s.planPill} data-tone="indigo"><Truck size={14} weight="bold" aria-hidden /> Add-on · {SCALE.name} plan {formatInr(SCALE.base)}/mo</span>
              <h3>Failed delivery (NDR) follow-up</h3>
              <p>When a courier marks an order undelivered, the AI calls the buyer within minutes and saves the delivery before it turns into a return.</p>
              <Outcomes items={NDR_OUTCOMES} />
            </div>
            <div className={s.dash} role="img" aria-label="Sample NDR timeline: courier reports buyer not available, AI calls the buyer, re-attempt booked for tomorrow">
              <DashTop title="Failed deliveries · Today" live="Calling" />
              <div className={s.dashKpis}>
                <div><small>NDRs</small><b>12</b></div>
                <div><small>Reached</small><b>9</b></div>
                <div><small>Rebooked</small><b data-tone="ok">7</b></div>
              </div>
              <ol className={s.timeline}>
                <li data-tone="bad"><b>10:12</b>Courier: buyer not available · #1051</li>
                <li data-tone="call"><span className={s.timelineCall}><PhoneCall size={11} weight="fill" /></span><b>10:15</b>AI calls buyer · Hindi</li>
                <li><b>10:16</b>Landmark added: near Ram Mandir gate</li>
                <li data-tone="ok"><b>10:17</b>Re-attempt booked for tomorrow</li>
              </ol>
              <DashFoot tag="NDR-Reattempt synced to Shopify" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── AI chat agent: WhatsApp + website chat ───────── */

// Every claim here maps to shipped behaviour in wacrm (docs/ai-agent-launch.md).
// Order lookup is WhatsApp-only: website visitors are unverified.
export const CHAT_OUTCOMES: Outcome[] = [
  { icon: ShoppingBag, tone: 'ok', title: 'Sells from your catalog', text: 'Recommends products within the shopper’s budget, with a link to buy.' },
  { icon: Package, tone: 'blue', title: 'Answers “where is my order?”', text: 'On WhatsApp, from the buyer’s own Shopify orders.' },
  { icon: ChatCircleDots, tone: 'blue', title: 'Knows your policies', text: 'COD, shipping and returns in your words, in the shopper’s own language.' },
  { icon: UserSwitch, tone: 'warn', title: 'Hands off with a summary', text: 'Refunds, damaged parcels or upset buyers go to your team.' },
];

const CHAT_CHANNELS = [
  { label: 'WhatsApp', icon: WhatsappLogo },
  { label: 'Website chat', icon: Globe },
];

function AgentLine({ children }: { children: React.ReactNode }) {
  return <p className={s.chatLine}><span className={s.chatCall} data-ai><Robot size={13} weight="fill" /></span><span>{children}</span></p>;
}

function ShopperLine({ children }: { children: React.ReactNode }) {
  return <p className={s.chatLine} data-me><span>{children}</span></p>;
}

function ChatAgentSection() {
  const [channel, setChannel] = useState(0);
  return (
    <section className={s.chatAgent} id="ai-chat" aria-labelledby="chat-agent-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>Also on chat</p>
          <h2 id="chat-agent-title">The same AI agent answers on WhatsApp and your website.</h2>
          <p className={s.headSub}>Trained on your Shopify store, it replies to shoppers day and night and hands the chat to your team when a person should step in.</p>
        </Reveal>

        <Reveal className={s.agentCard}>
          <div className={s.coreCopy}>
            <span className={s.planPill} data-tone="green"><Robot size={14} weight="bold" aria-hidden /> AI chat agent</span>
            <h3>Replies in seconds, not hours.</h3>
            <p>Shoppers get an answer while they still want to buy. Your team only picks up the chats that need a person.</p>
            <Outcomes items={CHAT_OUTCOMES} />
            <Link className={s.agentLink} href="/ai-agent">See how the AI agent works <ArrowRight size={14} weight="bold" aria-hidden /></Link>
          </div>

          <div className={s.dash}>
            <div className={s.dashTop}>
              <div className={s.channelTabs} role="tablist" aria-label="Chat channel">
                {CHAT_CHANNELS.map(({ label, icon: Icon }, i) => (
                  <button key={label} type="button" role="tab" aria-selected={channel === i} onClick={() => setChannel(i)}>
                    <Icon size={14} weight="bold" aria-hidden /> {label}
                  </button>
                ))}
              </div>
              <span className={s.dashLive}><Robot size={13} weight="fill" aria-hidden />Replying</span>
            </div>

            {channel === 0 ? (
              <div className={s.chat} role="img" aria-label="Sample WhatsApp chat: the AI agent recommends two gifts under ₹1,000 and confirms COD is available">
                <ShopperLine>Need an anniversary gift for my wife, under ₹1000</ShopperLine>
                <AgentLine>Lovely! Something personalised with your photos, or a keepsake she can wear?</AgentLine>
                <ShopperLine>Personalised please</ShopperLine>
                <AgentLine>Here are two she’ll love, both under ₹1000:</AgentLine>
                <div className={s.chatProducts}>
                  {[['Photo standee', '₹690'], ['Engraved frame', '₹990']].map(([name, price]) => (
                    <div key={name}><span aria-hidden><ShoppingBag size={18} weight="duotone" /></span><strong>{name}</strong><small>{price}</small><em>Buy now</em></div>
                  ))}
                </div>
                <ShopperLine>COD available?</ShopperLine>
                <AgentLine>Yes, COD is available on all orders.</AgentLine>
              </div>
            ) : (
              <div className={s.chat} role="img" aria-label="Sample website chat: the AI agent confirms a size is in stock, gives the return policy and points the shopper to Add to cart">
                <ShopperLine>Is this kurta available in M?</ShopperLine>
                <AgentLine>Yes, M is in stock in both black and blue.</AgentLine>
                <ShopperLine>What’s your return policy?</ShopperLine>
                <AgentLine>You can return unused items within 7 days of delivery. Size M is already selected, so just tap Add to cart.</AgentLine>
              </div>
            )}

            <div className={s.dashFoot}>
              <span><UserSwitch size={13} weight="fill" aria-hidden /> Your team can take over any chat</span>
              <small>Sample chat</small>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Onboarding: the 14-day trial, day by day ───────── */

export const ONBOARDING = [
  { day: 'Day 1', img: '/images/home/step-order.webp', title: 'Onboarding', text: 'We connect your Shopify or WooCommerce store and set languages, calling hours and your rules with you.' },
  { day: 'Day 3', img: '/images/home/step-call.webp', title: 'Go live', text: 'The AI starts calling your real COD orders. Every outcome shows up in your dashboard.' },
  { day: 'Day 7', img: '/images/home/step-understand.webp', title: 'Tuned and in full swing', text: 'We tune the script and call timing from your first week of calls. Every order is covered.' },
  { day: 'Day 14', img: '/images/home/step-update.webp', title: 'See your actual results', text: 'Your RTO and order conversion, measured on your own store. Then you decide.' },
];

export function Onboarding() {
  return (
    <section className={s.how} id="how" aria-labelledby="how-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>Onboarding</p>
          <h2 id="how-title">From signup to real results in 14 days.</h2>
        </Reveal>
        <ol className={s.steps}>
          {ONBOARDING.map((step, i) => {
            const last = i === ONBOARDING.length - 1;
            return (
              <li key={step.day}>
                <Reveal delay={i * 0.1} className={s.step}>
                  <div className={s.stepCard} data-final={last || undefined}>
                    <span className={s.stepDay}>{step.day}</span>
                    <div className={s.stepArt}><Image src={step.img} alt="" width={180} height={180} /></div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    {last && (
                      <div className={s.stepResults}>
                        <span data-tone="ok"><ArrowDown size={13} weight="bold" aria-hidden /> Lower RTO</span>
                        <span data-tone="blue"><ArrowUp size={13} weight="bold" aria-hidden /> Higher order conversion</span>
                      </div>
                    )}
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Why a call ───────── */

export const COMPARE_COLS = ['RTO risk scores', 'WhatsApp / SMS confirmation', 'In-house calling team', 'RecoverAgent'];
export const COMPARE_ROWS: { label: string; cells: [string, string, string, string] }[] = [
  { label: 'How it decides', cells: ['Predicts risk from past data. Never asks the buyer.', 'Asks for a reply. Many buyers never answer.', 'Asks the buyer, when someone has time.', 'Asks every buyer on a real call.'] },
  { label: 'Wrong address', cells: ['Can’t fix it', 'Rarely fixed over text', 'Fixed, if they get through', 'Fixed on the call and saved to the order'] },
  { label: 'Reach', cells: ['No contact with the buyer', 'Only buyers who read and reply', 'Office hours, one call at a time', 'Every COD order, 6 languages, up to 3 retries'] },
  { label: 'Cost', cells: ['Per-order fee', 'Low per message', 'Salaries, training, attrition', `From ${formatInr(STARTER.base)}/mo, ${STARTER.includedCalls} orders included`] },
  { label: 'Proof', cells: ['A score', 'A read receipt', 'A note in a sheet', 'Call recording and a Shopify tag'] },
];

export function CompareSection({ markClass }: { markClass?: string }) {
  return (
    <section className={s.compare} id="compare" aria-labelledby="compare-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>Why calls</p>
          <h2 id="compare-title"><span className={markClass}>Why a call,</span> and not another tool?</h2>
        </Reveal>
        <Reveal className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Compare</span></th>
                {COMPARE_COLS.map((col, i) => <th key={col} scope="col" data-us={i === 3 || undefined}>{col}</th>)}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.cells.map((cell, i) => <td key={i} data-us={i === 3 || undefined} data-label={COMPARE_COLS[i]}><span>{i === 3 && <CheckCircle size={16} weight="fill" aria-hidden />}{cell}</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        <p className={s.tableHint} aria-hidden>Swipe to compare →</p>
        <Reveal className={s.compareFoot}>
          <p><PauseCircle size={20} weight="duotone" aria-hidden /> <span><strong>Already use RTO scores?</strong> Keep them. RecoverAgent calls the orders they flag.</span></p>
          <DemoButton source="compare" />
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Who it is for ───────── */

export const CATEGORIES = [
  { img: '/images/home/fashion.webp', title: 'Fashion & apparel', text: 'Size doubts and impulse COD orders. Confirm intent before the parcel leaves.' },
  { img: '/images/home/beauty.webp', title: 'Beauty & personal care', text: 'Small parcels, lots of fake and duplicate orders. Catch them on the call.' },
  { img: '/images/home/electronics.webp', title: 'Electronics & gadgets', text: 'High order values make every return expensive. Hold the risky ones.' },
  { img: '/images/home/home.webp', title: 'Home & kitchen', text: 'Bulky, fragile parcels cost the most to bring back. Fix the address first.' },
];

export const MORE_CATEGORIES = ['Jewellery & accessories', 'Footwear', 'Health & wellness', 'Kids & toys', 'Food & gourmet', 'Home décor', 'Gifting', 'Pet care', 'Sports & fitness', 'Books & stationery'];

function WhoItsFor() {
  return (
    <section className={s.who} aria-labelledby="who-title">
      <div className={s.wrap}>
        <Reveal className={s.headRow}>
          <div>
            <p className={s.eyebrow}>Who it’s for</p>
            <h2 id="who-title">Built for Indian D2C brands.</h2>
          </div>
          <p>If you sell on Shopify or WooCommerce, it fits. Whatever you sell.</p>
        </Reveal>
        <div className={s.catGrid}>
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat.title} delay={i * 0.08} className={s.cat}>
              <div className={s.catPhoto}><Image src={cat.img} alt="" fill sizes="(max-width: 700px) 46vw, (max-width: 1100px) 45vw, 280px" /></div>
              <div className={s.catBody}><h3>{cat.title}</h3><p>{cat.text}</p></div>
            </Reveal>
          ))}
        </div>
        <Reveal className={s.moreCats}>
          <p>Works for every category</p>
          <ul>
            {MORE_CATEGORIES.map((name) => <li key={name}>{name}</li>)}
            <li data-more>+ whatever you sell</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── Trust ───────── */

export const HELLOS = [
  { word: 'Hello', lang: 'English', tone: 'blue' },
  { word: 'नमस्ते', lang: 'Hindi', tone: 'amber' },
  { word: 'வணக்கம்', lang: 'Tamil', tone: 'green' },
  { word: 'నమస్కారం', lang: 'Telugu', tone: 'violet' },
  { word: 'ನಮಸ್ಕಾರ', lang: 'Kannada', tone: 'rose' },
  { word: 'നമസ്കാരം', lang: 'Malayalam', tone: 'cyan' },
];

export function TrustSection({ languagesOnly = false }: { languagesOnly?: boolean }) {
  return (
    <section className={s.trust} id="safety" aria-labelledby="trust-title">
      <div className={s.wrap}>
        <Reveal className={s.head}>
          <p className={s.eyebrow}>Safe for your brand</p>
          <h2 id="trust-title">Built so your ops team can trust it.</h2>
        </Reveal>
        <div className={s.bento} style={languagesOnly ? { gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: 760, margin: '0 auto' } : undefined}>
          <Reveal className={`${s.tile} ${s.tileLang}`}>
            <span className={s.tileIcon}><Translate size={22} weight="duotone" aria-hidden /></span>
            <h3>Calls in 6 languages</h3>
            <p>Buyers hear their own language, including mixed Hinglish.</p>
            <ul className={s.hellos}>
              {HELLOS.map((h) => <li key={h.lang} data-tone={h.tone}><span lang={h.lang === 'English' ? 'en' : undefined}>{h.word}</span><small>{h.lang}</small></li>)}
            </ul>
          </Reveal>
          {!languagesOnly && <>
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
            <span className={s.tileIcon}><Copy size={22} weight="duotone" aria-hidden /></span>
            <h3>Duplicate orders caught</h3>
            <p>Repeat COD orders from the same number are flagged.</p>
            <div className={s.miniTags}><span>#2041</span><span data-warn>#2047 · Duplicate</span></div>
          </Reveal>
          <Reveal delay={0.1} className={s.tile}>
            <span className={s.tileIcon}><UserSwitch size={22} weight="duotone" aria-hidden /></span>
            <h3>Human handoff</h3>
            <p>Anything the AI shouldn’t handle goes to your team with full context.</p>
            <div className={s.miniTags}><span data-blue>Escalated to ops</span></div>
          </Reveal>
          </>}
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <TrialSiteFrame isHome>
      <HomeHero />
      <IntegrationStrip />
      <ProductSection />
      <ChatAgentSection />
      <Onboarding />
      <CaseStudySection />
      <CompareSection />
      <WhoItsFor />
      <TrustSection />
      <LossSection />
      <PricingSection />
      <FaqSection />
      <FinalSection />
    </TrialSiteFrame>
  );
}
