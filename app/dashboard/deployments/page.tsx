'use client';

import { useState } from 'react';
import {
  Rocket, Plus, Search, MoreVertical, RotateCw, Trash2, Play,
  ExternalLink, GitBranch, Cpu, MemoryStick, Globe, Clock,
  CheckCircle2, XCircle, Loader2, Zap, Server, ArrowUpDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useApp } from '@/components/providers/app-provider';
import {
  FRAMEWORK_LABELS, STATUS_COLORS, HEALTH_COLORS,
  type DeploymentFramework, type DeploymentType, type Environment,
  type Deployment,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const FRAMEWORK_OPTIONS: DeploymentFramework[] = [
  'nextjs', 'react', 'vue', 'angular', 'node', 'python', 'django',
  'flask', 'fastapi', 'laravel', 'go', 'rust', 'java', 'spring-boot', 'docker', 'static',
];

const TYPE_OPTIONS: DeploymentType[] = ['web', 'api', 'worker', 'cron', 'static', 'mcp', 'ai_model'];
const ENV_OPTIONS: Environment[] = ['production', 'staging', 'preview'];

const STATUS_DOT: Record<string, string> = {
  ...STATUS_COLORS,
};

export default function DeploymentsPage() {
  const { deployments, addDeployment, deployDeployment, deleteDeployment, updateDeployment, loading } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Deployment | null>(null);

  const [form, setForm] = useState({
    name: '',
    framework: 'nextjs' as DeploymentFramework,
    type: 'web' as DeploymentType,
    repo_url: '',
    branch: 'main',
    environment: 'production' as Environment,
    memory_limit_mb: 512,
    cpu_limit: 0.5,
    replicas: 1,
  });

  const filtered = deployments.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || (d.repo_url ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreate = async () => {
    if (!form.name.trim()) {
      toast.error('Deployment name is required');
      return;
    }
    const row = await addDeployment({
      name: form.name.trim(),
      framework: form.framework,
      type: form.type,
      repo_url: form.repo_url || null,
      branch: form.branch,
      environment: form.environment,
      memory_limit_mb: form.memory_limit_mb,
      cpu_limit: form.cpu_limit,
      replicas: form.replicas,
    });
    if (row) {
      toast.success(`${row.name} created. Triggering deployment...`);
      setCreateOpen(false);
      setForm({ name: '', framework: 'nextjs', type: 'web', repo_url: '', branch: 'main', environment: 'production', memory_limit_mb: 512, cpu_limit: 0.5, replicas: 1 });
      await deployDeployment(row.id);
    }
  };

  const handleDeploy = async (id: string, name: string) => {
    toast.info(`Deploying ${name}...`);
    await deployDeployment(id);
    setTimeout(() => toast.success(`${name} is now running`), 2500);
  };

  const handleRestart = async (d: Deployment) => {
    toast.info(`Restarting ${d.name}...`);
    await updateDeployment(d.id, { status: 'deploying', health: 'unknown' });
    setTimeout(async () => {
      await updateDeployment(d.id, { status: 'running', health: 'healthy', last_deployed_at: new Date().toISOString() });
      toast.success(`${d.name} restarted`);
    }, 1500);
  };

  const handleDelete = async (d: Deployment) => {
    await deleteDeployment(d.id);
    toast.success(`${d.name} deleted`);
  };

  if (loading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Deployments</h1>
          <p className="text-sm text-muted-foreground">Deploy and manage websites, APIs, workers, and AI models.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> New Deployment
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or repo URL..."
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="building">Building</SelectItem>
            <SelectItem value="deploying">Deploying</SelectItem>
            <SelectItem value="queued">Queued</SelectItem>
            <SelectItem value="stopped">Stopped</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Rocket className="h-7 w-7" />
            </div>
            <h3 className="font-semibold">No deployments found</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              {search || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'Deploy your first app, API, or container to get started.'}
            </p>
            {!search && statusFilter === 'all' && (
              <Button onClick={() => setCreateOpen(true)} className="mt-4 gap-1.5">
                <Plus className="h-4 w-4" /> Create Deployment
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <DeploymentCard
              key={d.id}
              deployment={d}
              onDeploy={() => handleDeploy(d.id, d.name)}
              onRestart={() => handleRestart(d)}
              onDelete={() => handleDelete(d)}
              onOpen={() => setSelected(d)}
            />
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-primary" /> New Deployment
            </DialogTitle>
            <DialogDescription>
              Configure your app. DevMind AI will auto-generate the Dockerfile, nginx config, and deploy it to your local cluster.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Deployment Name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Marketing Site" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Framework</Label>
                <Select value={form.framework} onValueChange={(v) => setForm({ ...form, framework: v as DeploymentFramework })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-64">
                    {FRAMEWORK_OPTIONS.map((f) => <SelectItem key={f} value={f}>{FRAMEWORK_LABELS[f]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as DeploymentType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((t) => <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="repo">Repository URL</Label>
              <Input id="repo" value={form.repo_url} onChange={(e) => setForm({ ...form, repo_url: e.target.value })} placeholder="https://github.com/org/repo" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="branch">Branch</Label>
                <Input id="branch" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Environment</Label>
                <Select value={form.environment} onValueChange={(v) => setForm({ ...form, environment: v as Environment })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ENV_OPTIONS.map((e) => <SelectItem key={e} value={e} className="capitalize">{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ram">RAM (MB)</Label>
                <Input id="ram" type="number" value={form.memory_limit_mb} onChange={(e) => setForm({ ...form, memory_limit_mb: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpu">CPU</Label>
                <Input id="cpu" type="number" step="0.25" value={form.cpu_limit} onChange={(e) => setForm({ ...form, cpu_limit: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="replicas">Replicas</Label>
                <Input id="replicas" type="number" min="1" value={form.replicas} onChange={(e) => setForm({ ...form, replicas: Number(e.target.value) })} />
              </div>
            </div>

            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
              <div className="flex items-center gap-2 text-xs">
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="font-medium text-primary">AI will auto-generate:</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Dockerfile, docker-compose, nginx/Traefik config, health checks, and environment variables based on the detected framework.</p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="gap-1.5">
              <Rocket className="h-4 w-4" /> Deploy Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5 text-primary" /> {selected.name}
                </DialogTitle>
                <DialogDescription>
                  <span className="capitalize">{FRAMEWORK_LABELS[selected.framework]} · {selected.type.replace('_', ' ')} · {selected.environment}</span>
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 py-2 text-sm">
                <DetailRow icon={GitBranch} label="Branch" value={selected.branch} />
                <DetailRow icon={Globe} label="Domain" value={selected.domain ?? '—'} />
                <DetailRow icon={MemoryStick} label="Memory" value={`${selected.memory_limit_mb} MB`} />
                <DetailRow icon={Cpu} label="CPU" value={`${selected.cpu_limit} cores`} />
                <DetailRow icon={Server} label="Replicas" value={String(selected.replicas)} />
                <DetailRow icon={Clock} label="Last deploy" value={selected.last_deployed_at ? new Date(selected.last_deployed_at).toLocaleString() : '—'} />
              </div>
              {selected.repo_url && (
                <div className="rounded-lg border p-3 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Source:</span> {selected.repo_url}
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => handleRestart(selected)} className="gap-1.5">
                  <RotateCw className="h-3.5 w-3.5" /> Restart
                </Button>
                <Button onClick={() => { handleDeploy(selected.id, selected.name); setSelected(null); }} className="gap-1.5">
                  <Play className="h-3.5 w-3.5" /> Redeploy
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DeploymentCard({ deployment, onDeploy, onRestart, onDelete, onOpen }: {
  deployment: Deployment;
  onDeploy: () => void;
  onRestart: () => void;
  onDelete: () => void;
  onOpen: () => void;
}) {
  const isBusy = ['building', 'deploying', 'queued'].includes(deployment.status);
  const isRunning = deployment.status === 'running';

  return (
    <Card className="group glass-card transition-all hover:glow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <button onClick={onOpen} className="text-left">
                <h3 className="text-sm font-semibold hover:text-primary">{deployment.name}</h3>
              </button>
              <div className="mt-0.5 flex items-center gap-1.5">
                <Badge variant="outline" className="text-[10px]">{FRAMEWORK_LABELS[deployment.framework]}</Badge>
                <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[deployment.status])} />
                <span className="text-xs capitalize text-muted-foreground">{deployment.status}</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onDeploy}><Play className="mr-2 h-3.5 w-3.5" /> Deploy</DropdownMenuItem>
              <DropdownMenuItem onClick={onRestart}><RotateCw className="mr-2 h-3.5 w-3.5" /> Restart</DropdownMenuItem>
              <DropdownMenuItem onClick={onOpen}>Details</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 space-y-1.5">
          {deployment.domain && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Globe className="h-3 w-3" /> <span className="truncate">{deployment.domain}</span>
              {isRunning && <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />}
            </div>
          )}
          {deployment.repo_url && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <GitBranch className="h-3 w-3" /> <span className="truncate">{deployment.branch}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
            <span className="flex items-center gap-1"><MemoryStick className="h-3 w-3" /> {deployment.memory_limit_mb}MB</span>
            <span className="flex items-center gap-1"><Cpu className="h-3 w-3" /> {deployment.cpu_limit}c</span>
            <span className="flex items-center gap-1"><Server className="h-3 w-3" /> {deployment.replicas}×</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t pt-3">
          <div className="flex items-center gap-1.5 text-xs">
            {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
            {isRunning && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
            {deployment.status === 'failed' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
            {deployment.status === 'stopped' && <Clock className="h-3.5 w-3.5 text-muted-foreground" />}
            <span className={cn('capitalize', HEALTH_COLORS[deployment.health])}>{deployment.health}</span>
          </div>
          <Button size="sm" variant="outline" onClick={onDeploy} disabled={isBusy} className="h-7 gap-1 text-xs">
            {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Rocket className="h-3 w-3" />}
            {isBusy ? 'Deploying' : 'Deploy'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}
