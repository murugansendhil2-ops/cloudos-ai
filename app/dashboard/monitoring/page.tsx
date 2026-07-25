'use client';

import { useMemo } from 'react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import {
  Activity, Cpu, MemoryStick, HardDrive, Thermometer,
  AlertTriangle, TrendingUp, Server, Gauge, Zap, ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';

function genSeries(points: number, base: number, variance: number) {
  return Array.from({ length: points }, (_, i) => {
    const t = i * 5;
    const value = base + Math.sin(i / 3) * variance + (Math.random() - 0.5) * variance * 0.5;
    return { time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, value: Math.max(0, Math.round(value * 10) / 10) };
  });
}

const cpuSeries = genSeries(24, 42, 18);
const ramSeries = genSeries(24, 58, 12);
const netSeries = genSeries(24, 120, 60);

export default function MonitoringPage() {
  const { deployments, services } = useApp();

  const containers = useMemo(() => deployments.map((d) => ({
    id: d.id,
    name: d.name,
    cpu: Math.min(95, Math.round((d.cpu_limit / 2) * 60 + Math.random() * 20)),
    ram: Math.min(95, Math.round((d.memory_limit_mb / 2048) * 70 + Math.random() * 15)),
    status: d.status,
    health: d.health,
  })), [deployments]);

  const alerts = [
    { severity: 'warning', title: 'High memory on Image Worker', detail: 'RAM usage at 87% — approaching 2048MB limit', time: '2m ago' },
    { severity: 'info', title: 'Events Kafka consumer lag', detail: 'Lag growing on analytics topic (1,240 messages)', time: '8m ago' },
    { severity: 'success', title: 'Marketing Site scaled up', detail: 'Replicas increased 1 → 2 due to traffic spike', time: '23m ago' },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Monitoring</h1>
        <p className="text-sm text-muted-foreground">Real-time cluster metrics, container health, and alerts.</p>
      </div>

      {/* Top metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricTile icon={Cpu} label="Cluster CPU" value="42%" sub="avg across nodes" color="primary" data={cpuSeries} />
        <MetricTile icon={MemoryStick} label="Cluster Memory" value="58%" sub="6.2 / 10.6 GB" color="chart-2" data={ramSeries} />
        <MetricTile icon={HardDrive} label="Disk Usage" value="34%" sub="171 / 500 GB" color="chart-5" data={genSeries(24, 34, 4)} />
        <MetricTile icon={Gauge} label="Net I/O" value="120 MB/s" sub="in + out" color="accent" data={netSeries} />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">CPU Usage</CardTitle>
                <CardDescription>Cluster-wide, last 2 hours</CardDescription>
              </div>
              <Badge variant="outline" className="gap-1 text-primary"><TrendingUp className="h-3 w-3" /> +5%</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={cpuSeries}>
                <defs>
                  <linearGradient id="cpuG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <ReferenceLine y={80} stroke="hsl(var(--warning))" strokeDasharray="4 4" label={{ value: 'warn', fontSize: 10, fill: 'hsl(var(--warning))' }} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2.5} fill="url(#cpuG)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Memory Usage</CardTitle>
                <CardDescription>Cluster-wide, last 2 hours</CardDescription>
              </div>
              <Badge variant="outline" className="gap-1 text-chart-2"><TrendingUp className="h-3 w-3" /> +2%</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={ramSeries}>
                <defs>
                  <linearGradient id="ramG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--chart-2))" strokeWidth={2.5} fill="url(#ramG)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Container health table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Container Health</CardTitle>
              <CardDescription>Per-deployment resource usage</CardDescription>
            </div>
            <Badge variant="outline" className="gap-1.5">
              <Server className="h-3 w-3" /> {containers.length} containers
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {containers.map((c) => (
            <div key={c.id} className="flex items-center gap-4 rounded-lg border p-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Server className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium">{c.name}</span>
                  <span className={cn('h-1.5 w-1.5 rounded-full',
                    c.status === 'running' ? 'bg-success' : c.status === 'failed' ? 'bg-destructive' : 'bg-primary'
                  )} />
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">CPU {c.cpu}%</span>
                    </div>
                    <Progress value={c.cpu} className={cn('mt-1 h-1.5', c.cpu > 80 && '[&>div]:bg-warning')} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">RAM {c.ram}%</span>
                    </div>
                    <Progress value={c.ram} className={cn('mt-1 h-1.5', c.ram > 80 && '[&>div]:bg-destructive')} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Alerts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alerts</CardTitle>
            <CardDescription>Recent events requiring attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {alerts.map((a, i) => (
              <div key={i} className={cn('flex items-start gap-3 rounded-lg border p-3',
                a.severity === 'warning' && 'border-warning/30 bg-warning/5',
                a.severity === 'info' && 'border-chart-2/30 bg-chart-2/5',
                a.severity === 'success' && 'border-success/30 bg-success/5',
              )}>
                <div className={cn('flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                  a.severity === 'warning' && 'bg-warning/15 text-warning',
                  a.severity === 'info' && 'bg-chart-2/15 text-chart-2',
                  a.severity === 'success' && 'bg-success/15 text-success',
                )}>
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{a.title}</span>
                    <span className="text-xs text-muted-foreground">{a.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Network I/O</CardTitle>
            <CardDescription>Cluster throughput, last 2 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={netSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} unit=" MB/s" />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="value" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border p-2">
                <div className="text-xs text-muted-foreground">Ingress</div>
                <div className="text-sm font-semibold text-accent">84 MB/s</div>
              </div>
              <div className="rounded-lg border p-2">
                <div className="text-xs text-muted-foreground">Egress</div>
                <div className="text-sm font-semibold text-primary">36 MB/s</div>
              </div>
              <div className="rounded-lg border p-2">
                <div className="text-xs text-muted-foreground">P95 latency</div>
                <div className="text-sm font-semibold text-success">58ms</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integrations footer */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-4">
          <ShieldCheck className="h-5 w-5 text-success" />
          <span className="text-sm font-medium">Monitoring stack:</span>
          {['Prometheus', 'Grafana', 'Loki', 'Jaeger', 'OpenTelemetry'].map((t) => (
            <Badge key={t} variant="secondary" className="gap-1">
              <Activity className="h-3 w-3" /> {t}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricTile({ icon: Icon, label, value, sub, color, data }: {
  icon: any; label: string; value: string; sub: string; color: string; data: { time: string; value: number }[];
}) {
  const colorMap: Record<string, string> = {
    primary: 'text-primary',
    'chart-2': 'text-chart-2',
    'chart-5': 'text-chart-5',
    accent: 'text-accent',
  };
  const strokeMap: Record<string, string> = {
    primary: 'hsl(var(--chart-1))',
    'chart-2': 'hsl(var(--chart-2))',
    'chart-5': 'hsl(var(--chart-5))',
    accent: 'hsl(var(--accent))',
  };
  return (
    <Card className="glass-card">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg bg-muted', colorMap[color])}>
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-xs text-muted-foreground">{sub}</span>
        </div>
        <div className="mt-3 font-display text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <ResponsiveContainer width="100%" height={36}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeMap[color]} stopOpacity={0.4} />
                <stop offset="95%" stopColor={strokeMap[color]} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="value" stroke={strokeMap[color]} strokeWidth={1.5} fill={`url(#spark-${color})`} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
