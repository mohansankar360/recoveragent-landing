import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle, PhoneCall } from "@phosphor-icons/react/dist/ssr";
import { LeadsResults } from "@/components/landing/LeadsResults";
import { RecoveryAudioPlayer } from "@/components/landing/RecoveryAudioPlayer";
import { LeadsJourney } from "@/components/landing/LeadsJourney";
import { LeadsMobileCTA } from "@/components/landing/LeadsMobileCTA";
import { ExampleReviews } from "@/components/landing/ExampleReviews";
import { LeadCaptureForm } from "@/components/landing/LeadCaptureForm";
import { LeadsHeaderTrialButton, LeadsTrialLink } from "@/components/landing/LeadsTrialLink";
import { ShopifyLogo, WooCommerceLogo } from "@/components/landing/PlatformLogos";
import { SITE_NAME } from "@/lib/site-metadata";
import { siteUrl } from "@/lib/site-url";
import styles from "../checkout-recovery/leads/page.module.css";
import offer from "./offer.module.css";

export const metadata: Metadata = {
  title: `AI Voice Agent for COD, Carts & NDR — ${SITE_NAME}`,
  description: "AI calls and WhatsApp follow-ups to confirm COD orders, recover abandoned checkouts and follow up on failed deliveries.",
  alternates: { canonical: `${siteUrl}/leads` },
  robots: { index: false, follow: false },
};

export default function LeadsPage() {
  return <main className={`${styles.page} ${styles.leadsPage}`}>
    <header className={styles.header}><div className={styles.wrap}>
      <Link href="/" aria-label="RecoverAgent home"><Image src="/recover-agent-logo-transparent.png" width={152} height={76} alt="RecoverAgent" className={styles.logo} priority /></Link>
      <LeadsHeaderTrialButton className={styles.headerButton} />
    </div></header>

    <section className={styles.hero}><div className={`${styles.wrap} ${styles.heroGrid}`}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>FOR INDIAN D2C BRANDS · 500+ ORDERS / MONTH</p>
        <h1>Confirm COD orders and recover more sales with AI calls.</h1>
        <p className={styles.lead}>Follow up on COD orders, abandoned checkouts and failed deliveries with AI calls and WhatsApp.</p>
        <div className={styles.compatibility}><span>Works with</span><span className={styles.platformBadge}><ShopifyLogo size={18} /> Shopify</span><span className={styles.platformBadge}><WooCommerceLogo size={13} /><span className={styles.srOnly}>WooCommerce</span></span></div>
        <div className={styles.heroNote}><CheckCircle size={19} weight="fill" aria-hidden /><span>14-day free trial available · AI calls in six Indian languages</span></div>
      </div>
      <div id="book" className={styles.form}>
        <LeadCaptureForm idPrefix="voice-leads" initialGoal="cod" allowManualPlatform checkoutCallback bookCalendar />
        <LeadsTrialLink className={styles.trialAlt} />
      </div>
      <div className={styles.mobilePlatforms}><span>Works with</span><span className={styles.platformBadge}><ShopifyLogo size={18} /> Shopify</span><span className={styles.platformBadge}><WooCommerceLogo size={13} /><span className={styles.srOnly}>WooCommerce</span></span><span>AI calls in six Indian languages</span></div>
    </div></section>

    <section className={styles.audioSection}><div className={`${styles.wrap} ${styles.audioGrid}`}>
      <div><p className={styles.eyebrow}>HEAR THE AI IN ACTION</p><h2>One call can stop an unwanted order.</h2><p>Listen to a real Hindi COD confirmation call. The buyer says they didn’t place the order, so it was held before shipping.</p></div>
      <div className={styles.call}><div className={styles.callLabel}><PhoneCall size={19} weight="fill" aria-hidden /> REAL COD CONFIRMATION CALL</div><p><strong>Listen to the call</strong> · Hindi</p><RecoveryAudioPlayer src="/audio/COD_hindi.mp4" label="COD confirmation call" /><p>Outcome: Buyer denied the order · Held before shipping</p></div>
    </div></section>

    <LeadsResults />

    <LeadsJourney />

    <ExampleReviews variant="voice" />

    <section className={offer.section} aria-labelledby="trial-offer-title"><div className={offer.panel}>
      <div className={offer.intro}>
        <p className={offer.eyebrow}>14-DAY FREE TRIAL</p>
        <h2 id="trial-offer-title">See what your store can recover.</h2>
        <p className={offer.description}>Pick a time for a demo. We’ll walk through your workflows and help you get started.</p>
        <ul className={offer.benefits}>
          <li><CheckCircle size={19} weight="fill" aria-hidden /> Multilingual AI voice calling</li>
          <li><CheckCircle size={19} weight="fill" aria-hidden /> Order updates and notifications</li>
          <li><CheckCircle size={19} weight="fill" aria-hidden /> AI agent on WhatsApp &amp; web chat</li>
        </ul>
      </div>
      <div className={offer.pricing}>
        <span>STARTER · AFTER YOUR FREE TRIAL</span>
        <p className={offer.amount}><strong>₹2,499</strong> / month</p>
        <p className={offer.allowance}>300 workflows included · then ₹5 per additional workflow</p>
        <p className={offer.note}>AI calling for abandoned checkout recovery is available on Growth.</p>
        <a href="#book" className={offer.cta}>Book a demo <ArrowRight size={18} aria-hidden /></a>
        <small>14-day free trial available for stores with 500+ monthly orders.</small>
      </div>
    </div></section>

    <LeadsMobileCTA split />
    <footer className={`${styles.wrap} ${styles.footer}`}><span>© {new Date().getFullYear()} RecoverAgent</span><a href="mailto:hello@recoveragent.ai">hello@recoveragent.ai</a><Link href="/policies/privacy-and-policy">Privacy policy</Link></footer>
  </main>;
}
