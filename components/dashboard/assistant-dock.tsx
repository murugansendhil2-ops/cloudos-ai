'use client';

import { useState, useRef, useEffect } from 'react';
import { Brain, Send, X, Sparkles, Trash2, Zap, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';
import { FRAMEWORK_LABELS } from '@/lib/types';
import { cn } from '@/lib/utils';

const suggestions = [
  'Deploy my Django app',
  'Why is the Image Worker crashing?',
  'Scale Orders API to 5 replicas',
  'Install Redis for caching',
];

function generateResponse(input: string, deployments: any[], services: any[]): string {
  const lower = input.toLowerCase();

  if (lower.includes('deploy') && (lower.includes('django') || lower.includes('app'))) {
    return "I'll deploy your Django app. Here's my plan:\n\n1. Clone the repository and detect requirements.txt\n2. Generate a Dockerfile (Python 3.12-slim, gunicorn, port 8000)\n3. Generate docker-compose with Postgres + Redis\n4. Build and push the image to your local registry\n5. Deploy via Traefik with auto-SSL\n6. Run health checks\n\nShall I proceed? I'll create a new deployment called \"Django App\" in production.";
  }

  if ((lower.includes('why') || lower.includes('crash')) && lower.includes('worker')) {
    const worker = deployments.find((d) => d.name.toLowerCase().includes('worker'));
    return `I investigated the Image Worker. Here's what I found:\n\n**Root cause:** The container was OOM-killed (exit code 137) during a batch image processing job. Memory peaked at 2.1GB, exceeding the 2048MB limit.\n\n**Evidence:**\n- Last log: "FATAL ERROR: Ineffective mark-compacts near heap limit"\n- Restart count: 4 in the last hour\n- Health: ${worker?.health ?? 'degraded'}\n\n**Recommended fix:**\n1. Increase memory_limit_mb to 3072\n2. Enable auto-restart with backoff\n3. Add a memory threshold alert at 80%\n\nShall I apply these changes?`;
  }

  if (lower.includes('scale') && lower.includes('order')) {
    return "Scaling Orders API from 3 to 5 replicas.\n\n- New replicas are being provisioned\n- Traefik is updating the load balancer pool\n- Health checks passing on all 5 instances\n- Zero downtime — rolling update complete\n\nThe Orders API can now handle ~67% more traffic. I'll monitor CPU and add more replicas if load stays above 70%.";
  }

  if (lower.includes('install') && lower.includes('redis')) {
    return "Provisioning a Redis 7 cache service for you.\n\n1. Pulling redis:7-alpine image\n2. Creating persistent volume (2GB)\n3. Configuring maxmemory-policy: allkeys-lru\n4. Exposing on internal network: redis://redis:6379\n5. Attaching to Orders API and Marketing Site\n\nRedis is now running. I've added REDIS_URL to both deployments' environment. Want me to update their code to use it?";
  }

  if (lower.includes('slow')) {
    return "Let me diagnose the performance issue across your cluster:\n\n**Findings:**\n- Orders API: P95 latency 340ms (target <200ms) — Postgres query on orders table is doing a full scan\n- Image Worker: CPU at 89% — under-provisioned for current load\n- Events Kafka: Consumer lag growing (1,240 messages behind)\n\n**Recommendations:**\n1. Add index on orders.created_at (Database Agent)\n2. Scale Image Worker to 4 replicas (Scaling Agent)\n3. Increase Kafka consumer group concurrency\n\nShall I apply all fixes?";
  }

  if (lower.includes('rollback')) {
    return "Rolling back Orders API to the previous healthy image.\n\n- Previous image: cloudos/orders-api:v1.4.2\n- Current (failing): cloudos/orders-api:v1.5.0\n- Rolling update in progress — 2/3 replicas swapped\n- Health checks passing on rolled-back instances\n\nRollback complete. The failing v1.5.0 has been tagged for investigation. Want me to analyze what broke?";
  }

  if (lower.includes('ssl') || lower.includes('cert')) {
    return "I'll generate SSL certificates for your domains via Let's Encrypt:\n\n- marketing.cloudos.local → cert issued (90 days)\n- api.cloudos.local → cert issued (90 days)\n- Traefik configured for automatic renewal at 30 days remaining\n\nAll traffic is now HTTPS. DNS records are already pointing to your cluster's IP.";
  }

  if (lower.includes('kubernetes') || lower.includes('k8s') || lower.includes('helm')) {
    return "I can convert your Docker Compose setup to Kubernetes manifests:\n\n1. Generate Deployment + Service for each app\n2. Create Ingress with TLS termination\n3. Convert volumes to PersistentVolumeClaims\n4. Generate Helm chart with values.yaml\n5. Add HPA (Horizontal Pod Autoscaler) for CPU > 70%\n\nI'll target k3s for your local cluster first, then you can point the same manifests at EKS/GKE/AKS for production.";
  }

  if (lower.includes('backup')) {
    const pg = services.find((s) => s.kind === 'postgres');
    return `Database backup status:\n\n- ${pg?.name ?? 'Primary Postgres'}: last backup 2h ago (incremental, 340MB)\n- Full snapshot scheduled nightly at 03:00 UTC\n- Retention: 30 days of incremental, 12 monthly snapshots\n- Restore tested: last verified 3 days ago\n\nAll backups are encrypted and stored in MinIO. Want me to run a restore drill?`;
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return `Hello! I'm DevMind AI, your DevOps engineer. I'm monitoring ${deployments.length} deployments and ${services.length} services.\n\nCurrent status:\n- ${deployments.filter(d => d.status === 'running').length} running, ${deployments.filter(d => d.health === 'degraded').length} degraded\n- ${services.filter(s => s.status === 'running').length} databases healthy\n\nAsk me to deploy, scale, diagnose, or optimize anything.`;
  }

  return "I can help with that. I understand Docker, Kubernetes, databases, networking, and deployments. Try asking me to:\n\n- \"Deploy my Django app\"\n- \"Why is a container crashing?\"\n- \"Scale the Orders API to 5 replicas\"\n- \"Install Redis for caching\"\n- \"Roll back the last deployment\"\n- \"Generate SSL certificates\"\n- \"Convert to Kubernetes\"\n\nWhat would you like me to do?";
}

export function AssistantDock({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { conversation, addConversationMessage, clearConversation, deployments, services, addAIAction, updateAIAction, deployDeployment } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation, isTyping]);

  const handleSend = async (text?: string) => {
    const content = text ?? input;
    if (!content.trim()) return;
    addConversationMessage({ role: 'user', content });
    setInput('');
    setIsTyping(true);

    const action = await addAIAction({
      intent: 'diagnose',
      prompt: content,
      status: 'executing',
    });

    setTimeout(() => {
      const response = generateResponse(content, deployments, services);
      addConversationMessage({ role: 'assistant', content: response });
      if (action) updateAIAction(action.id, { status: 'completed', result: response.slice(0, 200) });
      setIsTyping(false);

      // Auto-deploy if user asked to deploy
      if (content.toLowerCase().includes('deploy') && content.toLowerCase().includes('django')) {
        const target = deployments.find((d) => d.name.toLowerCase().includes('django'));
        if (target) {
          setTimeout(() => deployDeployment(target.id), 500);
        }
      }
    }, 800 + Math.random() * 600);
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-[600px] max-h-[calc(100vh-2rem)] w-[400px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between border-b bg-gradient-to-r from-primary/10 to-accent/10 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
            <Brain className="h-4 w-4 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-success" />
          </div>
          <div>
            <div className="text-sm font-semibold">DevMind AI</div>
            <div className="text-xs text-success">DevOps Engineer · Online</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={clearConversation}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto scrollbar-thin p-4">
        {conversation.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary animate-pulse-glow">
              <Sparkles className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium">Ask DevMind AI</p>
            <p className="mt-1 text-xs text-muted-foreground">Your AI DevOps engineer — deploy, scale, diagnose, optimize</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Terminal className="h-3 w-3" />
              <span>Understands Docker, k8s, databases, networking</span>
            </div>
          </div>
        )}
        {conversation.map((msg) => (
          <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap animate-scale-in',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-3">
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {conversation.length <= 1 && (
        <div className="border-t px-3 py-2">
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="rounded-full border bg-background/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {s.length > 40 ? s.slice(0, 40) + '...' : s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Deploy, scale, diagnose, optimize..."
            rows={1}
            className="flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/40"
          />
          <Button size="icon" className="h-9 w-9 flex-shrink-0" onClick={() => handleSend()} disabled={!input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
