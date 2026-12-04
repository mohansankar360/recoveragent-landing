import { buildDemoLeadPayload, isValidDemoFormData, parseLeadEngagement } from "@/lib/demo-lead";
import { readMetaBrowserIds, sendMetaServerEvent } from "@/lib/meta-conversions-api";
import { buildDashboardLeadRequest } from "@/lib/demo-crm";
import { forwardLeadToCrm } from "@/lib/crm-forward";
import { metaLeadValue } from "@/lib/demo-booking";
import { QUALIFIED_LEAD_EVENT_ID_SUFFIX } from "@/lib/meta-events";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const metaEventId = getMetaEventId(body);

  if (!isValidDemoFormData(body)) {
    return Response.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }

  // Unsupported-platform leads are intentionally not forwarded to the CRM.
  // Keep this server-side guard even though the UI blocks these submissions.
  if (body.storePlatform === "other") {
    return Response.json({ ok: true, skipped: true });
  }

  const payload = buildDemoLeadPayload(
    body,
    parseLeadEngagement((body as { engagement?: unknown }).engagement)
  );
  const forwarded = await forwardLeadToCrm(
    "demo-lead",
    (companyId) => buildDashboardLeadRequest(payload, companyId),
    payload
  );
  if (!forwarded.ok) {
    return Response.json({ ok: false, error: forwarded.error }, { status: forwarded.status });
  }
  const leadReceipt = forwarded.receipt;

  // Every lead is a Lead, valued by store size, so Meta has enough volume to
  // learn from without treating small stores as equal to big ones. 500+ stores
  // also send QualifiedLead. Must match lib/meta-pixel.ts so Meta deduplicates.
  const eventId = metaEventId ?? crypto.randomUUID();
  const metaEvent = {
    eventSourceUrl: request.headers.get("referer") ?? undefined,
    clientIpAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      undefined,
    clientUserAgent: request.headers.get("user-agent") ?? undefined,
    phone: payload.phone,
    email: payload.email,
    firstName: payload.name.split(/\s+/)[0],
    ...readMetaBrowserIds(request, body),
    customData: {
      content_name: "demo_booking",
      value: metaLeadValue(payload.monthlyOrdersValue),
      currency: "INR",
      monthly_orders: payload.monthlyOrdersValue,
      store_platform: payload.storePlatform,
      qualifies_for_calendar: payload.qualifiesForCalendar ? 1 : 0,
    },
  };
  await Promise.all([
    sendMetaServerEvent({ ...metaEvent, eventName: "Lead", eventId }),
    ...(payload.qualifiesForCalendar
      ? [
          sendMetaServerEvent({
            ...metaEvent,
            eventName: "QualifiedLead",
            eventId: eventId + QUALIFIED_LEAD_EVENT_ID_SUFFIX,
          }),
        ]
      : []),
  ]);

  return Response.json({
    ok: true,
    calBookingUrl: payload.calBookingUrl,
    ...(leadReceipt ? { leadId: leadReceipt.id, duplicate: leadReceipt.duplicate } : {}),
  });
}

function getMetaEventId(body: unknown): string | undefined {
  if (!body || typeof body !== "object" || !("metaEventId" in body)) {
    return undefined;
  }

  const metaEventId = (body as { metaEventId?: unknown }).metaEventId;
  return typeof metaEventId === "string" && metaEventId.trim().length > 0
    ? metaEventId.trim()
    : undefined;
}
