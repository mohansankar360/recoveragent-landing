import { createHmac, timingSafeEqual } from "node:crypto";

/** Server-only helpers for the live AI-agent call on the website. */

export interface LiveDemoSessionRequest {
  whatsapp: string;
  name: string;
  storeUrl?: string;
  leadId?: string;
  product?: "ai-agent";
}

export function parseLiveDemoSessionRequest(body: unknown): LiveDemoSessionRequest | null {
  if (!body || typeof body !== "object") return null;
  const { whatsapp, name, storeUrl, leadId, product } = body as Record<string, unknown>;
  if (typeof whatsapp !== "string" || !/^[6-9]\d{9}$/.test(whatsapp)) return null;
  if (typeof name !== "string" || name.trim().length < 2) return null;
  return {
    whatsapp,
    name: name.trim().slice(0, 80),
    ...(typeof storeUrl === "string" && storeUrl.trim() ? { storeUrl: storeUrl.trim().slice(0, 200) } : {}),
    ...(typeof leadId === "string" && leadId.trim() ? { leadId: leadId.trim().slice(0, 64) } : {}),
    ...(product === "ai-agent" ? { product } : {}),
  };
}

/** Browser calls must come from this site. Server-to-server callers send no Origin and never reach this route. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The Livekit worker signs the raw body with HMAC-SHA256 and sends it as a hex X-Webhook-Signature. */
export function isValidWebhookSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const given = Buffer.from(signature.trim(), "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const INTEREST_LABEL: Record<string, string> = { hot: "Hot", warm: "Warm", cold: "Cold", not_interested: "Not interested" };
const CHALLENGE_LABEL: Record<string, string> = {
  abandoned_checkout: "Abandoned checkouts",
  cod_verification: "COD verification",
  ndr_delivery: "Failed deliveries (NDR)",
  support_chat: "Customer support and chat",
  other: "Other",
};

function text(value: unknown, max = 600): string | undefined {
  if (typeof value === "string") return value.trim() ? value.trim().slice(0, max) : undefined;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return undefined;
}

function yesNo(value: unknown): string | undefined {
  if (value === true || /^(yes|true)$/i.test(String(value))) return "Yes";
  if (value === false || /^(no|false)$/i.test(String(value))) return "No";
  return undefined;
}

export interface LiveDemoOutcome {
  sessionId: string;
  phone: string;
  name: string;
  leadId?: string;
  contact: Record<string, string>;
}

/**
 * Reads the post-call analysis webhook from the Livekit platform. The qualification answers
 * come from the demo assistant's analysis preset (see docs/live-demo-agent-setup.md); a call
 * where nobody answered anything still records that the visitor joined.
 */
export function parseLiveDemoAnalysis(body: unknown): LiveDemoOutcome | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;
  if (data.event !== "post_call_analysis" || typeof data.session_id !== "string") return null;
  const vars = data.call_variables && typeof data.call_variables === "object" ? (data.call_variables as Record<string, unknown>) : {};
  const phone = text(vars.customer_phone, 20);
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) return null;
  const results = data.results && typeof data.results === "object" ? (data.results as Record<string, unknown>) : {};

  const interest = text(results.interest_level)?.toLowerCase().replace(/[\s-]+/g, "_");
  const challenge = text(results.main_challenge)?.toLowerCase().replace(/[\s-]+/g, "_");
  const contact: Record<string, string> = {
    live_demo_status: Object.keys(results).length ? "Spoke with AI agent" : "Joined, no answers captured",
    live_demo_session: data.session_id,
  };
  const set = (key: string, value: string | undefined) => { if (value) contact[key] = value; };
  set("live_demo_summary", text(results.summary, 900));
  set("live_demo_interest", interest ? INTEREST_LABEL[interest] ?? text(results.interest_level, 40) : undefined);
  set("live_demo_challenge", challenge ? CHALLENGE_LABEL[challenge] ?? text(results.main_challenge, 80) : undefined);
  set("live_demo_name", text(results.caller_name, 80));
  set("live_demo_best_time", text(results.best_time_to_call, 80));
  set("live_demo_decision_maker", yesNo(results.decision_maker));
  set("live_demo_wants_call", yesNo(results.wants_human_call));
  set("live_demo_cod_share", text(results.cod_share, 40));
  set("live_demo_orders", text(results.monthly_orders, 40));
  set("live_demo_platform", text(results.store_platform, 40));

  return {
    sessionId: data.session_id,
    phone,
    name: text(vars.customer_name, 80) ?? "Website visitor",
    leadId: text(vars.lead_id, 64),
    contact,
  };
}

/**
 * A repeat "create" for the same phone is a duplicate in the CRM. The live-demo-call form is
 * merged into the existing lead by the SQL in docs/lead-followup-live-demo-call.sql.
 */
export function buildLiveDemoCrmRequest(outcome: LiveDemoOutcome, companyId: string) {
  return {
    company_id: companyId,
    action: "create",
    lead: {
      full_name: outcome.name,
      phone: outcome.phone,
      source: "Website",
      received_at: new Date().toISOString(),
      contact: { whatsapp: outcome.phone, ...outcome.contact },
      attribution: { form: "live-demo-call", website: "recover-agent-landing" },
      landing_form: outcome,
    },
  };
}
