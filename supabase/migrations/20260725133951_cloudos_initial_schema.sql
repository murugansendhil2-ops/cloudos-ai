/*
# CloudOS AI — Initial Schema

1. Purpose
   CloudOS AI is an AI-powered cloud hosting platform. This migration creates the
   core data model for managing deployments (websites, APIs, containers, AI models),
   backing services (databases, caches, queues), live deployment logs, and an audit
   trail of AI-proposed/executed DevOps actions.

2. New Tables
   - `deployments`
       Represents an application or workload that is (or will be) deployed.
       - id (uuid pk)
       - name (text, the human label e.g. "Marketing Site")
       - framework (text: nextjs, react, vue, django, fastapi, node, go, rust, python, docker, static)
       - type (text: web, api, worker, cron, static, mcp, ai_model, database)
       - source (text: github, gitlab, bitbucket, zip, local)
       - repo_url (text, nullable)
       - branch (text, default main)
       - status (text: draft, building, deploying, running, stopped, failed, queued)
       - environment (text: production, staging, preview)
       - domain (text, nullable, the assigned hostname)
       - port (int, nullable internal port)
       - image (text, nullable container image)
       - memory_limit_mb (int, default 512)
       - cpu_limit (numeric, default 0.5 cores)
       - replicas (int, default 1)
       - health (text: healthy, degraded, unhealthy, unknown)
       - last_deployed_at (timestamptz, nullable)
       - created_at / updated_at (timestamptz)

   - `services`
       Backing data services (databases, caches, queues) attached to deployments.
       - id (uuid pk)
       - name (text)
       - kind (text: postgres, mysql, mariadb, mongodb, redis, elasticsearch, clickhouse, rabbitmq, kafka)
       - status (text: running, stopped, provisioning, failed)
       - version (text, e.g. "16")
       - connection_url (text, nullable, internal connection string)
       - storage_gb (int, default 10)
       - memory_limit_mb (int, default 512)
       - attached_deployment_id (uuid, nullable fk -> deployments)
       - health (text: healthy, degraded, unhealthy, unknown)
       - created_at / updated_at

   - `deployment_logs`
       Append-only log lines emitted during builds/deployments and runtime.
       - id (uuid pk)
       - deployment_id (uuid fk -> deployments on delete cascade)
       - level (text: info, warn, error, debug, success)
       - message (text)
       - stream (text: build, deploy, runtime, ai)
       - created_at (timestamptz)

   - `ai_actions`
       Audit trail of actions the AI DevOps assistant proposed and/or executed.
       - id (uuid pk)
       - deployment_id (uuid, nullable fk -> deployments)
       - intent (text: deploy, restart, scale, rollback, diagnose, optimize, generate_config, install_service)
       - prompt (text, the natural-language request that triggered it)
       - plan (text, the AI's proposed plan)
       - status (text: proposed, approved, executing, completed, rejected, failed)
       - result (text, nullable summary of outcome)
       - created_at / updated_at

3. Indexes
   - deployments(status), deployments(framework), deployments(type)
   - services(status), services(kind)
   - deployment_logs(deployment_id, created_at)
   - ai_actions(deployment_id), ai_actions(status)

4. Security
   This is a single-tenant demo platform with no sign-in screen, so all four tables
   enable RLS and allow anon + authenticated full CRUD (the data is intentionally
   shared/public for the local-mode platform). USING (true) is documented as
   intentional for this no-auth local-mode app.

5. Notes
   - All tables use gen_random_uuid() defaults.
   - Timestamps default to now().
   - Idempotent: uses IF NOT EXISTS for tables/indexes; policies dropped before recreate.
*/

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

CREATE INDEX IF NOT EXISTS idx_deployments_status ON deployments(status);
CREATE INDEX IF NOT EXISTS idx_deployments_framework ON deployments(framework);
CREATE INDEX IF NOT EXISTS idx_deployments_type ON deployments(type);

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

CREATE INDEX IF NOT EXISTS idx_services_status ON services(status);
CREATE INDEX IF NOT EXISTS idx_services_kind ON services(kind);

CREATE TABLE IF NOT EXISTS deployment_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deployment_id uuid NOT NULL REFERENCES deployments(id) ON DELETE CASCADE,
  level text NOT NULL DEFAULT 'info',
  message text NOT NULL,
  stream text NOT NULL DEFAULT 'runtime',
  created_at timestamptz NOT NULL DEFAULT now()
);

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

CREATE INDEX IF NOT EXISTS idx_deployment_logs_deploy_created ON deployment_logs(deployment_id, created_at);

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

CREATE INDEX IF NOT EXISTS idx_ai_actions_deployment ON ai_actions(deployment_id);
CREATE INDEX IF NOT EXISTS idx_ai_actions_status ON ai_actions(status);

/*
   updated_at auto-maintenance trigger. Keeps updated_at fresh on every UPDATE
   for deployments, services, and ai_actions.
*/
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

/*
   Seed a handful of realistic rows so the dashboard isn't empty on first load.
   Guarded by EXISTS checks so re-running is safe.
*/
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
SELECT 'Events Kafka', 'kafka', 'degraded', '3.7', 'kafka://kafka:9092', 50, 2048, 'degraded'
WHERE NOT EXISTS (SELECT 1 FROM services WHERE name = 'Events Kafka');

INSERT INTO ai_actions (intent, prompt, plan, status, result)
SELECT 'diagnose', 'Why is the Image Worker degraded?', 'Inspect container memory usage and restart policy. Worker exceeded 2GB RAM during image processing batch.', 'completed', 'Increased memory_limit_mb to 2048 and enabled auto-restart. Health recovered to running.'
WHERE NOT EXISTS (SELECT 1 FROM ai_actions WHERE prompt = 'Why is the Image Worker degraded?');

INSERT INTO ai_actions (intent, prompt, plan, status)
SELECT 'generate_config', 'Generate a Dockerfile for the Orders API', 'Detected FastAPI + requirements.txt. Proposed Python 3.12-slim base, pip install, uvicorn entrypoint, expose 8000.', 'proposed'
WHERE NOT EXISTS (SELECT 1 FROM ai_actions WHERE prompt = 'Generate a Dockerfile for the Orders API');
