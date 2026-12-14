-- Applied 2026-12-14 to the RecoverAgent dashboard database (migration lead_followup_fill_partial_website_leads).
--
-- The website now saves a lead in three steps (number, name, store URL). The CRM
-- ignores later steps because a repeat "create" with the same phone is treated as a
-- duplicate. This makes repeat *partial* website saves fill in the missing details.
-- It never touches completed leads, and only replaces the placeholder name.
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
 RETURN result;
END;
$function$;
