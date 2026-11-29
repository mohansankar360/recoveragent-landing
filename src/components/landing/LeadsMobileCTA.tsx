"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { trackEvent } from "@/lib/analytics";
import styles from "./LeadsMobileCTA.module.css";

const SIGNUP_URL = "https://dashboard.recoveragent.ai/signup";

export function LeadsMobileCTA({ split = false }: { split?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [reviewsVisible, setReviewsVisible] = useState(false);

  useEffect(() => {
    const form = document.getElementById("book");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    }, { threshold: 0 });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = ["examples-title", "leads-results-title"]
      .map((id) => document.getElementById(id)?.closest("section"))
      .filter((section): section is HTMLElement => section instanceof HTMLElement);
    const visibleSections = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting ? visibleSections.add(entry.target) : visibleSections.delete(entry.target));
      setReviewsVisible(visibleSections.size > 0);
    }, { threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const show = visible && !reviewsVisible;

  if (split) return <div className={`${styles.bar} ${styles.split}`} data-visible={show || undefined}>
    <a href={SIGNUP_URL} className={styles.secondary} tabIndex={show ? 0 : -1} onClick={() => trackEvent("cta_clicked", { cta: "sign_up", source: "leads_mobile_sticky" })}>
      Start free trial
    </a>
    <a href="#book" tabIndex={show ? 0 : -1} onClick={() => trackEvent("sticky_cta_clicked", { cta: "book_demo", source: "leads_mobile" })}>
      Book a demo <ArrowRight size={17} aria-hidden />
    </a>
  </div>;

  return <div className={styles.bar} data-visible={show || undefined}>
    <a href="#book" tabIndex={show ? 0 : -1} onClick={() => trackEvent("sticky_cta_clicked", { source: "leads_mobile" })}>
      Request a call <ArrowRight size={17} aria-hidden />
    </a>
  </div>;
}
