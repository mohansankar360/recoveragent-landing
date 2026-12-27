import { isSameOrigin, parseLiveDemoSessionRequest } from "@/lib/live-demo";

/**
 * Starts a live call with the AI sales agent. The visitor has just saved their number in the
 * hero form; this asks the Livekit platform for a room and a one-call token. The platform
 * secret never leaves the server, and the platform enforces per-phone, per-IP and daily caps.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ ok: false, error: "forbidden" }, { status: 403 });
  }
  const apiUrl = process.env.LIVE_DEMO_API_URL?.trim().replace(/\/$/, "");
  const secret = process.env.LIVE_DEMO_SECRET?.trim();
  if (!apiUrl || !secret) {
    return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const visitor = parseLiveDemoSessionRequest(body);
  if (!visitor) return Response.json({ ok: false, error: "invalid" }, { status: 400 });

  try {
    const upstream = await fetch(`${apiUrl}/public/web-demo/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Web-Demo-Secret": secret },
      body: JSON.stringify({
        name: visitor.name,
        phone: visitor.whatsapp,
        lead_id: visitor.leadId,
        store_url: visitor.storeUrl,
        client_ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (upstream.status === 429) return Response.json({ ok: false, error: "limit" }, { status: 429 });
    if (!upstream.ok) {
      console.error("[live-demo] session failed", upstream.status);
      return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
    }
    const session = (await upstream.json()) as { livekit_url?: string; access_token?: string; max_seconds?: number; session_id?: string };
    if (!session.livekit_url || !session.access_token) {
      console.error("[live-demo] session response incomplete");
      return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
    }
    return Response.json({
      ok: true,
      url: session.livekit_url,
      token: session.access_token,
      maxSeconds: session.max_seconds ?? 300,
    });
  } catch (error) {
    console.error("[live-demo] session error", error);
    return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
}
