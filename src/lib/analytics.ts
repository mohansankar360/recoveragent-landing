import { trackOpenAIBooking } from "./openai-pixel";
import { trackMetaEvent, trackMetaPageView } from "./meta-pixel";
import { trackClarityEvent } from "./clarity";

export type AnalyticsEvent =
  | "hero_demo_click"
  | "hero_book_demo_clicked"
  | "hero_video_play"
  | "cta_clicked"
  | "call_sample_played"
  | "call_sample_completed"
  | "integration_viewed"
  | "calculator_started"
  | "calculator_completed"
  | "calculator_cta_clicked"
  | "workflow_step_clicked"
  | "ai_demo_played"
  | "pricing_viewed"
  | "faq_opened"
  | "lead_form_started"
  | "lead_form_step1_completed"
  | "lead_form_submitted"
  | "demo_form_started"
  | "demo_form_submitted"
  | "demo_scheduled"
  | "demo_time_requested"
  | "sticky_cta_clicked"
  | "exit_intent_shown"
  | "exit_intent_cta_clicked"
  | "live_demo_started"
  | "live_demo_connected"
  | "live_demo_ended"
  | "live_demo_failed";

type EventProperties = Record<string, string | number | boolean | undefined>;

/**
 * Analytics abstraction. Wire to your provider (GA4, Mixpanel, etc.) here.
 */
export function trackEvent(
  event: AnalyticsEvent,
  properties?: EventProperties
): void {
  if (typeof window === "undefined") return;

  // eslint-disable-next-line no-console
  console.debug("[analytics]", event, properties);

  if (event === "demo_scheduled") {
    const id = properties?.event_id;
    trackOpenAIBooking(typeof id === "string" ? id : undefined);
  }
  trackMetaEvent(event, properties);
  trackClarityEvent(event);
}

export function trackPageView(path: string): void {
  if (typeof window === "undefined") return;
  // eslint-disable-next-line no-console
  console.debug("[analytics] page_view", path);

  trackMetaPageView(path);
}
