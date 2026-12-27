-- Adds the live-demo-call branch to lead_followup_command_v7 (still in the live chain as of 2026-12-22).
-- It is the repo copy of v7 (docs/lead-followup-partial-steps.sql) plus one block, so first confirm the
-- live function has not changed since:
--   select md5(pg_get_functiondef('public.lead_followup_command_v7(uuid,text,jsonb)'::regprocedure));
--   -- expected 7fc12d11e78ac89fbd14b84eca4771e7 before this change
-- UNTESTED: try it on a Supabase branch first. Without it, website call results are accepted by the
-- site but ignored by the CRM (a repeat "create" for the same phone is a duplicate).
CREATE OR REPLACE FUNCTION public.lead_followup_command_v7(_company_id uuid, _action text, _payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE result jsonb; incoming jsonb; nemail text;
BEGIN
 IF NOT lead_followup_company_enabled(_company_id) OR (NOT coalesce(auth.role()='service_role',false) AND NOT can_access_lead_followup(_company_id)) THEN
  RAISE EXCEPTION 'Lead Followup is disabled or access is denied' USING ERRCODE='42501';
 END IF;
 result:=lead_followup_command_v6(_company_id,_action,_payload);
 IF _action='create' AND coalesce((result->>'duplicate')::boolean,false)
    AND _payload->>'source'='Website' AND _payload#>>'{attribution,form}' IN ('book-demo','self-serve-signup') THEN
  SELECT coalesce(jsonb_object_agg(key,value),'{}'::jsonb) INTO incoming
  FROM jsonb_each(coalesce(_payload->'contact','{}'::jsonb))
  WHERE key IN ('whatsapp','store_url','store_platform','monthly_orders','preferred_language','product','calendar_eligible','booking_url','form_status')
    AND jsonb_typeof(value)='string' AND length(trim(value#>>'{}'))>0
    AND (key<>'store_url' OR lower(trim(value#>>'{}'))<>'to be shared on call');
  UPDATE lead_followup_leads SET contact=contact||incoming,updated_at=now()
  WHERE company_id=_company_id AND id=(result->>'id')::uuid AND incoming<>'{}'::jsonb;
  nemail:=nullif(lower(trim(_payload->>'email')),'');
  IF nemail IS NOT NULL THEN
   UPDATE lead_followup_leads l SET email=nemail,updated_at=now()
   WHERE l.company_id=_company_id AND l.id=(result->>'id')::uuid AND coalesce(l.email,'')=''
     AND NOT EXISTS(SELECT 1 FROM lead_followup_leads o WHERE o.company_id=_company_id AND o.id<>l.id AND lower(o.email)=nemail);
  END IF;
 END IF;
 -- New: later steps of a partial website form.
 IF _action='create' AND coalesce((result->>'duplicate')::boolean,false)
    AND _payload->>'source'='Website' AND _payload#>>'{attribution,form}'='book-demo-partial' THEN
  SELECT coalesce(jsonb_object_agg(key,value),'{}'::jsonb) INTO incoming
  FROM jsonb_each(coalesce(_payload->'contact','{}'::jsonb))
  WHERE key IN ('store_url','store_platform','product')
    AND jsonb_typeof(value)='string' AND length(trim(value#>>'{}'))>0;
  UPDATE lead_followup_leads SET
    full_name=CASE WHEN full_name='Website visitor' AND nullif(trim(_payload->>'full_name'),'') IS NOT NULL
                   THEN left(trim(_payload->>'full_name'),120) ELSE full_name END,
    contact=contact||incoming,
    updated_at=now()
  WHERE company_id=_company_id AND id=(result->>'id')::uuid AND contact->>'form_status' LIKE 'Partial%';
 END IF;
 -- New: result of a live call with the website AI agent (attribution.form = live-demo-call).
 IF _action='create' AND coalesce((result->>'duplicate')::boolean,false)
    AND _payload->>'source'='Website' AND _payload#>>'{attribution,form}'='live-demo-call' THEN
  SELECT coalesce(jsonb_object_agg(key,value),'{}'::jsonb) INTO incoming
  FROM jsonb_each(coalesce(_payload->'contact','{}'::jsonb))
  WHERE key IN ('live_demo_status','live_demo_session','live_demo_summary','live_demo_interest','live_demo_challenge',
                'live_demo_best_time','live_demo_name','live_demo_decision_maker','live_demo_wants_call','live_demo_cod_share',
                'live_demo_orders','live_demo_platform')
    AND jsonb_typeof(value)='string' AND length(trim(value#>>'{}'))>0;
  IF incoming<>'{}'::jsonb THEN
   UPDATE lead_followup_leads SET contact=contact||incoming,updated_at=now()
   WHERE company_id=_company_id AND id=(result->>'id')::uuid;
   -- A lead saved from the floating button has no name yet; fill it in from the call.
   UPDATE lead_followup_leads SET full_name=left(trim(incoming->>'live_demo_name'),120)
   WHERE company_id=_company_id AND id=(result->>'id')::uuid AND full_name='Website visitor' AND nullif(trim(incoming->>'live_demo_name'),'') IS NOT NULL;
   -- One timeline entry per call; a retried webhook is ignored.
   INSERT INTO lead_followup_activities(company_id,lead_id,kind,summary,data,external_event_id)
   VALUES(_company_id,(result->>'id')::uuid,'live_demo_call',
          left(coalesce(incoming->>'live_demo_summary','Spoke with the website AI agent'),500),incoming,incoming->>'live_demo_session')
   ON CONFLICT(company_id,kind,external_event_id) DO NOTHING;
   IF incoming->>'live_demo_interest'='Hot' AND NOT EXISTS(
        SELECT 1 FROM lead_followup_tasks WHERE company_id=_company_id AND lead_id=(result->>'id')::uuid
          AND status='Pending' AND action='Call back: hot lead from the website AI agent') THEN
    INSERT INTO lead_followup_tasks(company_id,lead_id,action,owner_id,due_at,source)
    VALUES(_company_id,(result->>'id')::uuid,'Call back: hot lead from the website AI agent',
           lead_followup_assign(_company_id,(result->>'id')::uuid),now(),'AI');
   END IF;
  END IF;
 END IF;
 RETURN result;
END;
$function$;
