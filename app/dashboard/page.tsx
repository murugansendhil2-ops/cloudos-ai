'use client';

import { useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Rocket, Database, Cpu, MemoryStick, TrendingUp, TrendingDown,
  AlertCircle, Sparkles, ArrowUpRight, Activity, Server, Boxes,
  CheckCircle2, Clock, Zap,
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/components/providers/app-provider';
import { FRAMEWORK_LABELS, STATUS_COLORS } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { deployments, services, aiActions, loading } = useApp();

  const stats = useMemo(() => {
    const running = deployments.filter((d) => d.status === 'running').length;
    const building = deployments.filter((d) => d.status === 'building' || d.status === 'deploying' || d.status === 'queued').length;
    const failed = deployments.filter((d) => d.status === 'failed').length;
    const degraded = deployments.filter((d) => d.health === 'degraded' || d.health === 'unhealthy').length;
    const totalRam = deployments.reduce((sum, d) => sum + d.memory_limit_mb * d.replicas, 0);
    const totalCpu = deployments.reduce((sum, d) => sum + d.cpu_limit * d.replicas, 0);
    return { running, building, failed, degraded, totalRam, totalCpu };
  }, [deployments]);

  const trafficData = [
    { time: '00:00', requests: 1240, latency: 42 },
    { time: '04:00', requests: 890, latency: 38 },
    { time: '08:00', requests: 3450, latency: 51 },
    { time: '12:00', requests: 5210, latency: 67 },
    { time: '16:00', requests: 6820, latency: 58 },
    { time: '20:00', requests: 4120, latency: 49 },
    { time: '24:00', requests: 2310, latency: 44 },
  ];

  const statusData = [
    { name: 'Running', value: deployments.filter((d) => d.status === 'running').length, color: 'hsl(var(--success))' },
    { name: 'Building', value: deployments.filter((d) => ['building', 'deploying', 'queued'].includes(d.status)).length, color: 'hsl(var(--primary))' },
    { name: 'Stopped', value: deployments.filter((d) => d.status === 'stopped').length, color: 'hsl(var(--muted-foreground))' },
    { name: 'Failed', value: deployments.filter((d) => d.status === 'failed').length, color: 'hsl(var(--destructive))' },
  ];

  const resourceData = deployments.slice(0, 6).map((d) => ({
    name: d.name.length > 10 ? d.name.slice(0, 10) + '…' : d.name,
    ram: d.memory_limit_mb * d.replicas,
    cpu: Math.round(d.cpu_limit * d.replicas * 100) / 100,
  }));

  const recentActions = aiActions.slice(0, 4);
  const activeDeployments = deployments.filter((d) => d.status === 'running' || d.status === 'building').slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Cloud Operations</h1>
          <p className="text-sm text-muted-foreground">AI-managed infrastructure overview for your local cluster.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/deployments">
            <Button size="sm" className="gap-1.5">
              <Rocket className="h-3.5 w-3.5" /> New Deployment
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard icon={Rocket} label="Running Deployments" value={stats.running} sub={`${stats.building} building`} color="primary" trend="up" trendValue="+2" />
        <KPICard icon={Database} label="Databases" value={services.length} sub={`${services.filter((s) => s.status === 'running').length} healthy`} color="chart-5" trend="neutral" trendValue="" />
        <KPICard icon={MemoryStick} label="Memory Allocated" value={`${(stats.totalRam / 1024).toFixed(1)}`} unit="GB" sub={`across ${deployments.length} services`} color="chart-2" trend="up" trendValue="+0.5GB" />
        <KPICard icon={Cpu} label="CPU Allocated" value={stats.totalCpu.toFixed(1)} unit="cores" sub={stats.degraded > 0 ? `${stats.degraded} degraded` : 'all healthy'} color={stats.degraded > 0 ? 'warning' : 'accent'} trend={stats.degraded > 0 ? 'down' : 'neutral'} trendValue={stats.degraded > 0 ? `${stats.degraded} alert${stats.degraded > 1 ? 's' : ''}` : ''} />
      </div>

      {/* AI Briefing */}
      <Card className="glass-card border-primary/20">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">DevMind AI Infrastructure Briefing</h3>
                <Badge variant="secondary" className="text-[10px]">AI Generated</Badge>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                {stats.failed > 0 ? (
                  <>
                    <strong className="text-destructive">{stats.failed} deployment{stats.failed > 1 ? 's' : ''} failed</strong> in the last hour. I recommend checking the build logs and rolling back to the last healthy image. The Sentiment Model is still building in staging — ETA 4 minutes.
                  </>
                ) : stats.degraded > 0 ? (
                  <>
                    The <strong className="text-warning">Image Worker</strong> is degraded — memory usage spiked above its 2GB limit during a batch job. I&apos;ve prepared a plan to increase the limit to 2048MB and enable auto-restart. <strong className="text-foreground">Events Kafka</strong> has high consumer lag.
                  </>
                ) : (
                  <>
                    All <strong className="text-foreground">{stats.running} running deployments</strong> are healthy. Traffic to <strong className="text-foreground">Marketing Site</strong> is up 18% in the last 6 hours. No anomalies detected — I&apos;ll continue monitoring CPU and memory across the cluster.
                  </>
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {stats.degraded > 0 && <Button size="sm" variant="default" className="gap-1.5">Review fix plan <ArrowUpRight className="h-3 w-3" /></Button>}
                <Button size="sm" variant="outline">View logs</Button>
                <Button size="sm" variant="outline">Scale recommendations</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Traffic chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Cluster Traffic</CardTitle>
                <CardDescription>Requests &amp; latency (last 24h)</CardDescription>
              </div>
              <Badge className="gap-1 bg-success/15 text-success hover:bg-success/20">
                <TrendingUp className="h-3 w-3" /> +18%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="latency" stroke="hsl(var(--chart-2))" strokeWidth={2} strokeDasharray="5 5" fill="url(#latGrad)" />
                <Area type="monotone" dataKey="requests" stroke="hsl(var(--chart-1))" strokeWidth={2.5} fill="url(#reqGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Deployment Status</CardTitle>
            <CardDescription>Across all environments</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-3 space-y-1.5">
              {statusData.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="font-medium">{s.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Active deployments */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Active Deployments</CardTitle>
                <CardDescription>Currently building or running</CardDescription>
              </div>
              <Link href="/dashboard/deployments" className="text-xs text-primary hover:underline">View all →</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {activeDeployments.length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">No active deployments</div>
            )}
            {activeDeployments.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/5">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Server className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{d.name}</p>
                    <Badge variant="outline" className="text-[10px] flex-shrink-0">{FRAMEWORK_LABELS[d.framework]}</Badge>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_COLORS[d.status])} />
                    <span className="capitalize">{d.status}</span>
                    {d.domain && <><span>•</span><span className="truncate">{d.domain}</span></>}
                  </div>
                </div>
                {d.status === 'building' && (
                  <div className="flex items-center gap-1.5 text-xs text-primary">
                    <Zap className="h-3 w-3 animate-pulse" />
                    <span>building</span>
                  </div>
                )}
                {d.status === 'running' && (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* AI actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Agent Activity</CardTitle>
            <CardDescription>Recent automated actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActions.length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">No recent actions</div>
            )}
            {recentActions.map((a) => (
              <div key={a.id} className="rounded-lg border p-3 transition-colors hover:bg-accent/5">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] capitalize',
                      a.status === 'completed' && 'border-success/30 bg-success/5 text-success',
                      a.status === 'proposed' && 'border-warning/30 bg-warning/5 text-warning',
                      a.status === 'failed' && 'border-destructive/30 bg-destructive/5 text-destructive',
                    )}
                  >
                    {a.status}
                  </Badge>
                </div>
                <p className="mt-2 text-xs font-medium leading-snug">{a.prompt}</p>
                {a.result && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{a.result}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Resource usage */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Resource Allocation</CardTitle>
              <CardDescription>Memory (MB) per deployment</CardDescription>
            </div>
            <Badge variant="outline" className="gap-1.5">
              <Boxes className="h-3 w-3 text-primary" /> {deployments.length} total
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={resourceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="ram" fill="hsl(var(--chart-1))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function KPICard({ icon: Icon, label, value, unit, sub, trend, trendValue, color }: {
  icon: any;
  label: string;
  value: number | string;
  unit?: string;
  sub: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    'chart-5': 'bg-chart-5/10 text-chart-5',
    'chart-2': 'bg-chart-2/10 text-chart-2',
    warning: 'bg-warning/10 text-warning',
    accent: 'bg-accent/10 text-accent',
  };

  return (
    <Card className="glass-card transition-all hover:glow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', colorMap[color])}>
            <Icon className="h-5 w-5" />
          </div>
          {trend !== 'neutral' && (
            <div className={cn('flex items-center gap-1 text-xs font-medium',
              trend === 'up' ? 'text-success' : 'text-destructive'
            )}>
              {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trendValue}
            </div>
          )}
        </div>
        <div className="mt-4">
          <div className="font-display text-3xl font-bold">
            {value}
            {unit && <span className="ml-1 text-base font-medium text-muted-foreground">{unit}</span>}
          </div>
          <div className="mt-0.5 text-sm text-muted-foreground">{label}</div>
          <div className="mt-1 text-xs text-muted-foreground/70">{sub}</div>
        </div>
      </CardContent>
    </Card>
  );
}
