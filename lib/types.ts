export type DeploymentFramework =
  | 'nextjs' | 'react' | 'vue' | 'angular' | 'node' | 'python'
  | 'django' | 'flask' | 'fastapi' | 'laravel' | 'go' | 'rust'
  | 'java' | 'spring-boot' | 'docker' | 'static';

export type DeploymentType =
  | 'web' | 'api' | 'worker' | 'cron' | 'static' | 'mcp' | 'ai_model' | 'database';

export type DeploymentSource =
  | 'github' | 'gitlab' | 'bitbucket' | 'zip' | 'local';

export type DeploymentStatus =
  | 'draft' | 'queued' | 'building' | 'deploying' | 'running' | 'stopped' | 'failed';

export type DeploymentHealth = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

export type Environment = 'production' | 'staging' | 'preview';

export type ServiceKind =
  | 'postgres' | 'mysql' | 'mariadb' | 'mongodb' | 'redis'
  | 'elasticsearch' | 'clickhouse' | 'rabbitmq' | 'kafka';

export type ServiceStatus = 'running' | 'stopped' | 'provisioning' | 'failed';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success';
export type LogStream = 'build' | 'deploy' | 'runtime' | 'ai';

export type AIIntent =
  | 'deploy' | 'restart' | 'scale' | 'rollback' | 'diagnose'
  | 'optimize' | 'generate_config' | 'install_service';

export type AIActionStatus =
  | 'proposed' | 'approved' | 'executing' | 'completed' | 'rejected' | 'failed';

export interface Deployment {
  id: string;
  name: string;
  framework: DeploymentFramework;
  type: DeploymentType;
  source: DeploymentSource;
  repo_url: string | null;
  branch: string;
  status: DeploymentStatus;
  environment: Environment;
  domain: string | null;
  port: number | null;
  image: string | null;
  memory_limit_mb: number;
  cpu_limit: number;
  replicas: number;
  health: DeploymentHealth;
  last_deployed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  kind: ServiceKind;
  status: ServiceStatus;
  version: string;
  connection_url: string | null;
  storage_gb: number;
  memory_limit_mb: number;
  attached_deployment_id: string | null;
  health: DeploymentHealth;
  created_at: string;
  updated_at: string;
}

export interface DeploymentLog {
  id: string;
  deployment_id: string;
  level: LogLevel;
  message: string;
  stream: LogStream;
  created_at: string;
}

export interface AIAction {
  id: string;
  deployment_id: string | null;
  intent: AIIntent;
  prompt: string;
  plan: string | null;
  status: AIActionStatus;
  result: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export const FRAMEWORK_LABELS: Record<DeploymentFramework, string> = {
  nextjs: 'Next.js',
  react: 'React',
  vue: 'Vue',
  angular: 'Angular',
  node: 'Node.js',
  python: 'Python',
  django: 'Django',
  flask: 'Flask',
  fastapi: 'FastAPI',
  laravel: 'Laravel',
  go: 'Go',
  rust: 'Rust',
  java: 'Java',
  'spring-boot': 'Spring Boot',
  docker: 'Docker',
  static: 'Static',
};

export const SERVICE_LABELS: Record<ServiceKind, string> = {
  postgres: 'PostgreSQL',
  mysql: 'MySQL',
  mariadb: 'MariaDB',
  mongodb: 'MongoDB',
  redis: 'Redis',
  elasticsearch: 'Elasticsearch',
  clickhouse: 'ClickHouse',
  rabbitmq: 'RabbitMQ',
  kafka: 'Kafka',
};

export const STATUS_COLORS: Record<DeploymentStatus, string> = {
  draft: 'bg-muted-foreground',
  queued: 'bg-warning',
  building: 'bg-primary',
  deploying: 'bg-primary',
  running: 'bg-success',
  stopped: 'bg-muted-foreground',
  failed: 'bg-destructive',
};

export const HEALTH_COLORS: Record<DeploymentHealth, string> = {
  healthy: 'text-success',
  degraded: 'text-warning',
  unhealthy: 'text-destructive',
  unknown: 'text-muted-foreground',
};
