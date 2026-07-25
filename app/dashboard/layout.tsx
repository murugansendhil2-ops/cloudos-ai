'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Topbar } from '@/components/dashboard/topbar';
import { CommandPalette } from '@/components/dashboard/command-palette';
import { AssistantDock } from '@/components/dashboard/assistant-dock';
import { Sparkles } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden md:block">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          onOpenCommand={() => setCommandOpen(true)}
          onOpenAssistant={() => setAssistantOpen(!assistantOpen)}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <AssistantDock open={assistantOpen} onOpenChange={setAssistantOpen} />

      {!assistantOpen && (
        <button
          onClick={() => setAssistantOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white shadow-lg transition-all hover:scale-110 animate-pulse-glow"
          title="Ask DevMind AI"
        >
          <Sparkles className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
