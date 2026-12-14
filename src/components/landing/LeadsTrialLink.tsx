"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { trackEvent } from "@/lib/analytics";

export const SIGNUP_URL = "https://dashboard.recoveragent.ai/signup";

export function LeadsTrialLink({ className }: { className?: string }) {
  return (
    <p className={className}>
      Prefer to set it up yourself?{" "}
      <a href={SIGNUP_URL} onClick={() => trackEvent("cta_clicked", { cta: "sign_up", source: "leads_below_form" })}>
        Start free trial <ArrowRight size={14} weight="bold" aria-hidden />
      </a>
    </p>
  );
}

export function LeadsHeaderTrialButton({ className }: { className?: string }) {
  return (
    <a href={SIGNUP_URL} className={className} onClick={() => trackEvent("cta_clicked", { cta: "sign_up", source: "leads_header" })}>
      Start free trial <ArrowRight size={16} aria-hidden />
    </a>
  );
}
