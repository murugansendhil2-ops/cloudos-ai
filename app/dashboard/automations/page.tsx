'use client';

import { useState } from 'react';
import {
  GitBranch, GitCommit, GitPullRequest, Rocket, CheckCircle2,
  XCircle, Loader2, Clock, ChevronRight, Play, Bell, Webhook,
  Github, Gitlab, Box, FolderGit2, Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/providers/app-provider';
import { FRAMEWORK_LABELS } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface PipelineStage {
  name: string;
  status: 'success' | 'running' | 'pending' | 'failed' | 'skipped';
  duration?: string;
}

interface Pipeline {
  id: string;
  deploymentName: string;
  framework: string;
  commit: string;
  message: string;
  branch: string;
  triggeredBy: string;
  time: string;
  stages: PipelineStage[];
  status: 'success' | 'running' | 'failed' | 'pending';
}

const pipelines: Pipeline[] = [
  {
    id: 'p1', deploymentName: 'Orders API', framework: 'fastapi',
    commit: 'a3f9c21', message: 'feat: add pagination to /orders', branch: 'main',
    triggeredBy: 'github-webhook', time: '2m ago', status: 'running',
    stages: [
      { name: 'Checkout', status: 'success', duration: '2s' },
      { name: 'Install', status: 'success', duration: '18s' },
      { name: 'Test', status: 'running' },
      { name: 'Build', status: 'pending' },
      { name: 'Deploy', status: 'pending' },
      { name: 'Health Check', status: 'pending' },
    ],
  },
  {
    id: 'p2', deploymentName: 'Marketing Site', framework: 'nextjs',
    commit: 'b8e2d44', message: 'fix: hero image loading on mobile', branch: 'main',
    triggeredBy: 'github-webhook', time: '1h ago', status: 'success',
    stages: [
      { name: 'Checkout', status: 'success', duration: '2s' },
      { name: 'Install', status: 'success', duration: '24s' },
      { name: 'Lint', status: 'success', duration: '6s' },
      { name: 'Build', status: 'success', duration: '42s' },
      { name: 'Deploy', status: 'success', duration: '12s' },
      { name: 'Health Check', status: 'success', duration: '4s' },
    ],
  },
  {
    id: 'p3', deploymentName: 'Image Worker', framework: 'node',
    commit: 'c1a7f88', message: 'chore: bump sharp to 0.33', branch: 'feature/bump-sharp',
    triggeredBy: 'manual', time: '3h ago', status: 'failed',
    stages: [
      { name: 'Checkout', status: 'success', duration: '2s' },
      { name: 'Install', status: 'success', duration: '15s' },
      { name: 'Test', status: 'failed', duration: '8s' },
      { name: 'Build', status: 'skipped' },
      { name: 'Deploy', status: 'skipped' },
      { name: 'Health Check', status: 'skipped' },
    ],
  },
];

const SOURCE_PROVIDERS = [
  { name: 'GitHub', icon: Github, connected: true },
  { name: 'GitLab', icon: Gitlab, connected: true },
  { name: 'Bitbucket', icon: FolderGit2, connected: false },
  { name: 'ZIP Upload', icon: Box, connected: true },
];

const NOTIFICATION_CHANNELS = [
  { name: 'Email', connected: true },
  { name: 'Slack', connected: true },
  { name: 'Discord', connected: false },
  { name: 'Telegram', connected: false },
  { name: 'MS Teams', connected: false },
];

export default function PipelinesPage() {
  const { deployments } = useApp();
  const [selected, setSelected] = useState<Pipeline | null>(pipelines[0]);

  const handleTrigger = (p: Pipeline) => {
    toast.info(`Pipeline triggered for ${p.deploymentName}`);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">CI/CD Pipelines</h1>
        <p className="text-sm text-muted-foreground">Automated build, test, and deployment pipelines triggered by git push.</p>
      </div>

      {/* Sources + notifications */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><GitBranch className="h-4 w-4 text-primary" /> Source Providers</CardTitle>
            <CardDescription>Connected repositories</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {SOURCE_PROVIDERS.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  <s.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{s.name}</span>
                </div>
                <Badge variant={s.connected ? 'secondary' : 'outline'} className={cn('text-[10px]', s.connected && 'bg-success/15 text-success')}>
                  {s.connected ? 'Connected' : 'Connect'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Notifications</CardTitle>
            <CardDescription>Deployment status alerts</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {NOTIFICATION_CHANNELS.map((n) => (
              <Badge key={n.name} variant={n.connected ? 'secondary' : 'outline'} className={cn('gap-1.5 px-3 py-1.5', n.connected && 'bg-success/15 text-success')}>
                <span className={cn('h-1.5 w-1.5 rounded-full', n.connected ? 'bg-success' : 'bg-muted-foreground')} />
                {n.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Pipeline list + detail */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Recent Pipelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pipelines.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={cn(
                  'w-full rounded-lg border p-3 text-left transition-all',
                  selected?.id === p.id ? 'border-primary/40 bg-primary/5' : 'hover:bg-accent/5'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{p.deploymentName}</span>
                  <PipelineStatusIcon status={p.status} />
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GitCommit className="h-3 w-3" />
                  <span className="font-mono">{p.commit}</span>
                  <span>•</span>
                  <span>{p.time}</span>
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">{p.message}</p>
              </button>
            ))}
            {/* Trigger from existing deployments */}
            <div className="mt-3 border-t pt-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Trigger from deployment:</p>
              {deployments.slice(0, 3).map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-accent/5">
                  <span className="text-xs">{d.name}</span>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => toast.info(`Pipeline triggered for ${d.name}`)}>
                    <Play className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detail */}
        <Card className="lg:col-span-2">
          {selected && (
            <>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Rocket className="h-4 w-4 text-primary" /> {selected.deploymentName}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      <span className="font-mono">{selected.commit}</span> on <span className="font-mono">{selected.branch}</span> · {FRAMEWORK_LABELS[selected.framework as keyof typeof FRAMEWORK_LABELS] ?? selected.framework}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="gap-1 text-[10px] capitalize">
                      {selected.triggeredBy === 'github-webhook' ? <Webhook className="h-3 w-3" /> : <Zap className="h-3 w-3" />}
                      {selected.triggeredBy}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => handleTrigger(selected)} className="gap-1.5">
                      <Play className="h-3 w-3" /> Re-run
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">{selected.message}</p>
                {/* Stages */}
                <div className="flex items-center gap-1 overflow-x-auto pb-2">
                  {selected.stages.map((stage, i) => (
                    <div key={stage.name} className="flex items-center">
                      <div className={cn(
                        'flex flex-col items-center gap-1.5 rounded-lg border px-3 py-2.5 min-w-[100px]',
                        stage.status === 'success' && 'border-success/30 bg-success/5',
                        stage.status === 'running' && 'border-primary/40 bg-primary/5',
                        stage.status === 'failed' && 'border-destructive/30 bg-destructive/5',
                        stage.status === 'pending' && 'border-border bg-muted/30',
                        stage.status === 'skipped' && 'border-border bg-muted/20 opacity-50',
                      )}>
                        <StageIcon status={stage.status} />
                        <span className="text-xs font-medium">{stage.name}</span>
                        {stage.duration && <span className="text-[10px] text-muted-foreground">{stage.duration}</span>}
                      </div>
                      {i < selected.stages.length - 1 && (
                        <ChevronRight className="mx-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Log preview */}
                <div className="mt-4 rounded-lg border bg-zinc-950 p-3 font-mono text-xs text-zinc-300 overflow-x-auto">
                  <div className="text-success">✓ Checkout — fetched 1 file changed</div>
                  <div className="text-success">✓ Install — 142 packages installed in 18s</div>
                  {selected.status === 'running' && (
                    <>
                      <div className="text-primary">→ Test — running pytest (4/12)...</div>
                      <div className="text-muted-foreground">  orders/test_api.py ....</div>
                    </>
                  )}
                  {selected.status === 'failed' && (
                    <div className="text-destructive">✗ Test — FAILED: test_image_resize (AssertionError: expected 800x600)</div>
                  )}
                  {selected.status === 'success' && (
                    <>
                      <div className="text-success">✓ Test — 42 passed in 8s</div>
                      <div className="text-success">✓ Build — image pushed to registry</div>
                      <div className="text-success">✓ Deploy — 3 replicas rolled out</div>
                      <div className="text-success">✓ Health Check — all endpoints returning 200</div>
                    </>
                  )}
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function PipelineStatusIcon({ status }: { status: Pipeline['status'] }) {
  if (status === 'running') return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
  if (status === 'success') return <CheckCircle2 className="h-4 w-4 text-success" />;
  if (status === 'failed') return <XCircle className="h-4 w-4 text-destructive" />;
  return <Clock className="h-4 w-4 text-muted-foreground" />;
}

function StageIcon({ status }: { status: PipelineStage['status'] }) {
  if (status === 'success') return <CheckCircle2 className="h-4 w-4 text-success" />;
  if (status === 'running') return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
  if (status === 'failed') return <XCircle className="h-4 w-4 text-destructive" />;
  if (status === 'skipped') return <span className="text-xs text-muted-foreground">—</span>;
  return <Clock className="h-4 w-4 text-muted-foreground" />;
}
