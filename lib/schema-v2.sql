CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT DEFAULT 'starter',
  jurisdictions TEXT[] DEFAULT '{}',
  sectors TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  department TEXT,
  business_unit TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS business_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  head_user_id uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS data_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  source_type TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  last_fetched_at TIMESTAMPTZ,
  fetch_interval_hours INTEGER DEFAULT 4,
  is_active BOOLEAN DEFAULT TRUE,
  items_fetched_total INTEGER DEFAULT 0
);

ALTER TABLE regulations
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS data_source_id uuid REFERENCES data_sources(id),
  ADD COLUMN IF NOT EXISTS manual_review_required BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS ingested_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE compliance_tasks
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;

ALTER TABLE alerts
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;

ALTER TABLE policies
  ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;

CREATE TABLE IF NOT EXISTS regulatory_obligations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id uuid REFERENCES regulations(id) ON DELETE CASCADE,
  obligation_text TEXT NOT NULL,
  obligation_type TEXT,
  deadline_type TEXT,
  affected_functions TEXT[] DEFAULT '{}',
  extracted_by_ai BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS regulation_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id uuid REFERENCES regulations(id),
  business_unit_id uuid REFERENCES business_units(id),
  organization_id uuid REFERENCES organizations(id),
  relevance_score INTEGER DEFAULT 0,
  mapped_by TEXT DEFAULT 'ai',
  notes TEXT
);

CREATE TABLE IF NOT EXISTS compliance_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES compliance_tasks(id),
  organization_id uuid REFERENCES organizations(id),
  uploaded_by uuid REFERENCES auth.users(id),
  file_name TEXT,
  file_url TEXT,
  evidence_type TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attestations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES compliance_tasks(id),
  organization_id uuid REFERENCES organizations(id),
  attested_by uuid REFERENCES auth.users(id),
  attestation_statement TEXT NOT NULL,
  attested_at TIMESTAMPTZ DEFAULT NOW(),
  digital_signature TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id),
  user_id uuid REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id uuid,
  metadata JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS regulation_cross_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id_a uuid REFERENCES regulations(id),
  regulation_id_b uuid REFERENCES regulations(id),
  relationship_type TEXT,
  similarity_score FLOAT,
  ai_explanation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.current_organization_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT organization_id
  FROM public.organization_members
  WHERE user_id = auth.uid()
  ORDER BY created_at ASC
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.current_organization_role(target_org uuid)
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT role
  FROM public.organization_members
  WHERE user_id = auth.uid()
    AND organization_id = target_org
  LIMIT 1
$$;

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulatory_obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulation_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE attestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE regulation_cross_references ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS organizations_isolation_select ON organizations;
CREATE POLICY organizations_isolation_select ON organizations
  FOR SELECT
  USING (id = public.current_organization_id());

DROP POLICY IF EXISTS organizations_isolation_update ON organizations;
CREATE POLICY organizations_isolation_update ON organizations
  FOR UPDATE
  USING (id = public.current_organization_id())
  WITH CHECK (id = public.current_organization_id());

DROP POLICY IF EXISTS organization_members_isolation ON organization_members;
CREATE POLICY organization_members_isolation ON organization_members
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS business_units_isolation ON business_units;
CREATE POLICY business_units_isolation ON business_units
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS regulations_org_isolation ON regulations;
CREATE POLICY regulations_org_isolation ON regulations
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS compliance_tasks_org_isolation ON compliance_tasks;
CREATE POLICY compliance_tasks_org_isolation ON compliance_tasks
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS alerts_org_isolation ON alerts;
CREATE POLICY alerts_org_isolation ON alerts
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS policies_org_isolation ON policies;
CREATE POLICY policies_org_isolation ON policies
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS regulation_mappings_org_isolation ON regulation_mappings;
CREATE POLICY regulation_mappings_org_isolation ON regulation_mappings
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS compliance_evidence_org_isolation ON compliance_evidence;
CREATE POLICY compliance_evidence_org_isolation ON compliance_evidence
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS audit_logs_org_isolation ON audit_logs;
CREATE POLICY audit_logs_org_isolation ON audit_logs
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS attestations_org_isolation ON attestations;
CREATE POLICY attestations_org_isolation ON attestations
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS attestations_cco_only ON attestations;
CREATE POLICY attestations_cco_only ON attestations
  FOR SELECT
  USING (
    public.current_organization_role(attestations.organization_id) IN ('cco', 'legal')
  );

DROP POLICY IF EXISTS regulatory_obligations_org_isolation ON regulatory_obligations;
CREATE POLICY regulatory_obligations_org_isolation ON regulatory_obligations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM regulations
      WHERE regulations.id = regulatory_obligations.regulation_id
        AND regulations.organization_id = public.current_organization_id()
    )
  );

DROP POLICY IF EXISTS regulation_cross_references_org_isolation ON regulation_cross_references;
CREATE POLICY regulation_cross_references_org_isolation ON regulation_cross_references
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM regulations
      WHERE regulations.id = regulation_cross_references.regulation_id_a
        AND regulations.organization_id = public.current_organization_id()
    )
  );

DROP POLICY IF EXISTS data_sources_read_authenticated ON data_sources;
CREATE POLICY data_sources_read_authenticated ON data_sources
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_regulations_jurisdiction ON regulations(jurisdiction);
CREATE INDEX IF NOT EXISTS idx_regulations_risk_level ON regulations(risk_level);
CREATE INDEX IF NOT EXISTS idx_regulations_published ON regulations(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_regulations_org ON regulations(organization_id, published_date DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON compliance_tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_org ON compliance_tasks(organization_id, due_date);
CREATE INDEX IF NOT EXISTS idx_alerts_org_unread ON alerts(organization_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_org ON audit_logs(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_regulation_mappings_org ON regulation_mappings(organization_id, business_unit_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user ON organization_members(user_id, organization_id);

INSERT INTO data_sources (name, jurisdiction, source_type, url, fetch_interval_hours, is_active)
VALUES
  ('SEC EDGAR', 'US', 'rss', 'https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent&type=&dateb=&owner=include&count=40&search_text=&output=atom', 4, TRUE),
  ('FCA News', 'UK', 'rss', 'https://www.fca.org.uk/news/rss.xml', 4, TRUE),
  ('ECB Press', 'EU', 'rss', 'https://www.ecb.europa.eu/rss/press.html', 4, TRUE),
  ('ESMA News', 'EU', 'rss', 'https://www.esma.europa.eu/press-news/esma-news/rss', 4, TRUE),
  ('CFTC Press Releases', 'US', 'rss', 'https://www.cftc.gov/rss/pressreleases.xml', 4, TRUE),
  ('FINRA Rules and Guidance', 'US', 'rss', 'https://www.finra.org/rules-guidance/rss', 4, TRUE)
ON CONFLICT (url) DO NOTHING;

CREATE TABLE IF NOT EXISTS organization_notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  daily_digest_enabled BOOLEAN DEFAULT TRUE,
  daily_digest_time TEXT DEFAULT '08:00',
  urgent_alerts_enabled BOOLEAN DEFAULT TRUE,
  task_reminders_enabled BOOLEAN DEFAULT TRUE,
  task_reminder_days INTEGER DEFAULT 2,
  slack_webhook_url TEXT,
  slack_channel_scope TEXT DEFAULT 'HIGH',
  in_app_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id)
);

CREATE TABLE IF NOT EXISTS compliance_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id),
  regulation_id uuid REFERENCES regulations(id),
  cost_type TEXT,
  amount_usd DECIMAL(12,2),
  hours_spent DECIMAL(8,2),
  hourly_rate DECIMAL(8,2) DEFAULT 150.00,
  description TEXT,
  recorded_by uuid REFERENCES auth.users(id),
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE VIEW compliance_cost_summary AS
SELECT 
  organization_id,
  SUM(amount_usd + (hours_spent * hourly_rate)) as total_cost_usd,
  SUM(hours_spent) as total_hours,
  COUNT(DISTINCT regulation_id) as regulations_costed,
  DATE_TRUNC('month', recorded_at) as month
FROM compliance_costs
GROUP BY organization_id, month;

ALTER TABLE organization_notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_costs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notification_settings_org_isolation ON organization_notification_settings;
CREATE POLICY notification_settings_org_isolation ON organization_notification_settings
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

DROP POLICY IF EXISTS compliance_costs_org_isolation ON compliance_costs;
CREATE POLICY compliance_costs_org_isolation ON compliance_costs
  FOR ALL
  USING (organization_id = public.current_organization_id())
  WITH CHECK (organization_id = public.current_organization_id());

CREATE INDEX IF NOT EXISTS idx_costs_org_recorded ON compliance_costs(organization_id, recorded_at DESC);
