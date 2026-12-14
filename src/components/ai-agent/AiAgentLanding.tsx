"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUUpLeft,
  CurrencyInr,
  Ruler,
  Sparkle,
  SquaresFour,
  CalendarBlank,
  CaretDown,
  ChatCircleDots,
  Check,
  CheckCircle,
  Checks,
  Globe,
  Headset,
  Megaphone,
  Lightning,
  List,
  Package,
  PaperPlaneTilt,
  Receipt,
  Robot,
  ShieldCheck,
  ShoppingBag,
  ShoppingCartSimple,
  Storefront,
  Tray,
  Truck,
  UserSwitch,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { trackEvent } from "@/lib/analytics";
import { DEMO_URL } from "@/lib/constants";

// ?product tells the shared signup page which product the visitor came for,
// so it can show AI agent copy instead of the voice-call (RTO) panel.
const SIGNUP_URL = "https://dashboard.recoveragent.ai/signup?product=ai-agent";
import { generateMetaEventId } from "@/lib/meta-pixel";
import { SiteFooter } from "@/components/landing/TrialHomepage";
import base from "@/components/landing/TrialHomepage.module.css";
import wa from "@/components/whatsapp/WhatsAppLanding.module.css";
import styles from "./AiAgentLanding.module.css";
import { ShopifyLogo } from "./ShopifyLogo";

// Every claim on this page maps to shipped behaviour in wacrm (src/lib/ai,
// src/lib/website-widget, broadcasts, Shopify flows). Keep it that way.
// Website visitors are anonymous, so order lookups are WhatsApp-only.

type Line = { from: "buyer" | "agent"; text: string; link?: string; products?: Array<[string, string]> };

// Hero: the agent selling.
export const GIFT_CHAT: Line[] = [
  { from: "buyer", text: "Personalised anniversary gift for my wife, under ₹1000?" },
  { from: "agent", text: "Lovely! Here are two she’ll love, both under ₹1000 👇", products: [["Photo standee", "₹690"], ["Engraved frame", "₹990"]] },
  { from: "buyer", text: "Is COD available?" },
  { from: "agent", text: "Yes, COD is available on all orders." },
];

// Channels section: the agent after the sale, including a handoff it must not do itself.
export const ORDER_CHAT: Line[] = [
  { from: "buyer", text: "Hi, where is my order?" },
  { from: "agent", text: "Your order #1042 shipped yesterday. Track it here:", link: "everydaystore.in/track/1042" },
  { from: "buyer", text: "Can I change the delivery address?" },
  { from: "agent", text: "I’ve passed this to our team with your order details. Someone will reply here shortly." },
];

export const WEBSITE_CHAT: Line[] = [
  { from: "buyer", text: "Is this kurta available in M?" },
  { from: "agent", text: "Yes, M is in stock in both black and blue." },
  { from: "buyer", text: "What’s your return policy?" },
  { from: "agent", text: "You can return unused items within 7 days of delivery. Size M is already selected, so just tap Add to cart." },
];

type Chip = [typeof Package, string];

export const channels = [
  {
    id: "whatsapp", icon: WhatsappLogo, tab: "WhatsApp", title: "On WhatsApp", lead: "When shoppers message your number.",
    points: [[Package, "Order tracking"], [ShoppingBag, "Product carousel"], [CurrencyInr, "COD & returns"], [UserSwitch, "Hands off refunds"]] as Chip[],
  },
  {
    id: "website", icon: Globe, tab: "Website chat", title: <>On your <ShopifyLogo /> store</> as ReactNode, lead: "While shoppers browse your site.",
    points: [[Ruler, "Size & stock"], [ArrowUUpLeft, "Return policy"], [SquaresFour, "Similar products"], [ChatCircleDots, "Your greeting"]] as Chip[],
  },
];

// One card per moment in the shopper's journey, in order. Titles stay plain on purpose.
export const journey = [
  { icon: ChatCircleDots, quote: "Is this available in M?", title: "Answers every question", text: "Size, stock, COD and returns, in their language." },
  { icon: ShoppingBag, quote: "Gifts under ₹1000?", title: "Nudges them to buy", text: "Picks products and shares checkout links." },
  { icon: Package, quote: "Where is my order?", title: "Tracks their order", text: "Status and tracking on WhatsApp, instantly." },
  { icon: Megaphone, quote: "Is the sale on this too?", title: "Brings them back", text: "Broadcast offers. The agent handles replies." },
];

// In the order a shopper meets them: checkout first, then the order, then delivery.
export const flows = [
  { icon: ShoppingCartSimple, title: "Abandoned checkout", text: "A reminder with their cart link. The agent answers what stopped them." },
  { icon: Receipt, title: "Order notifications", text: "Order details on WhatsApp the moment they buy." },
  { icon: Truck, title: "Shipment updates", text: "A message when it ships, with the tracking link." },
];

export const RECOVERY_CHAT: Line[] = [
  { from: "buyer", text: "Is COD available? Can I return it if it doesn’t fit?" },
  { from: "agent", text: "Yes to both. COD is available, and unused items can be returned within 7 days of delivery. Tap “Complete order” above to finish." },
  { from: "buyer", text: "Done, ordered! 🙌" },
];

// The abandoned-checkout story at a glance. Times match the sample chat beside it.
export const RECOVERY_STEPS = [
  ["11:40", ShoppingCartSimple, "Leaves at checkout"],
  ["11:41", PaperPlaneTilt, "Gets your reminder"],
  ["11:42", ChatCircleDots, "Asks about COD"],
  ["11:43", Robot, "Agent answers"],
  ["11:44", Check, "Order placed"],
] as const;

export const inbox = [
  { name: "Riya", text: "Thanks! Ordered the M in blue.", tag: "AI replied", tone: "ai" },
  { name: "Arjun", text: "Can I change the delivery address?", tag: "Needs you", tone: "you" },
  { name: "Meera", text: "Is COD available on gift sets?", tag: "AI replied", tone: "ai" },
] as const;

// "never" rules first, then the one thing it always does.
export const guardrails = [
  { never: true, text: "Promises refunds or cancellations" },
  { never: true, text: "Makes up prices, stock or dates" },
  { never: true, text: "Falls for prompt tricks" },
  { never: true, text: "Asks for OTPs or card details" },
  { never: false, text: "Steps back when your team joins" },
];

export const steps = [
  { day: "Step 1", title: <>Connect <ShopifyLogo /></> as ReactNode, text: "Catalog, orders and policies sync in.", icon: Storefront },
  { day: "Step 2", title: "Train it", text: "Add FAQs. Test in the Playground.", icon: Robot },
  { day: "Step 3", title: "Add website chat", text: "Paste one snippet in your theme.", icon: Globe },
  { day: "Step 4", title: "Go live", text: "Switch on auto-replies.", icon: CheckCircle },
];

export const included: ReactNode[] = [
  "AI agent on WhatsApp and your Shopify store",
  "Order, shipment and abandoned-checkout flows",
  "Broadcasts to your Shopify customers",
  "Shared inbox with team take-over",
  "Playground to test before going live",
];

export const faqs = [
  ["Does it only work with Shopify?", "Yes. The agent is trained on your Shopify catalog, orders and policies, so you need a Shopify store to use it."],
  ["Where does it get its answers?", "From your synced Shopify catalog, the store policies you import and the FAQs and instructions you add. If the answer isn’t there, it hands the chat to your team instead of guessing."],
  ["Can I test it before customers see it?", "Yes. Ask it real questions in the Playground first. Auto-replies only start once you finish the go-live checklist and switch them on."],
  ["Can it see orders in website chat?", "No. Website visitors are anonymous, so in website chat the agent answers from your catalog and policies only. Order status and tracking are shared on WhatsApp, matched to the buyer’s number."],
  ["What happens when it can’t help?", "The shopper is told a person will take over, the chat is assigned to your team and the agent leaves a short summary. Your team can take over or hand back to the AI from the inbox."],
  ["Which languages does it speak?", "Any Indian language. It replies in whatever language the shopper writes in, such as Hindi, Tamil, Telugu, Bengali, Marathi or English, and matches mixes like Hinglish and Tanglish."],
  ["I already use Interakt, Wati or another tool. Can I switch?", "Yes, and you keep the same number. Turn off two-step verification for the number at your current provider, or ask them to release it, then connect it to us. Your old chat history stays with your previous tool."],
  ["Can I keep my WhatsApp Business app?", "Yes. With WhatsApp Coexistence you can keep the Business app on the same number while it’s connected to the API. We check your number’s eligibility with you first."],
  ["What does it cost?", "14 days free, then ₹999/month for the platform. That’s 50% off the regular ₹1,999. WhatsApp messaging charges are billed separately; we explain usage rates and taxes before you activate."],
];

const navLinks = [["#channels", "WhatsApp + website"], ["#features", "What it does"], ["#flows", "Flows"], ["#pricing", "Pricing"], ["#faq", "FAQ"]] as const;

/* ── Live chat ──
   The site loads the real chat widget (layout.tsx). It mounts as #chat-widget-root
   with an open shadow root; clicking its launcher opens the same agent this page sells. */

export function liveChatLauncher() {
  return document.getElementById("chat-widget-root")?.shadowRoot?.querySelector<HTMLButtonElement>("button.launcher") ?? null;
}

export function useLiveChat() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (liveChatLauncher()) { setReady(true); window.clearInterval(timer); }
      else if (tries > 20) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, []);
  return ready;
}

/* ── Chat mocks ── */

function useReveal(count: number) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? count : 0);
  useEffect(() => {
    if (reduce) { setShown(count); return; }
    setShown(0);
    const timers = Array.from({ length: count }, (_, i) => window.setTimeout(() => setShown(i + 1), 500 + i * 1100));
    return () => timers.forEach(window.clearTimeout);
  }, [count, reduce]);
  return shown;
}

function Bubble({ line, i }: { line: Line; i: number }) {
  return <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25 }}
    className={line.from === "agent" ? wa.bubbleBrand : wa.bubbleBuyer}>
    <p>{line.text}{line.link && <> <span className={styles.chatLink}>{line.link}</span></>}<span className={wa.stamp}>9:4{i + 1}{line.from === "agent" && <Checks size={14} weight="bold" aria-hidden="true" />}</span></p>
    {line.products && <div className={styles.carousel}>
      {line.products.map(([name, price]) => <span key={name}><i><ShoppingBag size={22} weight="duotone" aria-hidden="true" /></i><strong>{name}</strong><small>{price}</small><b>Buy now</b></span>)}
    </div>}
  </motion.div>;
}

function WhatsAppPhone({ lines }: { lines: Line[] }) {
  const shown = useReveal(lines.length);
  return <div className={wa.phone}>
    <div className={wa.phoneNotch} aria-hidden="true" />
    <div className={wa.phoneScreen}>
      <div className={wa.chatHeader}>
        <span className={wa.storeAvatar}><ShoppingBag size={18} weight="fill" aria-hidden="true" /></span>
        <span><strong>The Everyday Store</strong><small>AI agent · replies instantly</small></span>
        <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
      </div>
      <div className={wa.chatBody}>
        <p className={wa.chatDay}>Today</p>
        <AnimatePresence initial={false}>
          {lines.slice(0, shown).map((line, i) => <Bubble key={i} line={line} i={i} />)}
        </AnimatePresence>
      </div>
      <div className={wa.composer}><span>Message</span><PaperPlaneTilt size={18} weight="fill" aria-hidden="true" /></div>
    </div>
  </div>;
}

function WebsiteChat({ compact = false }: { compact?: boolean }) {
  const shown = useReveal(WEBSITE_CHAT.length);
  return <div className={`${styles.browser} ${compact ? styles.browserCompact : ""}`}>
    <div className={styles.browserBar} aria-hidden="true"><i /><i /><i /><span>everydaystore.in/products/kurta</span></div>
    <div className={styles.browserBody}>
      <div className={styles.pdp} aria-hidden="true">
        <span className={styles.pdpImage}><ShoppingBag size={34} weight="duotone" /></span>
        <span className={styles.pdpLines}><b /><i /><em>Size: M</em><strong>Add to cart</strong></span>
      </div>
      <div className={styles.widget}>
        <div className={styles.widgetHead}><span><Robot size={16} weight="fill" aria-hidden="true" /></span><strong>Your store assistant</strong><small>Online</small></div>
        <div className={styles.widgetBody}>
          <AnimatePresence initial={false}>
            {WEBSITE_CHAT.slice(0, shown).map((line, i) => <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={line.from === "agent" ? styles.widgetAgent : styles.widgetBuyer}>
              {line.text}
            </motion.p>)}
          </AnimatePresence>
        </div>
      </div>
    </div>
  </div>;
}

/** Abandoned-checkout reminder followed by the agent's reply. Static, so it reads at a glance. */
function RecoveryChat() {
  return <div className={styles.miniChat} role="img" aria-label="Sample WhatsApp chat: after an abandoned-checkout reminder, the shopper asks about COD and returns, the AI agent answers, and the shopper completes the order">
    <div className={styles.miniHead}><span><ShoppingBag size={15} weight="fill" aria-hidden="true" /></span><strong>The Everyday Store</strong><WhatsappLogo size={18} weight="fill" aria-hidden="true" /></div>
    <div className={styles.miniBody}>
      <div className={wa.bubbleBrand}>
        <p>Hi Riya, your Linen co-ord set is still in your cart. Complete your order here 👇</p>
        <span className={styles.templateButton}><ArrowUpRight size={14} weight="bold" aria-hidden="true" />Complete order</span>
      </div>
      {RECOVERY_CHAT.map((line, i) => <div key={i} className={line.from === "agent" ? wa.bubbleBrand : wa.bubbleBuyer}>
        <p>{line.text}<span className={wa.stamp}>11:4{i + 2}{line.from === "agent" && <Checks size={14} weight="bold" aria-hidden="true" />}</span></p>
      </div>)}
    </div>
  </div>;
}

function InboxMock() {
  return <div className={styles.inbox} role="img" aria-label="Sample team inbox: two chats tagged AI replied, and one handed to the team with a summary and a Take over button">
    <div className={styles.inboxHead}><Tray size={18} weight="duotone" aria-hidden="true" /><strong>Inbox</strong><small>WhatsApp + website</small></div>
    <ul>
      {inbox.map((chat) => <li key={chat.name} className={chat.tone === "you" ? styles.inboxActive : ""}>
        <span className={styles.inboxAvatar}>{chat.name[0]}</span>
        <span className={styles.inboxText}><strong>{chat.name}</strong><small>{chat.text}</small></span>
        <em className={chat.tone === "you" ? styles.tagYou : styles.tagAi}>{chat.tone === "ai" && <Robot size={12} weight="fill" aria-hidden="true" />}{chat.tag}</em>
        {chat.tone === "you" && <div className={styles.inboxSummary}>
          <p><b>AI summary:</b> Wants to change the delivery address on order #1042. Order has shipped.</p>
          <span><b className={styles.takeOver}><UserSwitch size={14} weight="bold" aria-hidden="true" />Take over</b><b className={styles.handBack}>Hand back to AI</b></span>
        </div>}
      </li>)}
    </ul>
  </div>;
}

/* ── Journey ──
   Desktop: a plain row of four cards.
   Phones: the cards stack as you scroll. Each one sticks under the header a step lower
   than the last, so the titles of the cards beneath stay visible like a deck. The
   effect is CSS only (position: sticky); --i sets each card's step. */

function JourneySection() {
  return <section id="features" className={`${wa.featureSection} ${styles.journeySection}`}>
    <div className={base.sectionHead}>
      <p className={base.eyebrowLight}>What it does</p>
      <h2>From their first question to their next order.</h2>
    </div>
    <ol className={`${wa.featureGrid} ${styles.journey}`}>
      {journey.map((item, index) => {
        const Icon = item.icon;
        return <li key={item.title} className={`${wa.featureCard} ${styles.journeyCard}`} style={{ "--i": index } as CSSProperties}>
          <span className={styles.journeyQuote}>“{item.quote}”</span>
          <div className={styles.journeyHead}>
            <span className={wa.featureIcon}><Icon size={22} weight="duotone" aria-hidden="true" /></span>
            <h3>{item.title}</h3>
          </div>
          <p>{item.text}</p>
        </li>;
      })}
      <li className={styles.journeySpacer} aria-hidden="true" />
    </ol>
  </section>;
}

/* ── Page ── */

export function AiAgentLanding() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [channel, setChannel] = useState(0);
  const [submission, setSubmission] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [showBar, setShowBar] = useState(false);
  const liveChat = useLiveChat();

  useEffect(() => {
    const onScroll = () => {
      const form = document.getElementById("get-started")?.getBoundingClientRect();
      const formVisible = Boolean(form && form.top < window.innerHeight && form.bottom > 0);
      setShowBar(window.scrollY > 600 && !formVisible);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function cta(location: string) {
    trackEvent("cta_clicked", { location, product: "ai_agent", price: 999, cta: "start_trial" });
    setMenuOpen(false);
  }

  function openLiveChat(location: string) {
    trackEvent("cta_clicked", { location, product: "ai_agent", cta: "live_chat" });
    liveChatLauncher()?.click();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submission === "sending" || submission === "success") return;
    const form = new FormData(event.currentTarget);
    const metaEventId = generateMetaEventId();
    setSubmission("sending");
    setError("");
    try {
      const response = await fetch("/api/whatsapp-lead", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: String(form.get("name")).trim(), whatsapp: String(form.get("whatsapp")).trim(), email: String(form.get("email")).trim(), storeUrl: String(form.get("storeUrl")).trim(), storePlatform: "shopify", form: "ai-agent", metaEventId }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Please try again shortly.");
      setSubmission("success");
      trackEvent("lead_form_submitted", { product: "ai_agent", value: 999, currency: "INR", event_id: metaEventId });
    } catch (cause) {
      setSubmission("error");
      setError(cause instanceof Error && cause.name !== "TimeoutError" ? cause.message : "The request timed out. Please try again.");
    }
  }

  const active = channels[channel];

  return <div className={`${base.page} ${wa.page}`}>
    <header className={`${base.header} ${base.headerScrolled}`}>
      <a href="#top" className={`${base.brand} ${wa.brand}`} aria-label="RecoverAgent AI agent home">
        <Image src="/recover-agent-logo-transparent.png" width={500} height={250} alt="RecoverAgent" priority />
        <span className={wa.brandTag}><Robot size={13} weight="fill" aria-hidden="true" />AI Agent</span>
      </a>
      <nav className={base.desktopNav} aria-label="AI agent navigation">
        {navLinks.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        <a href="https://wa.recoveragent.ai/">Log in</a>
      </nav>
      <div className={base.headerCta}><a href={SIGNUP_URL} className={`${base.trialButton} ${base.trialButtonCompact} ${wa.greenButton}`} onClick={() => cta("navigation")}>Start free trial <ArrowRight size={16} weight="bold" aria-hidden="true" /></a></div>
      <button type="button" className={base.menuButton} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="ai-mobile-nav" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}</button>
      <AnimatePresence>
        {menuOpen && <motion.nav id="ai-mobile-nav" className={base.mobileNav} aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          {navLinks.map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <a href="https://wa.recoveragent.ai/">Log in</a>
          <a href={SIGNUP_URL} className={wa.mobileNavCta} onClick={() => cta("mobile_menu")}>Start 14-day free trial <ArrowRight size={16} aria-hidden="true" /></a>
        </motion.nav>}
      </AnimatePresence>
    </header>

    <main>
      {/* Hero */}
      <section className={`${base.hero} ${wa.hero}`} id="top">
        <div className={base.heroGrid} aria-hidden="true" />
        <div className={base.heroInner}>
          <div className={base.heroCopy}>
            <p className={`${base.heroBadge} ${wa.heroBadge}`}><span className={base.pulseDot} />AI agent for <ShopifyLogo /> brands</p>
            <h1 className={styles.heroTitle}>Turn shopper questions into orders, <span className={wa.greenText}>on WhatsApp and your store.</span></h1>
            <p className={base.heroLead}>An AI agent trained on your Shopify store. It answers shoppers, nudges them to buy and handles “where is my order?”, day or night.</p>
            <div className={base.heroActions}>
              <a href={SIGNUP_URL} className={`${base.trialButton} ${wa.greenButton}`} onClick={() => cta("hero")}>Start 14-day free trial <ArrowRight size={17} weight="bold" aria-hidden="true" /></a>
              {liveChat
                ? <button type="button" className={base.ghostButton} onClick={() => openLiveChat("hero")}><ChatCircleDots size={18} weight="fill" aria-hidden="true" />Chat with our AI agent</button>
                : <a href="#channels" className={base.ghostButton}>See it on both channels <ArrowUpRight size={17} aria-hidden="true" /></a>}
            </div>
            <ul className={base.heroAssurances}>
              <li><Check size={15} weight="bold" aria-hidden="true" />Built for <ShopifyLogo /></li>
              <li><Check size={15} weight="bold" aria-hidden="true" />Free 1:1 setup call</li>
              <li><Check size={15} weight="bold" aria-hidden="true" />Chats in your shopper’s own language</li>
            </ul>
          </div>
          <div className={`${wa.heroStage} ${styles.heroStage}`}>
            <div className={wa.stageGlow} aria-hidden="true" />
            <div className={`${wa.phoneWrap} ${styles.heroPhone}`} role="img" aria-label="Sample WhatsApp chat: the AI agent recommends two gifts under ₹1,000 and confirms COD is available"><WhatsAppPhone lines={GIFT_CHAT} /></div>
            <div className={styles.heroWidget} role="img" aria-label="Sample website chat on a Shopify product page: the AI agent confirms size M is in stock and answers the return policy"><WebsiteChat compact /></div>
          </div>
        </div>
      </section>

      {/* Shopify strip */}
      <section className={wa.trustStrip} aria-label="Works with">
        <Image src="/shopify-logo.svg" alt="Shopify" width={92} height={26} />
        <span><Storefront size={18} weight="fill" aria-hidden="true" />Catalog, orders and policies synced</span>
        <span><ShieldCheck size={18} weight="fill" aria-hidden="true" />Official WhatsApp Business API</span>
        <span><ChatCircleDots size={18} weight="fill" aria-hidden="true" />AI chat on your storefront</span>
      </section>

      {/* Journey */}
      <JourneySection />

      {/* Two channels */}
      <section id="channels" className={styles.channelSection}>
        <div className={base.sectionHead}>
          <p className={base.eyebrow}>One agent, two channels</p>
          <h2>Wherever your shoppers ask, it answers.</h2>
          <p>The same agent, trained once on your Shopify store, replies on WhatsApp and in a chat bubble on your site.</p>
        </div>
        <div className={styles.channelBoard}>
          <div className={styles.channelTabs} role="tablist" aria-label="Channels">
            {channels.map((item, i) => {
              const Icon = item.icon;
              return <button key={item.id} type="button" role="tab" aria-selected={channel === i} onClick={() => { setChannel(i); trackEvent("workflow_step_clicked", { product: "ai_agent", workflow: item.id }); }}>
                <Icon size={19} weight={channel === i ? "fill" : "regular"} aria-hidden="true" />{item.tab}
              </button>;
            })}
          </div>
          <div className={styles.channelPanel}>
            <AnimatePresence mode="wait">
              <motion.div key={active.id} className={styles.channelCopy} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <h3>{active.title}</h3>
                <p>{active.lead}</p>
                <ul className={styles.chipGrid}>{active.points.map(([Icon, label]) => <li key={label}><span><Icon size={20} weight="duotone" aria-hidden="true" /></span>{label}</li>)}</ul>
              </motion.div>
            </AnimatePresence>
            <div className={styles.channelDemo} role="img" aria-label={channel === 0 ? "Sample WhatsApp chat: the AI agent shares order tracking, then passes an address change to the team" : "Sample website chat on a Shopify product page: the AI agent confirms size M is in stock, gives the return policy and points to Add to cart"}>
              {channel === 0 ? <WhatsAppPhone key="wa" lines={ORDER_CHAT} /> : <WebsiteChat key="web" />}
            </div>
          </div>
          <p className={base.sampleNote}>Example conversations for illustration.</p>
          {liveChat && <div className={styles.tryLive}>
            <span><ChatCircleDots size={22} weight="fill" aria-hidden="true" /></span>
            <p><strong>Try it yourself.</strong> The chat bubble on this page runs on the same AI agent. Ask it anything.</p>
            <button type="button" onClick={() => openLiveChat("channels")}>Open the chat <ArrowRight size={16} weight="bold" aria-hidden="true" /></button>
          </div>}
        </div>
      </section>

      {/* Flows + abandoned checkout */}
      <section id="flows" className={styles.flowSection}>
        <div className={base.sectionHead}>
          <p className={base.eyebrow}>Flows included</p>
          <h2>The messages every order needs, ready on day one.</h2>
          <p>Switch them on from your Shopify store. When a shopper writes back, the agent replies.</p>
        </div>
        <ul className={styles.flowGrid}>
          {flows.map((flow) => {
            const Icon = flow.icon;
            return <li key={flow.title}>
              <span><Icon size={22} weight="duotone" aria-hidden="true" /></span>
              <h3>{flow.title}</h3>
              <p>{flow.text}</p>
            </li>;
          })}
        </ul>
        <div className={styles.recovery}>
          <div className={styles.recoveryCopy}>
            <p className={base.eyebrow}>Abandoned checkout</p>
            <h3>Left at 11:40 pm. <span>Ordered by 11:44.</span></h3>
            <ol className={styles.timeline}>
              {RECOVERY_STEPS.map(([time, Icon, label], i) => <li key={time} className={i === RECOVERY_STEPS.length - 1 ? styles.timelineWin : i === 3 ? styles.timelineAgent : ""}>
                <small>{time}</small>
                <span className={styles.timelineDot}><Icon size={16} weight="bold" aria-hidden="true" /></span>
                <strong>{label}</strong>
              </li>)}
            </ol>
            <p className={styles.lostLine}><X size={14} weight="bold" aria-hidden="true" />Without the agent: no reply till morning. Sale lost.</p>
          </div>
          <RecoveryChat />
        </div>
      </section>

      {/* Team control */}
      <section className={styles.controlSection}>
        <div className={styles.controlGrid}>
          <div className={styles.controlCopy}>
            <p className={base.eyebrow}>You stay in control</p>
            <h2>Your team is one tap away.</h2>
            <ul className={styles.chipGrid}>
              <li><span><Tray size={20} weight="duotone" aria-hidden="true" /></span>One inbox</li>
              <li><span><Sparkle size={20} weight="duotone" aria-hidden="true" /></span>AI summary on handoff</li>
              <li><span><UserSwitch size={20} weight="duotone" aria-hidden="true" /></span>Take over anytime</li>
            </ul>
          </div>
          <InboxMock />
        </div>
      </section>

      {/* Guardrails */}
      <section className={styles.guardSection}>
        <div className={styles.guardGrid}>
          <div>
            <span className={wa.highlightIcon}><ShieldCheck size={26} weight="duotone" aria-hidden="true" /></span>
            <p className={base.eyebrow}>Guardrails</p>
            <h2>Built not to make things up.</h2>
            <p>Always on. Your agent never:</p>
          </div>
          <ul className={styles.guardList} tabIndex={0} aria-label="Guardrails">{guardrails.map((rule) => <li key={rule.text} className={rule.never ? styles.guardNever : styles.guardAlways}><span>{rule.never ? <X size={16} weight="bold" aria-label="Never" /> : <Check size={16} weight="bold" aria-label="Always" />}</span>{rule.text}</li>)}</ul>
        </div>
      </section>

      {/* Setup */}
      <section id="how-it-works" className={base.trialSection}>
        <div className={base.sectionHead}>
          <p className={base.eyebrowLight}>Done with you</p>
          <h2>You sign up. We set it up with you.</h2>
        </div>
        <div className={styles.setupCall}>
          <span><Headset size={26} weight="duotone" aria-hidden="true" /></span>
          <p><strong>A free 1:1 setup call after signup.</strong> Our team connects your WhatsApp number and trains your agent with you, live.</p>
        </div>
        <ol className={`${base.trialTimeline} ${styles.stepFlow}`}>
          {steps.map((step, index) => {
            const Icon = step.icon;
            return <motion.li key={step.day} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: index * 0.1 }}>
              <span className={`${base.trialIcon} ${wa.greenIcon}`}><Icon size={22} weight="duotone" /></span>
              <small>{step.day}</small>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </motion.li>;
          })}
        </ol>
        <p className={wa.setupNote}>Meta business verification and template approvals apply. We guide you through both.</p>
      </section>

      {/* Pricing */}
      <section id="pricing" className={wa.pricingSection}>
        <div className={wa.pricingCopy}>
          <p className={base.eyebrow}>Pricing</p>
          <h2>Try it free. Then half price.</h2>
          <p>One AI agent for WhatsApp and your Shopify store, with your team one tap away.</p>
          <p className={wa.pricingShield}><ShieldCheck size={22} weight="fill" aria-hidden="true" />Powered by the official WhatsApp Business API.</p>
        </div>
        <div className={`${wa.priceCard} ${styles.priceCardSlim}`}>
          <div className={`${wa.priceTop} ${styles.priceTopFit}`}><span>AI agent for <ShopifyLogo /></span><b>WhatsApp + website</b></div>
          <p className={styles.offerTag}><Lightning size={14} weight="fill" aria-hidden="true" />Special offer · 50% off</p>
          <p className={wa.trialLine}>14 days free, then</p>
          <p className={`${wa.price} ${styles.priceFit}`}><del className={styles.oldPrice} aria-label="Regular price ₹1,999">₹1,999</del>₹999<span>/month</span></p>
          <a href={SIGNUP_URL} className={`${base.trialButton} ${wa.greenButton}`} onClick={() => cta("pricing")}>Start 14-day free trial <ArrowRight size={17} weight="bold" aria-hidden="true" /></a>
          <ul className={styles.priceList}>{included.map((item, i) => <li key={i}><Check size={16} weight="bold" aria-hidden="true" />{item}</li>)}</ul>
          <p className={wa.billingNote}><strong>A clear view of your bill.</strong> ₹999/month covers the platform. WhatsApp messaging charges are billed separately; taxes and usage rates are explained before activation.</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={base.faqSection}>
        <div className={base.sectionHead}><p className={base.eyebrow}>FAQ</p><h2>A few things you might be asking.</h2></div>
        <div className={base.faqList}>
          {faqs.map(([question, answer]) => <details key={question} onToggle={(event) => { if (event.currentTarget.open) trackEvent("faq_opened", { product: "ai_agent", question }); }}>
            <summary>{question}<CaretDown size={18} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}
        </div>
      </section>

      {/* Sign-up */}
      <section id="get-started" className={`${base.finalSection} ${wa.finalSection}`}>
        <div className={base.finalInner}>
          <div className={base.finalCopy}>
            <p className={base.eyebrowLight}>Start today</p>
            <h2>Put an AI agent on your Shopify store. Free for 14 days.</h2>
            <ul>
              <li><CheckCircle size={20} weight="fill" aria-hidden="true" />WhatsApp and website chat included</li>
              <li><CheckCircle size={20} weight="fill" aria-hidden="true" />Free 1:1 call to set up your agent and WhatsApp</li>
              <li><CheckCircle size={20} weight="fill" aria-hidden="true" />Test it on your own questions before any customer sees it</li>
              <li><CheckCircle size={20} weight="fill" aria-hidden="true" />Your team can take over any chat</li>
              <li><CheckCircle size={20} weight="fill" aria-hidden="true" /><span><del className={styles.oldPriceInline}>₹1,999</del> ₹999/month after the trial · 50% off</span></li>
            </ul>
            <a href={SIGNUP_URL} className={`${base.trialButton} ${wa.greenButton} ${styles.finalTrial}`} onClick={() => cta("final")}>Start 14-day free trial <ArrowRight size={17} weight="bold" aria-hidden="true" /></a>
            <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className={styles.demoLink} onClick={() => trackEvent("cta_clicked", { location: "final", product: "ai_agent", cta: "book_demo" })}>
              <CalendarBlank size={18} weight="duotone" aria-hidden="true" />Prefer to see it first? Book a demo <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
          <div className={wa.formCard}>
            {submission === "success"
              ? <div className={wa.success} role="status">
                <span><Check size={34} weight="bold" aria-hidden="true" /></span>
                <h3>Thanks, we’ll call you.</h3>
                <p>Our team will call you on the number you shared to answer your questions.</p>
                <a href="#features" className={base.leakLink}>Explore what the agent does <ArrowRight size={16} aria-hidden="true" /></a>
              </div>
              : <form onSubmit={submit}>
                <h3>Questions before you sign up?</h3>
                <p className={wa.formSub}>Share your details and our team will call you.</p>
                <div className={wa.formGrid}>
                  <label>Your name<input name="name" autoComplete="name" placeholder="Aanya Sharma" maxLength={120} required /></label>
                  <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@yourbrand.com" maxLength={254} required /></label>
                </div>
                <div className={wa.formGrid}>
                  <label>WhatsApp number<span className={wa.phoneField}><span>+91</span><input name="whatsapp" type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9" placeholder="9876543210" maxLength={10} required /></span></label>
                  <label>Shopify store URL<input name="storeUrl" autoComplete="url" placeholder="yourbrand.com" maxLength={500} required /></label>
                </div>
                {submission === "error" && <p className={wa.formError} role="alert">{error}</p>}
                <button type="submit" className={`${base.trialButton} ${styles.formButton}`} disabled={submission === "sending"}>{submission === "sending" ? "Sending…" : "Request a call"}<ArrowRight size={17} weight="bold" aria-hidden="true" /></button>
                <small className={wa.formLegal}>By submitting, you agree to be contacted about onboarding. WhatsApp messaging charges are extra.</small>
              </form>}
          </div>
        </div>
      </section>
    </main>

    <SiteFooter />
    <div className={`${wa.mobileBar} ${styles.mobileBarFit} ${showBar ? wa.mobileBarVisible : ""}`} aria-hidden={!showBar}>
      <span><strong>14 days free</strong><small>+ free 1:1 setup call</small></span>
      <a href={SIGNUP_URL} onClick={() => cta("mobile_sticky")}>Start free trial <ArrowRight size={16} aria-hidden="true" /></a>
    </div>
  </div>;
}
