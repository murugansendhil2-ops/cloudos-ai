-- ============================================================================
-- CloudOS AI — Bundled Schema + Seeds (self-host, portable PostgreSQL)
-- ============================================================================
-- This is a single, idempotent file. It creates the four core tables, indexes,
-- RLS policies, an updated_at trigger, and seeds realistic demo data.
-- Safe to re-run: every object uses IF NOT EXISTS / DROP IF EXISTS guards,
-- and every seed row is guarded by an EXISTS check.
--
-- Apply with:
--   psql "$DATABASE_URL" -f db/schema.sql
-- or, via the installer:
--   ./install.sh
-- ============================================================================

-- ---- tables -----------------------------------------------------------------

CREATE TABLE IF NOT EXISTS deployments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  framework text NOT NULL DEFAULT 'docker',
  type text NOT NULL DEFAULT 'web',
  source text NOT NULL DEFAULT 'github',
  repo_url text,
  branch text NOT NULL DEFAULT 'main',
  status text NOT NULL DEFAULT 'draft',
  environment text NOT NULL DEFAULT 'production',
  domain text,
  port integer,
  image text,
  memory_limit_mb integer NOT NULL DEFAULT 512,
  cpu_limit numeric NOT NULL DEFAULT 0.5,
  replicas integer NOT NULL DEFAULT 1,
  health text NOT NULL DEFAULT 'unknown',
  last_deployed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'postgres',
  status text NOT NULL DEFAULT 'provisioning',
  version text NOT NULL DEFAULT '16',
  connection_url text,
  storage_gb integer NOT NULL DEFAULT 10,
  memory_limit_mb integer NOT NULL DEFAULT 512,
  attached_deployment_id uuid REFERENCES deployments(id) ON DELETE SET NULL,
  health text NOT NULL DEFAULT 'unknown',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deployment_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deployment_id uuid NOT NULL REFERENCES deployments(id) ON DELETE CASCADE,
  level text NOT NULL DEFAULT 'info',
  message text NOT NULL,
  stream text NOT NULL DEFAULT 'runtime',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deployment_id uuid REFERENCES deployments(id) ON DELETE SET NULL,
  intent text NOT NULL DEFAULT 'diagnose',
  prompt text NOT NULL,
  plan text,
  status text NOT NULL DEFAULT 'proposed',
  result text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---- indexes ----------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_deployments_status   ON deployments(status);
CREATE INDEX IF NOT EXISTS idx_deployments_framework ON deployments(framework);
CREATE INDEX IF NOT EXISTS idx_deployments_type     ON deployments(type);
CREATE INDEX IF NOT EXISTS idx_services_status      ON services(status);
CREATE INDEX IF NOT EXISTS idx_services_kind        ON services(kind);
CREATE INDEX IF NOT EXISTS idx_deployment_logs_deploy_created ON deployment_logs(deployment_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_actions_deployment ON ai_actions(deployment_id);
CREATE INDEX IF NOT EXISTS idx_ai_actions_status    ON ai_actions(status);

-- ---- row level security -----------------------------------------------------
-- Local-mode, single-tenant platform: the dashboard anon key reads/writes its
-- own shared data. USING (true) is intentional and documented as such.

ALTER TABLE deployments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_deployments" ON deployments;
CREATE POLICY "anon_select_deployments" ON deployments FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_deployments" ON deployments;
CREATE POLICY "anon_insert_deployments" ON deployments FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_deployments" ON deployments;
CREATE POLICY "anon_update_deployments" ON deployments FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_deployments" ON deployments;
CREATE POLICY "anon_delete_deployments" ON deployments FOR DELETE
  TO anon, authenticated USING (true);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_services" ON services;
CREATE POLICY "anon_select_services" ON services FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_services" ON services;
CREATE POLICY "anon_insert_services" ON services FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_services" ON services;
CREATE POLICY "anon_update_services" ON services FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_services" ON services;
CREATE POLICY "anon_delete_services" ON services FOR DELETE
  TO anon, authenticated USING (true);

ALTER TABLE deployment_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_deployment_logs" ON deployment_logs;
CREATE POLICY "anon_select_deployment_logs" ON deployment_logs FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_deployment_logs" ON deployment_logs;
CREATE POLICY "anon_insert_deployment_logs" ON deployment_logs FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_deployment_logs" ON deployment_logs;
CREATE POLICY "anon_update_deployment_logs" ON deployment_logs FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_deployment_logs" ON deployment_logs;
CREATE POLICY "anon_delete_deployment_logs" ON deployment_logs FOR DELETE
  TO anon, authenticated USING (true);

ALTER TABLE ai_actions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_select_ai_actions" ON ai_actions;
CREATE POLICY "anon_select_ai_actions" ON ai_actions FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_ai_actions" ON ai_actions;
CREATE POLICY "anon_insert_ai_actions" ON ai_actions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_ai_actions" ON ai_actions;
CREATE POLICY "anon_update_ai_actions" ON ai_actions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_ai_actions" ON ai_actions;
CREATE POLICY "anon_delete_ai_actions" ON ai_actions FOR DELETE
  TO anon, authenticated USING (true);

-- ---- updated_at trigger -----------------------------------------------------

CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_deployments_updated ON deployments;
CREATE TRIGGER trg_deployments_updated BEFORE UPDATE ON deployments
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS trg_services_updated ON services;
CREATE TRIGGER trg_services_updated BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS trg_ai_actions_updated ON ai_actions;
CREATE TRIGGER trg_ai_actions_updated BEFORE UPDATE ON ai_actions
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

-- ---- seeds (guarded, idempotent) -------------------------------------------

INSERT INTO deployments (name, framework, type, source, repo_url, branch, status, environment, domain, port, image, memory_limit_mb, cpu_limit, replicas, health, last_deployed_at)
SELECT 'Marketing Site', 'nextjs', 'web', 'github', 'https://github.com/cloudos/marketing', 'main', 'running', 'production', 'marketing.cloudos.local', 3000, 'cloudos/marketing:latest', 512, 0.5, 2, 'healthy', now() - interval '3 hours'
WHERE NOT EXISTS (SELECT 1 FROM deployments WHERE name = 'Marketing Site');

INSERT INTO deployments (name, framework, type, source, repo_url, branch, status, environment, domain, port, image, memory_limit_mb, cpu_limit, replicas, health, last_deployed_at)
SELECT 'Orders API', 'fastapi', 'api', 'github', 'https://github.com/cloudos/orders-api', 'main', 'running', 'production', 'api.cloudos.local', 8000, 'cloudos/orders-api:latest', 1024, 1.0, 3, 'healthy', now() - interval '1 hour'
WHERE NOT EXISTS (SELECT 1 FROM deployments WHERE name = 'Orders API');

INSERT INTO deployments (name, framework, type, source, repo_url, branch, status, environment, domain, port, image, memory_limit_mb, cpu_limit, replicas, health, last_deployed_at)
SELECT 'Image Worker', 'node', 'worker', 'github', 'https://github.com/cloudos/image-worker', 'main', 'running', 'production', NULL, NULL, 'cloudos/image-worker:latest', 2048, 1.5, 2, 'degraded', now() - interval '20 minutes'
WHERE NOT EXISTS (SELECT 1 FROM deployments WHERE name = 'Image Worker');

INSERT INTO deployments (name, framework, type, source, repo_url, branch, status, environment, domain, port, image, memory_limit_mb, cpu_limit, replicas, health)
SELECT 'Sentiment Model', 'python', 'ai_model', 'github', 'https://github.com/cloudos/sentiment-model', 'main', 'building', 'staging', NULL, 8500, 'cloudos/sentiment:build', 4096, 2.0, 1, 'unknown'
WHERE NOT EXISTS (SELECT 1 FROM deployments WHERE name = 'Sentiment Model');

INSERT INTO deployments (name, framework, type, source, repo_url, branch, status, environment, domain, port, image, memory_limit_mb, cpu_limit, replicas, health)
SELECT 'Analytics Cron', 'go', 'cron', 'github', 'https://github.com/cloudos/analytics-cron', 'main', 'queued', 'production', NULL, NULL, 'cloudos/analytics-cron:latest', 256, 0.25, 1, 'unknown'
WHERE NOT EXISTS (SELECT 1 FROM deployments WHERE name = 'Analytics Cron');

INSERT INTO services (name, kind, status, version, connection_url, storage_gb, memory_limit_mb, health)
SELECT 'Primary Postgres', 'postgres', 'running', '16', 'postgres://postgres:5432/primary', 40, 1024, 'healthy'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Primary Postgres');

INSERT INTO services (name, kind, status, version, connection_url, storage_gb, memory_limit_mb, health)
SELECT 'Cache Redis', 'redis', 'running', '7', 'redis://redis:6379', 2, 256, 'healthy'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Cache Redis');

INSERT INTO services (name, kind, status, version, connection_url, storage_gb, memory_limit_mb, health)
SELECT 'Events Kafka', 'kafka', 'running', '3.7', 'kafka://kafka:9092', 50, 2048, 'degraded'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Events Kafka');

INSERT INTO ai_actions (intent, prompt, plan, status, result)
SELECT 'diagnose', 'Why is the Image Worker degraded?', 'Inspect container memory usage and restart policy. Worker exceeded 2GB RAM during image processing batch.', 'completed', 'Increased memory_limit_mb to 2048 and enabled auto-restart. Health recovered to running.'
WHERE NOT EXISTS (SELECT 1 FROM ai_actions WHERE prompt = 'Why is the Image Worker degraded?');

INSERT INTO ai_actions (intent, prompt, plan, status)
SELECT 'generate_config', 'Generate a Dockerfile for the Orders API', 'Detected FastAPI + requirements.txt. Proposed Python 3.12-slim base, pip install, uvicorn entrypoint, expose 8000.', 'proposed'
WHERE NOT EXISTS (SELECT 1 FROM ai_actions WHERE prompt = 'Generate a Dockerfile for the Orders API');

-- ---- done -------------------------------------------------------------------
