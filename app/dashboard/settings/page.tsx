'use client';

import { useState } from 'react';
import {
  Settings, Cloud, Shield, Bell, Plug, Server, Lock, Users,
  Check, Globe, HardDrive, Cpu, Container, Key, Webhook,
  Github, Gitlab, Slack, Mail, MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const cloudProviders = [
  { name: 'Local Docker', icon: Container, connected: true, region: 'localhost' },
  { name: 'AWS', icon: Cloud, connected: false, region: 'us-east-1' },
  { name: 'Google Cloud', icon: Cloud, connected: false, region: 'us-central1' },
  { name: 'Azure', icon: Cloud, connected: false, region: 'eastus' },
  { name: 'DigitalOcean', icon: Server, connected: false, region: 'nyc3' },
  { name: 'Hetzner', icon: Server, connected: false, region: 'fsn1' },
  { name: 'Fly.io', icon: Cloud, connected: false, region: 'iad' },
  { name: 'Railway', icon: Server, connected: false, region: 'us-west2' },
];

const gitProviders = [
  { name: 'GitHub', icon: Github, connected: true },
  { name: 'GitLab', icon: Gitlab, connected: true },
  { name: 'Bitbucket', icon: Github, connected: false },
];

const notifChannels = [
  { name: 'Email', icon: Mail, connected: true },
  { name: 'Slack', icon: Slack, connected: true },
  { name: 'Discord', icon: MessageSquare, connected: false },
  { name: 'Telegram', icon: MessageSquare, connected: false },
  { name: 'MS Teams', icon: MessageSquare, connected: false },
];

const teamMembers = [
  { name: 'Operator', email: 'operator@cloudos.ai', role: 'Owner', avatar: 'OP' },
  { name: 'Sarah Chen', email: 'sarah@cloudos.ai', role: 'Admin', avatar: 'SC' },
  { name: 'Marcus Johnson', email: 'marcus@cloudos.ai', role: 'Developer', avatar: 'MJ' },
];

export default function SettingsPage() {
  const [twoFactor, setTwoFactor] = useState(true);
  const [auditLogs, setAuditLogs] = useState(true);
  const [autoScale, setAutoScale] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);
  const [aiAutofix, setAiAutofix] = useState(true);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your cluster, providers, security, and AI automation</p>
      </div>

      <Tabs defaultValue="cluster">
        <TabsList className="flex w-full justify-start overflow-x-auto">
          <TabsTrigger value="cluster" className="gap-1.5"><Server className="h-3.5 w-3.5" /> Cluster</TabsTrigger>
          <TabsTrigger value="providers" className="gap-1.5"><Cloud className="h-3.5 w-3.5" /> Providers</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5"><Shield className="h-3.5 w-3.5" /> Security</TabsTrigger>
          <TabsTrigger value="ai" className="gap-1.5"><Cpu className="h-3.5 w-3.5" /> AI Automation</TabsTrigger>
          <TabsTrigger value="team" className="gap-1.5"><Users className="h-3.5 w-3.5" /> Team</TabsTrigger>
          <TabsTrigger value="integrations" className="gap-1.5"><Plug className="h-3.5 w-3.5" /> Integrations</TabsTrigger>
        </TabsList>

        {/* Cluster */}
        <TabsContent value="cluster" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Local Cluster Configuration</CardTitle>
              <CardDescription>Your Docker-based local deployment environment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Cluster Name</Label>
                  <Input defaultValue="cloudos-local" />
                </div>
                <div className="space-y-2">
                  <Label>Traefik Domain</Label>
                  <Input defaultValue="cloudos.local" />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Max CPU (cores)</Label>
                  <Input type="number" defaultValue={8} />
                </div>
                <div className="space-y-2">
                  <Label>Max RAM (GB)</Label>
                  <Input type="number" defaultValue={16} />
                </div>
                <div className="space-y-2">
                  <Label>Max Disk (GB)</Label>
                  <Input type="number" defaultValue={500} />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Container Runtime</Label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>Docker</option>
                    <option>containerd</option>
                    <option>k3s</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Reverse Proxy</Label>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>Traefik</option>
                    <option>Nginx</option>
                    <option>Caddy</option>
                  </select>
                </div>
              </div>
              <Button>Save Configuration</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resource Limits</CardTitle>
              <CardDescription>Current cluster utilization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'CPU', used: 3.2, total: 8, unit: 'cores', icon: Cpu, color: 'primary' },
                { label: 'Memory', used: 6.2, total: 16, unit: 'GB', icon: HardDrive, color: 'chart-2' },
                { label: 'Disk', used: 171, total: 500, unit: 'GB', icon: HardDrive, color: 'chart-5' },
              ].map((r) => (
                <div key={r.label} className="flex items-center gap-4">
                  <r.icon className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{r.label}</span>
                      <span className="text-muted-foreground">{r.used} / {r.total} {r.unit}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div
                        className={cn('h-2 rounded-full', `bg-${r.color}`)}
                        style={{ width: `${(r.used / r.total) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Providers */}
        <TabsContent value="providers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cloud Providers</CardTitle>
              <CardDescription>Connect external clouds for multi-region deployments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cloudProviders.map((p) => (
                  <div key={p.name} className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent/5">
                    <div className="flex items-center gap-3">
                      <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', p.connected ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground')}>
                        <p.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.region}</div>
                      </div>
                    </div>
                    {p.connected ? (
                      <Badge variant="outline" className="text-[10px] gap-1 border-success/30 bg-success/5 text-success">
                        <Check className="h-2.5 w-2.5" /> Connected
                      </Badge>
                    ) : (
                      <Button variant="outline" size="sm" className="h-7 text-xs">Connect</Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Authentication & Access</CardTitle>
              <CardDescription>Secure your cluster and deployments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium">Two-Factor Authentication</div>
                    <div className="text-xs text-muted-foreground">Require 2FA for all team members</div>
                  </div>
                </div>
                <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium">SSO / OAuth</div>
                    <div className="text-xs text-muted-foreground">GitHub &amp; Google login</div>
                  </div>
                </div>
                <Button variant="outline" size="sm">Configure</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 text-success" />
                  <div>
                    <div className="text-sm font-medium">Audit Logs</div>
                    <div className="text-xs text-muted-foreground">Track all actions in your cluster</div>
                  </div>
                </div>
                <Switch checked={auditLogs} onCheckedChange={setAuditLogs} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Secrets Vault</CardTitle>
              <CardDescription>Encrypted environment variables and secrets</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { key: 'DATABASE_URL', masked: 'postgres://****:5432/primary', scope: 'Primary Postgres' },
                { key: 'REDIS_URL', masked: 'redis://****:6379', scope: 'Cache Redis' },
                { key: 'OPENAI_API_KEY', masked: 'sk-****...****', scope: 'Sentiment Model' },
                { key: 'STRIPE_SECRET_KEY', masked: 'sk_live_****', scope: 'Orders API' },
              ].map((s) => (
                <div key={s.key} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-mono text-sm font-medium">{s.key}</div>
                      <div className="font-mono text-xs text-muted-foreground">{s.masked}</div>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{s.scope}</Badge>
                </div>
              ))}
              <Button variant="outline" size="sm" className="mt-2 gap-1.5">
                <Key className="h-3.5 w-3.5" /> Add Secret
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Automation */}
        <TabsContent value="ai" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Automation Rules</CardTitle>
              <CardDescription>Control what your AI agents can do automatically</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <Cpu className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium">Auto-scaling</div>
                    <div className="text-xs text-muted-foreground">AI scales replicas based on CPU and traffic</div>
                  </div>
                </div>
                <Switch checked={autoScale} onCheckedChange={setAutoScale} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <HardDrive className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <div className="text-sm font-medium">Auto-backups</div>
                    <div className="text-xs text-muted-foreground">Incremental snapshots every 6 hours</div>
                  </div>
                </div>
                <Switch checked={autoBackup} onCheckedChange={setAutoBackup} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 text-success" />
                  <div>
                    <div className="text-sm font-medium">AI Auto-fix</div>
                    <div className="text-xs text-muted-foreground">AI can restart unhealthy containers automatically</div>
                  </div>
                </div>
                <Switch checked={aiAutofix} onCheckedChange={setAiAutofix} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Model Configuration</CardTitle>
              <CardDescription>Configure the AI engine powering DevMind</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>AI Provider</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>OpenAI Compatible (GPT-4o)</option>
                  <option>Anthropic Claude</option>
                  <option>Local Llama 3 (Ollama)</option>
                  <option>Custom endpoint</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>API Endpoint</Label>
                <Input defaultValue="https://api.openai.com/v1" />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input defaultValue="gpt-4o" />
              </div>
              <Button>Save AI Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team */}
        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Team Members</CardTitle>
                  <CardDescription>{teamMembers.length} members with cluster access</CardDescription>
                </div>
                <Button size="sm" className="gap-1.5">Invite Member</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {teamMembers.map((m) => (
                <div key={m.email} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
                      {m.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{m.name}</div>
                      <div className="text-xs text-muted-foreground">{m.email}</div>
                    </div>
                  </div>
                  <Badge variant={m.role === 'Owner' ? 'default' : 'secondary'} className="text-[10px]">{m.role}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Roles &amp; Permissions (RBAC)</CardTitle>
              <CardDescription>Access levels for your cluster</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { role: 'Owner', desc: 'Full access including billing, deletion, and cluster config', color: 'text-primary' },
                { role: 'Admin', desc: 'Manage deployments, services, team, and settings', color: 'text-chart-5' },
                { role: 'Developer', desc: 'Deploy and manage their own apps and view logs', color: 'text-accent' },
                { role: 'Viewer', desc: 'Read-only access to dashboards and metrics', color: 'text-muted-foreground' },
              ].map((r) => (
                <div key={r.role} className="flex items-start gap-3 rounded-lg border p-3">
                  <Lock className={cn('mt-0.5 h-4 w-4', r.color)} />
                  <div>
                    <div className="text-sm font-medium">{r.role}</div>
                    <div className="text-xs text-muted-foreground">{r.desc}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Git Providers</CardTitle>
              <CardDescription>Connect repositories for auto-deployment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {gitProviders.map((g) => (
                  <div key={g.name} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <g.icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{g.name}</span>
                    </div>
                    {g.connected ? (
                      <Badge variant="outline" className="text-[10px] gap-1 border-success/30 bg-success/5 text-success">
                        <Check className="h-2.5 w-2.5" />
                      </Badge>
                    ) : (
                      <Button variant="outline" size="sm" className="h-7 text-xs">Connect</Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notification Channels</CardTitle>
              <CardDescription>Get alerts when deployments succeed or fail</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {notifChannels.map((n) => (
                  <div key={n.name} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <n.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{n.name}</span>
                    </div>
                    {n.connected ? (
                      <Badge variant="outline" className="text-[10px] gap-1 border-success/30 bg-success/5 text-success">
                        <Check className="h-2.5 w-2.5" /> On
                      </Badge>
                    ) : (
                      <Button variant="outline" size="sm" className="h-7 text-xs">Enable</Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Webhooks</CardTitle>
              <CardDescription>Receive deployment events on your own endpoints</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 rounded-lg border p-3">
                <Webhook className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 truncate font-mono text-sm text-muted-foreground">https://hooks.example.com/cloudos</span>
                <Badge variant="outline" className="text-[10px] gap-1 border-success/30 bg-success/5 text-success">
                  <Check className="h-2.5 w-2.5" /> Active
                </Badge>
              </div>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Webhook className="h-3.5 w-3.5" /> Add Webhook
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
