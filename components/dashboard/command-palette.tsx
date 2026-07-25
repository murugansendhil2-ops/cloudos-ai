'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Rocket, Database, Activity, Bot, GitBranch,
  Settings, Search, Brain, Cloud,
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useApp } from '@/components/providers/app-provider';
import { FRAMEWORK_LABELS } from '@/lib/types';

const commands = [
  { label: 'Go to Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'View Deployments', href: '/dashboard/deployments', icon: Rocket },
  { label: 'Manage Databases', href: '/dashboard/services', icon: Database },
  { label: 'Open Monitoring', href: '/dashboard/monitoring', icon: Activity },
  { label: 'AI Agents', href: '/dashboard/agents', icon: Bot },
  { label: 'Pipelines', href: '/dashboard/automations', icon: GitBranch },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const { deployments, services } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const results: { label: string; sub?: string; href: string; icon: any }[] = [...commands];

  if (query) {
    deployments.filter(d => d.name.toLowerCase().includes(query.toLowerCase())).slice(0, 4).forEach(d => {
      results.push({ label: d.name, sub: `Deployment · ${FRAMEWORK_LABELS[d.framework]} · ${d.status}`, href: '/dashboard/deployments', icon: Rocket });
    });
    services.filter(s => s.name.toLowerCase().includes(query.toLowerCase())).slice(0, 4).forEach(s => {
      results.push({ label: s.name, sub: `Service · ${s.kind}`, href: '/dashboard/services', icon: Database });
    });
  }

  const filtered = query
    ? results.filter(r => r.label.toLowerCase().includes(query.toLowerCase()))
    : results;

  const handleSelect = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[20%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deployments, services, or type a command..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">ESC</kbd>
        </div>
        <div className="max-h-[400px] overflow-y-auto scrollbar-thin p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No results found</div>
          ) : (
            filtered.map((item, i) => (
              <button
                key={i}
                onClick={() => handleSelect(item.href)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent/10"
              >
                <item.icon className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <div className="font-medium">{item.label}</div>
                  {item.sub && <div className="text-xs text-muted-foreground">{item.sub}</div>}
                </div>
              </button>
            ))
          )}
        </div>
        <div className="border-t px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Brain className="h-3 w-3 text-primary" />
            <span>Powered by DevMind AI — try &quot;deploy orders api&quot; or &quot;restart worker&quot;</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
