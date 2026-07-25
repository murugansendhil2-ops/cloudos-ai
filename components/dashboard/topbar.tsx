'use client';

import { Search, Bell, Command, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/components/providers/app-provider';

export function Topbar({ onOpenCommand, onOpenAssistant, onToggleSidebar }: {
  onOpenCommand: () => void;
  onOpenAssistant: () => void;
  onToggleSidebar: () => void;
}) {
  const { deployments } = useApp();
  const failed = deployments.filter((d) => d.status === 'failed').length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/50 px-4 backdrop-blur-xl md:px-6">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onToggleSidebar}>
        <Menu className="h-5 w-5" />
      </Button>

      {/* Search / Command */}
      <button
        onClick={onOpenCommand}
        className="group flex h-10 flex-1 max-w-md items-center gap-2 rounded-lg border border-input bg-background/50 px-3 text-sm text-muted-foreground transition-all hover:border-primary/40 hover:bg-accent/5"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search deployments or type a command...</span>
        <kbd className="hidden items-center gap-0.5 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium sm:flex">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <div className="flex-1" />

      <Badge variant="outline" className="gap-1.5 border-success/30 bg-success/5 text-success">
        <span className="h-1.5 w-1.5 rounded-full bg-success" />
        Cluster online
      </Badge>

      {/* AI Assistant button */}
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={onOpenAssistant}
      >
        <span className="flex h-2 w-2">
          <span className="absolute h-2 w-2 animate-ping rounded-full bg-primary opacity-75" />
          <span className="h-2 w-2 rounded-full bg-primary" />
        </span>
        <span className="hidden sm:inline">Ask DevMind AI</span>
      </Button>

      {/* Notifications */}
      <Button variant="ghost" size="icon" className="relative h-9 w-9">
        <Bell className="h-4 w-4" />
        {failed > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
            <span className="absolute h-2 w-2 animate-ping rounded-full bg-destructive opacity-75" />
            <span className="h-2 w-2 rounded-full bg-destructive" />
          </span>
        )}
      </Button>

      <ThemeToggle />

      {/* Avatar */}
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
          OP
        </div>
        <div className="hidden lg:block">
          <div className="text-sm font-medium leading-tight">Operator</div>
          <div className="text-xs text-muted-foreground">local · docker</div>
        </div>
      </div>
    </header>
  );
}
