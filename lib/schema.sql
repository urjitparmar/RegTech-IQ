CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE regulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT,
  jurisdiction TEXT NOT NULL, -- 'US', 'UK', 'EU', 'SG', 'AU'
  regulator TEXT NOT NULL, -- 'SEC', 'FCA', 'ECB', 'MAS', 'APRA'
  risk_level TEXT NOT NULL, -- 'HIGH', 'MEDIUM', 'LOW'
  category TEXT, -- 'Banking', 'AML', 'Capital', 'Conduct', 'Crypto'
  effective_date DATE,
  published_date TIMESTAMPTZ DEFAULT NOW(),
  source_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE compliance_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id uuid REFERENCES regulations(id),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to TEXT,
  status TEXT DEFAULT 'PENDING', -- 'PENDING', 'IN_PROGRESS', 'DONE', 'OVERDUE'
  due_date DATE,
  priority TEXT DEFAULT 'MEDIUM',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id uuid REFERENCES regulations(id),
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  severity TEXT, -- 'HIGH', 'MEDIUM', 'LOW'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT,
  version INTEGER DEFAULT 1,
  status TEXT DEFAULT 'DRAFT',
  last_updated TIMESTAMPTZ DEFAULT NOW()
);
