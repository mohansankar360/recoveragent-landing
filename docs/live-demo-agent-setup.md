# Live AI-agent call: setup

The floating "Talk to our AI" button (every page except /ai-agent, which keeps the chat widget as the product demo) asks for a number, saves the lead, then starts the call. Visitors who finish the hero form (home and /ai-agent) also see "Talk to our AI agent now". Flow:
form saves the lead → mic permission → `POST /api/live-demo/session` → Livekit API `POST /api/v1/public/web-demo/session`
→ browser joins the room → call ends → platform posts post-call analysis to `/api/live-demo/analysis` → CRM.

## 1. Livekit API (branch `claude/web-demo-session`)
Env: `WEB_DEMO_SECRET`, `WEB_DEMO_ASSISTANT_ID` (asst_…), optional `WEB_DEMO_DAILY_LIMIT` (150),
`WEB_DEMO_PHONE_DAILY_LIMIT` (2), `WEB_DEMO_IP_DAILY_LIMIT` (6). Empty secret or assistant = endpoint returns 404.
Redis must be up (fails closed). Browsers need `LIVEKIT_PUBLIC_URL` as a wss:// URL.

## 2. Demo assistant (in the platform dashboard)
- Pipeline assistant, `max_duration_seconds` 180 (the site no longer promises a length; the prompt should still wrap up in about two minutes and 180 s is the hard stop), a voice, the agent worker running.
- Webhook URL `https://<site>/api/live-demo/analysis`, webhook secret = `LIVE_DEMO_WEBHOOK_SECRET`.
- Call variables available in the prompt: `customer_name`, `customer_phone`, `store_url`, `lead_id`.
- Prompt: greet by `customer_name` (the panel now asks for name and number), say it is an AI demo, the panel already asks "Is your store on Shopify?" and only lets Shopify visitors in, so just confirm it in passing. If they say it is NOT Shopify (or no store), say warmly that the product is built for Shopify brands today, offer to keep their details for when other platforms are supported, and end the call (this keeps unsuitable calls to about 20 seconds). If Shopify, ask in order: monthly orders, platform, share of COD orders,
  biggest problem (abandoned checkouts / COD verification / failed deliveries / support), whether they decide, best time
  for a call. One question at a time, short turns, never invent product facts (check claims against the Dashboard/Livekit code).
  Wrap up within about two minutes: if time is short, skip to the best-time-for-a-call question, then end the call.
- Post-call analysis fields (keys must match exactly):
  `caller_name` (text, the name they give), `summary` (text), `interest_level` (enum hot/warm/cold/not_interested), `monthly_orders` (text),
  `store_platform` (text: shopify / woocommerce / other / none; this is how non-Shopify leads are told apart in the CRM), `cod_share` (text), `main_challenge` (enum abandoned_checkout/cod_verification/ndr_delivery/support_chat/other),
  `decision_maker` (boolean), `wants_human_call` (boolean), `best_time_to_call` (text).

## 3. CRM
Apply `docs/lead-followup-live-demo-call.sql` (see its header). It merges `live_demo_*` fields onto the lead, adds a
timeline entry per call and a "Call back" task for Hot leads.

## 4. Site env
`LIVE_DEMO_API_URL`, `LIVE_DEMO_SECRET`, `LIVE_DEMO_WEBHOOK_SECRET` (see `.env.example`). Unset = the button shows
"agent isn't available, our team will call you".
