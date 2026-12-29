import { buildPartialLeadPayload, isValidPartialLead, parseLeadEngagement, UNNAMED_LEAD } from "@/lib/demo-lead";
import { buildDashboardPartialLeadRequest } from "@/lib/demo-crm";
import { forwardLeadToCrm } from "@/lib/crm-forward";
import { readMetaBrowserIds, sendMetaServerEvent } from "@/lib/meta-conversions-api";

/**
 * Step 1 of the demo form (name, WhatsApp, store URL). Saved before the visitor sees
 * step 2 so a drop-off can still be followed up. The full submit to
 * /api/demo-lead later updates the same CRM contact, matched by phone.
 * A Meta Lead is sent only for the last step of the three-step form, which adds a
 * metaEventId to say the visitor has finished.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (!isValidPartialLead(body)) {
    return Response.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }

  const payload = buildPartialLeadPayload(
    body,
    parseLeadEngagement((body as { engagement?: unknown }).engagement)
  );
  const forwarded = await forwardLeadToCrm(
    "demo-lead-partial",
    (companyId) => buildDashboardPartialLeadRequest(payload, companyId),
    { ...payload, formStatus: "partial" }
  );
  if (!forwarded.ok) {
    return Response.json({ ok: false, error: forwarded.error }, { status: forwarded.status });
  }

  const { metaEventId, storePlatform } = body as { metaEventId?: unknown; storePlatform?: unknown };
  // The hero form finishes with a store URL; the voice-AI panel finishes with a name and a Shopify "Yes".
  const finished = Boolean(payload.storeUrl) || storePlatform === "shopify";
  if (typeof metaEventId === "string" && metaEventId.trim() && finished && payload.name !== UNNAMED_LEAD) {
    await sendMetaServerEvent({
      eventName: "Lead",
      eventId: metaEventId.trim().slice(0, 100),
      eventSourceUrl: request.headers.get("referer") ?? undefined,
      clientIpAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      clientUserAgent: request.headers.get("user-agent") ?? undefined,
      phone: payload.phone,
      firstName: payload.name.split(/\s+/)[0],
      ...readMetaBrowserIds(request, body),
      customData: { content_name: "demo_booking" },
    });
  }

  return Response.json({
    ok: true,
    ...(forwarded.receipt ? { leadId: forwarded.receipt.id, duplicate: forwarded.receipt.duplicate } : {}),
  });
}
