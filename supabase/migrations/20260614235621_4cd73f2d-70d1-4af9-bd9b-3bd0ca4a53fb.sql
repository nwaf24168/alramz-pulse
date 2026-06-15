
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM (
  'system_admin','nps_after_year','maintenance','customer_service',
  'social_media','nps_new','delivery'
);

CREATE TYPE public.perm_action AS ENUM ('view','create','edit','delete','upload','export');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name_ar TEXT,
  full_name_en TEXT,
  zendesk_assignee_name TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  theme_preference TEXT NOT NULL DEFAULT 'light',
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles read for authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles read for authenticated" ON public.user_roles FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_system_admin(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'system_admin')
$$;

-- ============ PERMISSIONS ============
CREATE TABLE public.permissions_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT UNIQUE NOT NULL,
  resource_type TEXT NOT NULL,
  resource_label_ar TEXT NOT NULL,
  parent_resource TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.permissions_catalog TO authenticated;
GRANT ALL ON public.permissions_catalog TO service_role;
ALTER TABLE public.permissions_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "catalog read" ON public.permissions_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "catalog admin write" ON public.permissions_catalog FOR ALL TO authenticated
  USING (public.is_system_admin(auth.uid())) WITH CHECK (public.is_system_admin(auth.uid()));

CREATE TABLE public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_key TEXT NOT NULL,
  action public.perm_action NOT NULL,
  allowed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, resource_key, action)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.permissions TO authenticated;
GRANT ALL ON public.permissions TO service_role;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perm read self or admin" ON public.permissions FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_system_admin(auth.uid()));
CREATE POLICY "perm admin write" ON public.permissions FOR ALL TO authenticated
  USING (public.is_system_admin(auth.uid())) WITH CHECK (public.is_system_admin(auth.uid()));

-- ============ ROLES TABLE (templates) ============
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  label_ar TEXT NOT NULL,
  default_permissions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roles TO authenticated;
GRANT ALL ON public.roles TO service_role;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "roles read" ON public.roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "roles admin write" ON public.roles FOR ALL TO authenticated
  USING (public.is_system_admin(auth.uid())) WITH CHECK (public.is_system_admin(auth.uid()));

-- ============ PROJECTS ============
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  city TEXT,
  district TEXT,
  project_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "projects read" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "projects admin write" ON public.projects FOR ALL TO authenticated
  USING (public.is_system_admin(auth.uid())) WITH CHECK (public.is_system_admin(auth.uid()));

-- ============ CALL LOGS ============
CREATE TABLE public.call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id TEXT NOT NULL,
  call_time TIMESTAMPTZ NOT NULL,
  from_number TEXT,
  to_party TEXT,
  direction TEXT,
  status TEXT,
  ringing TEXT,
  talking TEXT,
  ringing_seconds INTEGER,
  talking_seconds INTEGER,
  cost NUMERIC,
  call_activity_details TEXT,
  sentiment TEXT,
  summary TEXT,
  transcription TEXT,
  agent_name TEXT,
  answered BOOLEAN,
  is_inbound BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(call_id, call_time)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.call_logs TO authenticated;
GRANT ALL ON public.call_logs TO service_role;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "calls read" ON public.call_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "calls write" ON public.call_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ NPS AFTER YEAR ============
CREATE TABLE public.nps_after_year_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_type TEXT,
  unit_number TEXT,
  customer_number TEXT,
  response_channel TEXT,
  employee TEXT,
  whatsapp_resent TEXT,
  last_response_update TIMESTAMPTZ,
  nps_score INTEGER,
  finishing_quality INTEGER,
  csat_maintenance_speed INTEGER,
  contact_ease INTEGER,
  csat_facilities INTEGER,
  improvement_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(customer_number, unit_number, project_type, last_response_update)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nps_after_year_responses TO authenticated;
GRANT ALL ON public.nps_after_year_responses TO service_role;
ALTER TABLE public.nps_after_year_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nps_ay r" ON public.nps_after_year_responses FOR SELECT TO authenticated USING (true);
CREATE POLICY "nps_ay w" ON public.nps_after_year_responses FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.nps_after_year_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project TEXT, customer_name TEXT, customer_number TEXT,
  issue TEXT, notes TEXT, update_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nps_after_year_issues TO authenticated;
GRANT ALL ON public.nps_after_year_issues TO service_role;
ALTER TABLE public.nps_after_year_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nps_ay_iss r" ON public.nps_after_year_issues FOR SELECT TO authenticated USING (true);
CREATE POLICY "nps_ay_iss w" ON public.nps_after_year_issues FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ NPS NEW ============
CREATE TABLE public.nps_new_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_type TEXT,
  unit_number TEXT,
  customer_number TEXT,
  response_channel TEXT,
  employee TEXT,
  nps_score INTEGER,
  csat_delivery INTEGER,
  csat_maintenance INTEGER,
  comfort_notes TEXT,
  last_response_update TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(customer_number, unit_number, project_type, last_response_update)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nps_new_responses TO authenticated;
GRANT ALL ON public.nps_new_responses TO service_role;
ALTER TABLE public.nps_new_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nps_new r" ON public.nps_new_responses FOR SELECT TO authenticated USING (true);
CREATE POLICY "nps_new w" ON public.nps_new_responses FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.nps_new_delivered_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_name TEXT, building_number TEXT, apartment_number TEXT,
  customer_number TEXT, delivery_month TEXT, rating INTEGER, update_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(customer_number, project_name, apartment_number, building_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nps_new_delivered_units TO authenticated;
GRANT ALL ON public.nps_new_delivered_units TO service_role;
ALTER TABLE public.nps_new_delivered_units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deliv r" ON public.nps_new_delivered_units FOR SELECT TO authenticated USING (true);
CREATE POLICY "deliv w" ON public.nps_new_delivered_units FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.nps_new_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project TEXT, customer_name TEXT, customer_number TEXT,
  issue TEXT, notes TEXT, update_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nps_new_issues TO authenticated;
GRANT ALL ON public.nps_new_issues TO service_role;
ALTER TABLE public.nps_new_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nps_new_iss r" ON public.nps_new_issues FOR SELECT TO authenticated USING (true);
CREATE POLICY "nps_new_iss w" ON public.nps_new_issues FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ MAINTENANCE ============
CREATE TABLE public.maintenance_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT UNIQUE NOT NULL,
  category TEXT, subcategory TEXT, type TEXT,
  unit_name TEXT, building_name TEXT, community_name TEXT,
  district_name TEXT, city_name TEXT,
  creation_dt TIMESTAMPTZ, scheduled_dt TIMESTAMPTZ, assigned_dt TIMESTAMPTZ,
  start_dt TIMESTAMPTZ, closed_dt TIMESTAMPTZ,
  requested_by TEXT, requested_mobile TEXT, requested_role TEXT,
  assigned_by TEXT, status TEXT, assigned_professional TEXT,
  service_rating NUMERIC, cancelled_by TEXT, cancellation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.maintenance_tickets TO authenticated;
GRANT ALL ON public.maintenance_tickets TO service_role;
ALTER TABLE public.maintenance_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "maint r" ON public.maintenance_tickets FOR SELECT TO authenticated USING (true);
CREATE POLICY "maint w" ON public.maintenance_tickets FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ ZENDESK ============
CREATE TABLE public.zendesk_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT UNIQUE NOT NULL,
  subject TEXT,
  assignee_name TEXT,
  requester_name TEXT,
  flag_tickets INTEGER DEFAULT 0,
  flag_solved INTEGER DEFAULT 0,
  flag_unsolved INTEGER DEFAULT 0,
  flag_new INTEGER DEFAULT 0,
  flag_open INTEGER DEFAULT 0,
  flag_pending INTEGER DEFAULT 0,
  flag_onhold INTEGER DEFAULT 0,
  flag_reassigned INTEGER DEFAULT 0,
  flag_reopened INTEGER DEFAULT 0,
  flag_unreplied INTEGER DEFAULT 0,
  first_reply_hrs NUMERIC,
  full_resolution_hrs NUMERIC,
  satisfaction_score NUMERIC,
  derived_status TEXT,
  ticket_category TEXT,
  ticket_category_source TEXT,
  ticket_category_confidence INTEGER,
  raw JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zendesk_tickets TO authenticated;
GRANT ALL ON public.zendesk_tickets TO service_role;
ALTER TABLE public.zendesk_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "zen r" ON public.zendesk_tickets FOR SELECT TO authenticated USING (true);
CREATE POLICY "zen w" ON public.zendesk_tickets FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ MANUAL ENTRIES ============
CREATE TABLE public.manual_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_key TEXT NOT NULL,
  value NUMERIC NOT NULL,
  date DATE NOT NULL,
  project TEXT,
  employee TEXT,
  entered_by UUID REFERENCES auth.users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.manual_entries TO authenticated;
GRANT ALL ON public.manual_entries TO service_role;
ALTER TABLE public.manual_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "man r" ON public.manual_entries FOR SELECT TO authenticated USING (true);
CREATE POLICY "man w" ON public.manual_entries FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ UPLOADS / AUDIT / SCHEDULED ============
CREATE TABLE public.uploads_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT, file_hash TEXT, target_table TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  rows_total INTEGER, rows_inserted INTEGER, rows_updated INTEGER, rows_skipped_duplicates INTEGER,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.uploads_log TO authenticated;
GRANT ALL ON public.uploads_log TO service_role;
ALTER TABLE public.uploads_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "upl r" ON public.uploads_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "upl w" ON public.uploads_log FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT, resource TEXT, resource_id TEXT,
  payload_diff JSONB, ip TEXT, user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "aud r" ON public.audit_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "aud w" ON public.audit_log FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.scheduled_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, prompt_template TEXT,
  frequency TEXT, time_of_day TIME, day_of_week INTEGER,
  recipients_emails TEXT[],
  last_run_at TIMESTAMPTZ, next_run_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scheduled_reports TO authenticated;
GRANT ALL ON public.scheduled_reports TO service_role;
ALTER TABLE public.scheduled_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sch r" ON public.scheduled_reports FOR SELECT TO authenticated USING (true);
CREATE POLICY "sch w" ON public.scheduled_reports FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============ AUTO PROFILE TRIGGER ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name_ar, full_name_en, zendesk_assignee_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'full_name_ar',
    NEW.raw_user_meta_data->>'full_name_en',
    NEW.raw_user_meta_data->>'zendesk_assignee_name'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ SEED PERMISSIONS CATALOG ============
INSERT INTO public.permissions_catalog (resource_key, resource_type, resource_label_ar) VALUES
  ('page:dashboard','page','لوحة القيادة'),
  ('page:ai_chat','page','المحادثة الذكية'),
  ('page:call_center','page','مركز الاتصالات'),
  ('page:nps_after_year','page','NPS — بعد عام'),
  ('page:nps_new','page','NPS — عملاء جدد'),
  ('page:maintenance','page','طلبات الصيانة'),
  ('page:zendesk','page','تذاكر Zendesk'),
  ('page:reports','page','التقارير'),
  ('page:audit_log','page','التنبيهات'),
  ('page:settings','page','الإعدادات')
ON CONFLICT (resource_key) DO NOTHING;

-- ============ SEED PROJECTS ============
INSERT INTO public.projects (name_ar, project_type) VALUES
  ('رمز المعالي','شقق'),
  ('رمز 45','شقق'),
  ('سديم فلل','فلل'),
  ('يسر فيليج','فلل'),
  ('رمز الرائد 2','شقق'),
  ('ربوة الرمز','شقق'),
  ('واجهة الرمز','شقق')
ON CONFLICT DO NOTHING;

-- ============ SEED ROLES ============
INSERT INTO public.roles (name, label_ar) VALUES
  ('system_admin','مدير النظام'),
  ('nps_after_year','NPS بعد سنة + الصيانة'),
  ('customer_service','خدمة العملاء'),
  ('social_media','السوشل ميديا'),
  ('nps_new','NPS الجدد + التسليم')
ON CONFLICT (name) DO NOTHING;
