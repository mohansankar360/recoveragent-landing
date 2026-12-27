import { forwardLeadToCrm } from "@/lib/crm-forward";
import { buildLiveDemoCrmRequest, isValidWebhookSignature, parseLiveDemoAnalysis } from "@/lib/live-demo";

/**
 * Post-call webhook from the Livekit platform. When a website call ends it sends what the
 * visitor said (qualification answers, interest, best time to call). This saves it onto the
 * lead the hero form created. Unsigned or badly signed requests are refused.
 */
export async function POST(request: Request) {
  const secret = process.env.LIVE_DEMO_WEBHOOK_SECRET?.trim();
  if (!secret) return Response.json({ ok: false, error: "not configured" }, { status: 503 });

  const raw = await request.text();
  if (!isValidWebhookSignature(raw, request.headers.get("x-webhook-signature"), secret)) {
    return Response.json({ ok: false, error: "invalid signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  const outcome = parseLiveDemoAnalysis(body);
  // Not a website demo call (or no usable number): acknowledge so the platform does not retry.
  if (!outcome) return Response.json({ ok: true, skipped: true });

  const forwarded = await forwardLeadToCrm(
    "live-demo-analysis",
    (companyId) => buildLiveDemoCrmRequest(outcome, companyId),
    { type: "live_demo_call", ...outcome }
  );
  if (!forwarded.ok) {
    return Response.json({ ok: false, error: forwarded.error }, { status: forwarded.status });
  }
  return Response.json({ ok: true });
}
