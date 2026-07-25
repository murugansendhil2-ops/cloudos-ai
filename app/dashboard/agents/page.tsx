'use client';

import { useState } from 'react';
import {
  Bot, Rocket, ShieldCheck, TrendingDown, Database, Network,
  HardDriveDownload, Activity, GitMerge, Bug, Boxes, Sparkles,
  Cpu, Wrench, CheckCircle2, Clock, Loader2, Brain,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Agent {
  id: string;
  name: string;
  role: string;
  icon: any;
  color: string;
  status: 'active' | 'idle' | 'monitoring';
  description: string;
  lastAction: string;
}

const agents: Agent[] = [
  { id: 'deploy', name: 'Deployment Agent', role: 'Build & Deploy', icon: Rocket, color: 'primary', status: 'active', description: 'Auto-generates Dockerfiles, docker-compose, and nginx/Traefik configs. Detects framework and builds the right pipeline.', lastAction: 'Deployed Sentiment Model to staging' },
  { id: 'infra', name: 'Infrastructure Agent', role: 'Provisioning', icon: Boxes, color: 'chart-2', status: 'monitoring', description: 'Manages containers, volumes, and networks. Provisions databases and queues on demand.', lastAction: 'Provisioned Cache Redis' },
  { id: 'monitor', name: 'Monitoring Agent', role: 'Observability', icon: Activity, color: 'chart-5', status: 'monitoring', description: 'Tracks CPU, RAM, disk, and container health via Prometheus. Predicts failures before they happen.', lastAction: 'Detected memory spike on Image Worker' },
  { id: 'security', name: 'Security Agent', role: 'Hardening', icon: ShieldCheck, color: 'success', status: 'idle', description: 'Scans images for vulnerabilities, manages secrets, enforces RBAC and container isolation.', lastAction: 'No vulnerabilities found in latest scan' },
  { id: 'cost', name: 'Cost Optimization', role: 'Right-sizing', icon: TrendingDown, color: 'warning', status: 'idle', description: 'Analyzes resource usage and recommends smaller instances or fewer replicas to cut waste.', lastAction: 'Suggested downsizing 3 over-provisioned services' },
  { id: 'scale', name: 'Scaling Agent', role: 'Autoscaling', icon: Cpu, color: 'accent', status: 'active', description: 'Scales replicas based on traffic and CPU thresholds. Scales to zero for idle workers.', lastAction: 'Scaled Marketing Site 1 → 2 replicas' },
  { id: 'db', name: 'Database Agent', role: 'DB Ops', icon: Database, color: 'chart-2', status: 'monitoring', description: 'Optimizes queries, manages migrations, handles backups and point-in-time recovery.', lastAction: 'Index recommendation for orders table' },
  { id: 'network', name: 'Networking Agent', role: 'DNS & TLS', icon: Network, color: 'primary', status: 'idle', description: 'Generates SSL via Let\'s Encrypt, configures Traefik routes, suggests DNS records.', lastAction: 'Issued cert for api.cloudos.local' },
  { id: 'backup', name: 'Backup Agent', role: 'Data Safety', icon: HardDriveDownload, color: 'chart-5', status: 'monitoring', description: 'Automatic incremental snapshots of databases and volumes. Version history with one-click restore.', lastAction: 'Snapshot of Primary Postgres completed' },
  { id: 'cicd', name: 'CI/CD Agent', role: 'Pipelines', icon: GitMerge, color: 'accent', status: 'active', description: 'Builds, tests, and deploys on every git push. Health checks and automatic rollback on failure.', lastAction: 'Pipeline passed for orders-api #142' },
  { id: 'diagnose', name: 'Diagnostics Agent', role: 'Troubleshooting', icon: Bug, color: 'destructive', status: 'monitoring', description: 'Reads logs, summarizes errors, explains deployment failures, and proposes fixes.', lastAction: 'Diagnosed Image Worker OOM kill' },
  { id: 'deps', name: 'Dependency Agent', role: 'Supply Chain', icon: Wrench, color: 'warning', status: 'idle', description: 'Tracks outdated packages, flags breaking updates, opens PRs for safe bumps.', lastAction: '3 dependencies can be updated' },
];

export default function AgentsPage() {
  const { aiActions, addAIAction, updateAIAction } = useApp();
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? agents : agents.filter((a) => a.status === filter);

  const handleActivate = async (agent: Agent) => {
    toast.info(`${agent.name} activated`);
    const row = await addAIAction({
      intent: 'diagnose',
      prompt: `Run ${agent.name} diagnostics across the cluster`,
      plan: agent.description,
      status: 'executing',
    });
    if (row) {
      setTimeout(async () => {
        await updateAIAction(row.id, { status: 'completed', result: `${agent.name} completed: no critical issues found.` });
        toast.success(`${agent.name} finished — no critical issues`);
      }, 2200);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">AI Agents</h1>
          <p className="text-sm text-muted-foreground">A team of specialized AI DevOps engineers automating your infrastructure.</p>
        </div>
        <div className="flex gap-1.5">
          {['all', 'active', 'monitoring', 'idle'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-all',
                filter === f ? 'bg-primary text-primary-foreground' : 'border text-muted-foreground hover:text-foreground'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Featured orchestrator */}
      <Card className="glass-card border-primary/20">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent glow">
              <Brain className="h-6 w-6 text-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-success" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">DevMind AI Orchestrator</h3>
                <Badge className="gap-1 bg-success/15 text-success hover:bg-success/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" /> Online
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Coordinates all agents. Understands natural language commands and executes actions after your approval.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label="Active agents" value={agents.filter(a => a.status === 'active').length} />
                <Stat label="Monitoring" value={agents.filter(a => a.status === 'monitoring').length} />
                <Stat label="Actions today" value={aiActions.length} />
                <Stat label="Auto-fixed" value={aiActions.filter(a => a.status === 'completed').length} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Agent grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((agent) => (
          <Card key={agent.id} className="group glass-card transition-all hover:glow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', `bg-${agent.color}/10 text-${agent.color}`)}>
                  <agent.icon className="h-5 w-5" />
                </div>
                <StatusBadge status={agent.status} />
              </div>
              <h3 className="mt-3 text-sm font-semibold">{agent.name}</h3>
              <p className="text-xs text-muted-foreground">{agent.role}</p>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed line-clamp-3">{agent.description}</p>
              <div className="mt-3 border-t pt-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span className="truncate">{agent.lastAction}</span>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="mt-3 w-full gap-1.5"
                onClick={() => handleActivate(agent)}
              >
                <Sparkles className="h-3 w-3" /> Run now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent actions log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Agent Activity Log</CardTitle>
          <CardDescription>Actions proposed and executed by AI agents</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {aiActions.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">No recent agent activity</div>
          )}
          {aiActions.map((a) => (
            <div key={a.id} className="flex items-start gap-3 rounded-lg border p-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{a.prompt}</span>
                  <Badge
                    variant="outline"
                    className={cn('text-[10px] capitalize',
                      a.status === 'completed' && 'border-success/30 bg-success/5 text-success',
                      a.status === 'executing' && 'border-primary/30 bg-primary/5 text-primary',
                      a.status === 'proposed' && 'border-warning/30 bg-warning/5 text-warning',
                      a.status === 'failed' && 'border-destructive/30 bg-destructive/5 text-destructive',
                    )}
                  >
                    {a.status === 'executing' && <Loader2 className="mr-1 h-2.5 w-2.5 animate-spin" />}
                    {a.status === 'completed' && <CheckCircle2 className="mr-1 h-2.5 w-2.5" />}
                    {a.status}
                  </Badge>
                </div>
                {a.plan && <p className="mt-1 text-xs text-muted-foreground">{a.plan}</p>}
                {a.result && <p className="mt-1 text-xs text-muted-foreground italic">{a.result}</p>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: Agent['status'] }) {
  const map = {
    active: { label: 'Active', class: 'bg-success/15 text-success' },
    monitoring: { label: 'Monitoring', class: 'bg-primary/15 text-primary' },
    idle: { label: 'Idle', class: 'bg-muted text-muted-foreground' },
  };
  const s = map[status];
  return (
    <Badge variant="secondary" className={cn('gap-1 text-[10px]', s.class)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s.label}
    </Badge>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-2.5">
      <div className="font-display text-xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
