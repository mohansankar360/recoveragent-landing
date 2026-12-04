import Image from "next/image";
import type { ReactNode } from "react";
import {
  CalendarCheck,
  CheckCircle,
  MapPin,
  PhoneCall,
  Prohibit,
  ShoppingCart,
  Storefront,
  Truck,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import { CASE_STUDY } from "@/lib/case-study";
import styles from "./FeaturePanels.module.css";

function Wave() {
  return (
    <div className={styles.wave} aria-hidden>
      {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ height: `${28 + ((i * 37) % 62)}%` }} />)}
    </div>
  );
}

function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.card}>
      <span className={styles.cardLabel}>{label}</span>
      {children}
    </div>
  );
}

const panels = [
  {
    tone: "blue",
    photo: { src: "/images/features/cod.webp", alt: "A store owner packing orders while checking a call on his phone" },
    icon: PhoneCall,
    title: "Confirm every COD order before it ships",
    description: "The AI agent calls the buyer, confirms the order and address, and flags orders nobody wants.",
    cards: (
      <>
        <Card label="NEW COD ORDER">
          <div className={styles.rowHead}><strong>#1042 · ₹1,299</strong><span className={styles.pill}>Cash on delivery</span></div>
          <p className={styles.muted}>Aarav S. · Pune 411014</p>
          <div className={styles.line}><span /><span /></div>
          <div className={styles.statusWarn}><WarningCircle size={15} weight="fill" aria-hidden /> Awaiting confirmation</div>
        </Card>
        <Card label="AI CALL · HINDI">
          <div className={styles.callTop}><span className={styles.avatar}><PhoneCall size={16} weight="fill" aria-hidden /></span><div><strong>Calling buyer</strong><small>Before dispatch</small></div></div>
          <Wave />
          <p className={styles.quote}>“Kya aapne ₹1,299 ka yeh order place kiya hai?”</p>
        </Card>
        <Card label="OUTCOME">
          <div className={styles.big}><Prohibit size={22} weight="bold" aria-hidden /> Held before shipping</div>
          <p className={styles.muted}>Buyer said they didn’t place it.</p>
          <ul className={styles.tally}>
            <li><b>{CASE_STUDY.verified}</b> confirmed</li>
            <li><b>{CASE_STUDY.cancelled}</b> cancelled</li>
            <li><b>{CASE_STUDY.escalated}</b> review</li>
          </ul>
        </Card>
      </>
    ),
  },
  {
    tone: "green",
    photo: { src: "/images/features/checkout.webp", alt: "A shopper smiling while taking a call from the store" },
    icon: Storefront,
    title: "Win back shoppers who left at checkout",
    description: "Call the buyer, answer their question and send a payment link on WhatsApp.",
    cards: (
      <>
        <Card label="ABANDONED CHECKOUT">
          <div className={styles.product}><span className={styles.thumb}><ShoppingCart size={20} aria-hidden /></span><div><strong>Cotton Polo · M</strong><small>₹899 · COD available</small></div></div>
          <div className={styles.statusWarn}><WarningCircle size={15} weight="fill" aria-hidden /> Left at payment · 12 min ago</div>
        </Card>
        <Card label="WHATSAPP FOLLOW-UP">
          <div className={styles.chat}>
            <p className={styles.in}>Is cash on delivery available?</p>
            <p className={styles.out}>Yes! Complete your order here:<br /><u>pay.store/c/8f2k</u></p>
            <p className={styles.tick}><WhatsappLogo size={13} weight="fill" aria-hidden /> Delivered · read</p>
          </div>
        </Card>
        <Card label="RESULT">
          <div className={styles.big}><CheckCircle size={22} weight="fill" aria-hidden /> Order placed</div>
          <p className={styles.muted}>₹899 · COD · confirmed on the call</p>
          <div className={styles.statusOk}><CheckCircle size={15} weight="fill" aria-hidden /> Recovered revenue</div>
        </Card>
      </>
    ),
  },
  {
    tone: "indigo",
    photo: { src: "/images/features/delivery.webp", alt: "A delivery partner handing a parcel to a smiling customer" },
    icon: Truck,
    title: "Save failed deliveries before they return",
    description: "After a missed attempt, the agent finds out what went wrong and books a re-attempt.",
    cards: (
      <>
        <Card label="COURIER UPDATE">
          <div className={styles.rowHead}><strong>Attempt 1 failed</strong></div>
          <p className={styles.muted}>Customer not available</p>
          <div className={styles.statusWarn}><Truck size={15} weight="fill" aria-hidden /> Risk of return to origin</div>
        </Card>
        <Card label="AI CALL · ENGLISH">
          <div className={styles.callTop}><span className={styles.avatar}><PhoneCall size={16} weight="fill" aria-hidden /></span><div><strong>Calling buyer</strong><small>Failed delivery</small></div></div>
          <Wave />
          <p className={styles.quote}>“When would you be home to receive it?”</p>
        </Card>
        <Card label="RE-ATTEMPT BOOKED">
          <div className={styles.big}><CalendarCheck size={22} weight="fill" aria-hidden /> Tomorrow</div>
          <p className={styles.muted}>11 am – 2 pm</p>
          <ol className={styles.timeline}>
            <li data-done>Attempt failed</li>
            <li data-done>Buyer called</li>
            <li data-done>Re-attempt scheduled</li>
          </ol>
        </Card>
      </>
    ),
  },
] as const;

export function FeaturePanels() {
  return (
    <section className={styles.section} id="features" aria-labelledby="features-title">
      <div className={styles.wrap}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>What it does</p>
          <h2 id="features-title">One AI agent. Three ways it saves you money.</h2>
          <p>Here is what your team and your buyers see at each step.</p>
        </div>
        <div className={styles.stack}>
          {panels.map(({ tone, photo, icon: Icon, title, description, cards }, index) => (
            <article key={title} className={styles.panel} data-tone={tone}>
              <div className={styles.panelHead}>
                <span className={styles.step}>{index + 1}/{panels.length}</span>
                <span className={styles.icon} aria-hidden><Icon size={22} weight="duotone" /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </div>
              <div className={styles.body}>
                <div className={styles.photo}>
                  <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 900px) 100vw, 280px" />
                </div>
                <div className={styles.cards} aria-hidden="true">{cards}</div>
              </div>
            </article>
          ))}
        </div>
        <p className={styles.note}><MapPin size={14} aria-hidden /> Illustrative product screens. Names and amounts are examples.</p>
      </div>
    </section>
  );
}
