import { CAL_BOOKING_FIELDS, CAL_EVENT_LINK, DEMO_URL } from "./constants";

export { CAL_EVENT_LINK };

export interface DemoFormData {
  goal?: string;
  name: string;
  whatsapp: string;
  email: string;
  storeUrl: string;
  storePlatform: string;
  platformVerification?: "manual" | "detected";
  monthlyOrders: string;
  preferredLanguage: string;
}

export const DEMO_GOAL_LABELS: Record<string, string> = {
  cod: "Confirm COD orders",
  checkout: "Recover abandoned checkouts",
  ndr: "Reduce failed deliveries",
};

export function demoGoalLabel(value: string): string {
  return value.split(",").map((goal) => DEMO_GOAL_LABELS[goal]).filter(Boolean).join(", ");
}

export function isValidDemoGoal(value: string): boolean {
  const goals = value.split(",");
  return goals.length > 0 && new Set(goals).size === goals.length && goals.every((goal) => Object.prototype.hasOwnProperty.call(DEMO_GOAL_LABELS, goal));
}

export const DEMO_LANGUAGE_OPTIONS = [
  { value: "english", label: "English" },
  { value: "english-or-hindi", label: "English or Hindi" },
  { value: "hindi-only", label: "Hindi only" },
  { value: "tamil", label: "Tamil" },
] as const;

export const MONTHLY_ORDERS_OPTIONS = [
  { value: "0-500", label: "Under 500" },
  { value: "500-2000", label: "500 to 1,999" },
  { value: "2000-5000", label: "2,000 to 4,999" },
  { value: "5000-10000", label: "5,000 to 9,999" },
  { value: "10000-plus", label: "10,000 +" },
] as const;

/**
 * INR value sent with the Meta Lead event, so Meta can tell small stores from
 * the ones we want. Under 500 is the WhatsApp plan; the rest are the voice
 * plan a store of that size would usually take. Tune these to real close rates.
 */
const META_LEAD_VALUE_BY_MONTHLY_ORDERS: Record<string, number> = {
  "0-500": 999,
  "500-2000": 2499,
  "2000-5000": 4999,
  "5000-10000": 9999,
  "10000-plus": 9999,
};

export function metaLeadValue(monthlyOrders: string | undefined): number {
  return (monthlyOrders && META_LEAD_VALUE_BY_MONTHLY_ORDERS[monthlyOrders]) || 999;
}

export const STORE_PLATFORM_OPTIONS = [
  { value: "shopify", label: "Shopify" },
  { value: "woocommerce", label: "WooCommerce" },
  { value: "other", label: "Other platform" },
] as const;

export const UNSUPPORTED_PLATFORM_MESSAGE =
  "Sorry, Recover Agent is built only for Shopify and WooCommerce stores.";

const MONTHLY_ORDERS_VALUE_SET = new Set(
  MONTHLY_ORDERS_OPTIONS.map((option) => option.value)
);

const STORE_PLATFORM_VALUE_SET = new Set<string>(
  STORE_PLATFORM_OPTIONS.map((option) => option.value)
);

export function demoLanguageLabel(value: string): string {
  return DEMO_LANGUAGE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function monthlyOrdersLabel(value: string): string {
  return MONTHLY_ORDERS_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function storePlatformLabel(value: string): string {
  return STORE_PLATFORM_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function isValidMonthlyOrders(value: string): boolean {
  return MONTHLY_ORDERS_VALUE_SET.has(value as (typeof MONTHLY_ORDERS_OPTIONS)[number]["value"]);
}

export function isValidStorePlatform(value: string): boolean {
  return STORE_PLATFORM_VALUE_SET.has(value);
}

export function qualifiesForDemoCalendar(
  data: Pick<DemoFormData, "monthlyOrders" | "storePlatform">
): boolean {
  return (
    isValidMonthlyOrders(data.monthlyOrders) &&
    data.monthlyOrders !== "0-500" &&
    (data.storePlatform === "shopify" || data.storePlatform === "woocommerce")
  );
}

export function getDisqualificationMessage(
  data: Pick<DemoFormData, "monthlyOrders" | "storePlatform">
): string | null {
  const lowVolume = data.monthlyOrders === "0-500";
  const unsupportedPlatform = data.storePlatform === "other";

  if (lowVolume && unsupportedPlatform) {
    return UNSUPPORTED_PLATFORM_MESSAGE;
  }

  if (lowVolume) {
    return "Live demos are for stores doing 500+ orders per month. We can still set you up with our WhatsApp API service — our team will call you soon to see how we can help you reduce your RTO.";
  }

  if (unsupportedPlatform) {
    return UNSUPPORTED_PLATFORM_MESSAGE;
  }

  return null;
}

export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(0, 10);
  return `+91${digits}`;
}

/**
 * Reduces what a visitor types or pastes into the +91 field ("+91 98765 43210",
 * "919876543210", "09876543210") to the 10-digit national number. Runs on every
 * keystroke, so the input must not cap its length at 10 characters.
 */
export function parseIndianMobileInput(raw: string): string {
  let digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
  return digits.slice(0, 10);
}

const STORE_URL_PLACEHOLDERS = new Set(["to be shared on call"]);

/** Prepends https:// when the user enters a bare domain. */
export function normalizeStoreUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || STORE_URL_PLACEHOLDERS.has(trimmed.toLowerCase())) return trimmed;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const STORE_HOSTNAME_PATTERN =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const STORE_URL_INVALID_MESSAGE =
  "Enter a valid store URL (e.g. yourstore.com)";

export function getStoreUrlValidationError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Store URL is required";

  if (STORE_URL_PLACEHOLDERS.has(trimmed.toLowerCase())) return undefined;

  if (/\s/.test(trimmed)) {
    return "Store URL cannot contain spaces";
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizeStoreUrl(trimmed));
  } catch {
    return STORE_URL_INVALID_MESSAGE;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return STORE_URL_INVALID_MESSAGE;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname.includes(".") ||
    !STORE_HOSTNAME_PATTERN.test(hostname)
  ) {
    return STORE_URL_INVALID_MESSAGE;
  }

  const labels = hostname.split(".");
  const tld = labels[labels.length - 1];
  if (
    labels.some((label) => label.length === 0) ||
    tld.length < 2 ||
    !/^[a-z]{2,63}$/i.test(tld)
  ) {
    return STORE_URL_INVALID_MESSAGE;
  }

  return undefined;
}

/** Lighter checks while typing; full validation runs on submit. */
export function getStoreUrlInlineError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/\s/.test(trimmed)) return "Store URL cannot contain spaces";
  if (!trimmed.includes(".")) return undefined;
  return getStoreUrlValidationError(value);
}

export function isValidStoreUrl(value: string): boolean {
  return getStoreUrlValidationError(value) === undefined;
}

/** Build Cal.com link with booking fields prefilled from the demo form. */
export function buildDemoBookingUrl(data: DemoFormData): string {
  const params = new URLSearchParams();
  const name = data.name.trim();
  const phone = normalizeWhatsAppNumber(data.whatsapp);
  const email = data.email.trim();
  const storeUrl = data.storeUrl.trim();
  const monthlyOrders = monthlyOrdersLabel(data.monthlyOrders);
  const preferredLanguage = demoLanguageLabel(data.preferredLanguage);
  const storePlatform = storePlatformLabel(data.storePlatform);

  params.set("name", name);
  params.set("email", email);
  params.set("attendeePhoneNumber", phone);
  params.set(CAL_BOOKING_FIELDS.websiteUrl, storeUrl);
  params.set(CAL_BOOKING_FIELDS.preferredLanguage, preferredLanguage);
  params.set(CAL_BOOKING_FIELDS.storePlatform, storePlatform);
  params.set("notes", `Monthly orders: ${monthlyOrders}${data.goal ? `\nPriorities: ${demoGoalLabel(data.goal)}` : ""}`);
  params.set("metadata[storeUrl]", storeUrl);
  params.set("metadata[monthlyOrders]", monthlyOrders);
  params.set("metadata[preferredLanguage]", preferredLanguage);
  params.set("metadata[storePlatform]", storePlatform);
  params.set("metadata[email]", email);

  return `${DEMO_URL}?${params.toString()}`;
}

/** Prefill values for the embedded Cal.com booker (same fields as the external link). */
export function buildDemoEmbedConfig(
  data: DemoFormData
): Record<string, string> {
  const name = data.name.trim();
  const phone = normalizeWhatsAppNumber(data.whatsapp);
  const email = data.email.trim();
  const storeUrl = data.storeUrl.trim();
  const monthlyOrders = monthlyOrdersLabel(data.monthlyOrders);
  const preferredLanguage = demoLanguageLabel(data.preferredLanguage);
  const storePlatform = storePlatformLabel(data.storePlatform);

  return {
    name,
    email,
    attendeePhoneNumber: phone,
    [CAL_BOOKING_FIELDS.websiteUrl]: storeUrl,
    [CAL_BOOKING_FIELDS.preferredLanguage]: preferredLanguage,
    [CAL_BOOKING_FIELDS.storePlatform]: storePlatform,
    notes: `Monthly orders: ${monthlyOrders}${data.goal ? `\nPriorities: ${demoGoalLabel(data.goal)}` : ""}`,
    "metadata[storeUrl]": storeUrl,
    "metadata[monthlyOrders]": monthlyOrders,
    "metadata[preferredLanguage]": preferredLanguage,
    "metadata[storePlatform]": storePlatform,
    "metadata[email]": email,
  };
}
