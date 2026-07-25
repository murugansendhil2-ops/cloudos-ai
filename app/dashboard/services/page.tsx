'use client';

import { useState } from 'react';
import {
  Database, Plus, Search, MoreVertical, Trash2, RotateCw,
  HardDrive, MemoryStick, Link2, Boxes, Server, Activity,
  CheckCircle2, XCircle, Loader2, Zap,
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
import { SERVICE_LABELS, type ServiceKind, type Service } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const KIND_OPTIONS: ServiceKind[] = [
  'postgres', 'mysql', 'mariadb', 'mongodb', 'redis', 'elasticsearch', 'clickhouse', 'rabbitmq', 'kafka',
];

const KIND_ICON_COLOR: Record<ServiceKind, string> = {
  postgres: 'bg-chart-2/10 text-chart-2',
  mysql: 'bg-warning/10 text-warning',
  mariadb: 'bg-chart-3/10 text-chart-3',
  mongodb: 'bg-success/10 text-success',
  redis: 'bg-destructive/10 text-destructive',
  elasticsearch: 'bg-chart-5/10 text-chart-5',
  clickhouse: 'bg-primary/10 text-primary',
  rabbitmq: 'bg-orange-500/10 text-orange-500',
  kafka: 'bg-chart-4/10 text-chart-4',
};

export default function ServicesPage() {
  const { services, deployments, addService, deleteService, updateService, loading } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    name: '',
    kind: 'postgres' as ServiceKind,
    version: '16',
    storage_gb: 10,
    memory_limit_mb: 512,
  });

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) || s.kind.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    if (!form.name.trim()) {
      toast.error('Service name is required');
      return;
    }
    const row = await addService({
      name: form.name.trim(),
      kind: form.kind,
      version: form.version,
      storage_gb: form.storage_gb,
      memory_limit_mb: form.memory_limit_mb,
    });
    if (row) {
      toast.success(`${row.name} is provisioning...`);
      setCreateOpen(false);
      setForm({ name: '', kind: 'postgres', version: '16', storage_gb: 10, memory_limit_mb: 512 });
      setTimeout(() => toast.success(`${row.name} is now running`), 1600);
    }
  };

  const handleRestart = async (s: Service) => {
    toast.info(`Restarting ${s.name}...`);
    await updateService(s.id, { status: 'provisioning', health: 'unknown' });
    setTimeout(async () => {
      await updateService(s.id, { status: 'running', health: 'healthy' });
      toast.success(`${s.name} restarted`);
    }, 1200);
  };

  const handleDelete = async (s: Service) => {
    await deleteService(s.id);
    toast.success(`${s.name} deleted`);
  };

  if (loading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Databases &amp; Services</h1>
          <p className="text-sm text-muted-foreground">Managed databases, caches, and message queues.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      {/* Quick add chips */}
      <div className="flex flex-wrap gap-2">
        {KIND_OPTIONS.map((k) => (
          <button
            key={k}
            onClick={() => { setForm({ name: '', kind: k, version: '', storage_gb: 10, memory_limit_mb: 512 }); setCreateOpen(true); }}
            className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground"
          >
            <Database className="h-3 w-3" /> {SERVICE_LABELS[k]}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services..." className="pl-9" />
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Database className="h-7 w-7" />
            </div>
            <h3 className="font-semibold">No services found</h3>
            <p className="mt-1 text-sm text-muted-foreground">Add a database or cache to get started.</p>
            <Button onClick={() => setCreateOpen(true)} className="mt-4 gap-1.5">
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const attached = deployments.find((d) => d.id === s.attached_deployment_id);
            return (
              <Card key={s.id} className="group glass-card transition-all hover:glow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', KIND_ICON_COLOR[s.kind])}>
                        <Database className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{s.name}</h3>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px]">{SERVICE_LABELS[s.kind]}</Badge>
                          <span className="text-xs text-muted-foreground">v{s.version}</span>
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
                        <DropdownMenuItem onClick={() => handleRestart(s)}><RotateCw className="mr-2 h-3.5 w-3.5" /> Restart</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDelete(s)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {s.connection_url && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Link2 className="h-3 w-3" /> <span className="truncate font-mono">{s.connection_url}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1"><HardDrive className="h-3 w-3" /> {s.storage_gb}GB</span>
                      <span className="flex items-center gap-1"><MemoryStick className="h-3 w-3" /> {s.memory_limit_mb}MB</span>
                    </div>
                    {attached && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Server className="h-3 w-3" /> attached to <span className="font-medium text-foreground">{attached.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <div className="flex items-center gap-1.5 text-xs">
                      {s.status === 'provisioning' && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
                      {s.status === 'running' && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                      {s.status === 'failed' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
                      <span className="capitalize text-muted-foreground">{s.status}</span>
                    </div>
                    <span className={cn('text-xs capitalize', s.health === 'healthy' ? 'text-success' : s.health === 'degraded' ? 'text-warning' : 'text-muted-foreground')}>
                      {s.health}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" /> Add {form.kind && SERVICE_LABELS[form.kind]}
            </DialogTitle>
            <DialogDescription>Provision a managed database or cache in your local cluster.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="svc-name">Service Name</Label>
              <Input id="svc-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Primary Postgres" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kind</Label>
                <Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v as ServiceKind })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {KIND_OPTIONS.map((k) => <SelectItem key={k} value={k}>{SERVICE_LABELS[k]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="version">Version</Label>
                <Input id="version" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} placeholder="16" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="storage">Storage (GB)</Label>
                <Input id="storage" type="number" value={form.storage_gb} onChange={(e) => setForm({ ...form, storage_gb: Number(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mem">Memory (MB)</Label>
                <Input id="mem" type="number" value={form.memory_limit_mb} onChange={(e) => setForm({ ...form, memory_limit_mb: Number(e.target.value) })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="gap-1.5">
              <Zap className="h-4 w-4" /> Provision
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
