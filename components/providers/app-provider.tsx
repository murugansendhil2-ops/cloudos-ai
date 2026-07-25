'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import type {
  Deployment,
  Service,
  AIAction,
  ConversationMessage,
  DeploymentFramework,
  DeploymentType,
  Environment,
  ServiceKind,
} from '@/lib/types';
import { supabase } from '@/lib/supabase/client';
import { seedDeployments, seedServices, seedAIActions } from '@/lib/seed-data';

interface NewDeploymentInput {
  name: string;
  framework: DeploymentFramework;
  type: DeploymentType;
  source?: Deployment['source'];
  repo_url?: string | null;
  branch?: string;
  environment?: Environment;
  memory_limit_mb?: number;
  cpu_limit?: number;
  replicas?: number;
}

interface NewServiceInput {
  name: string;
  kind: ServiceKind;
  version?: string;
  storage_gb?: number;
  memory_limit_mb?: number;
}

interface AppState {
  deployments: Deployment[];
  services: Service[];
  aiActions: AIAction[];
  conversation: ConversationMessage[];
  loading: boolean;
  error: string | null;
  addDeployment: (input: NewDeploymentInput) => Promise<Deployment | null>;
  updateDeployment: (id: string, patch: Partial<Deployment>) => Promise<void>;
  deleteDeployment: (id: string) => Promise<void>;
  deployDeployment: (id: string) => Promise<void>;
  addService: (input: NewServiceInput) => Promise<Service | null>;
  updateService: (id: string, patch: Partial<Service>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  addAIAction: (action: Partial<AIAction>) => Promise<AIAction | null>;
  updateAIAction: (id: string, patch: Partial<AIAction>) => Promise<void>;
  addConversationMessage: (msg: Partial<ConversationMessage>) => void;
  clearConversation: () => void;
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

const CONV_KEY = 'cloudos-conversation-v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [aiActions, setAIActions] = useState<AIAction[]>([]);
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    const [depRes, svcRes, actRes] = await Promise.all([
      supabase.from('deployments').select('*').order('created_at', { ascending: false }),
      supabase.from('services').select('*').order('created_at', { ascending: false }),
      supabase.from('ai_actions').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    let hadError = false;
    let message: string | null = null;

    if (depRes.error) {
      hadError = true;
      message = depRes.error.message;
      setDeployments(seedDeployments());
    } else {
      setDeployments((depRes.data as Deployment[]) ?? []);
    }

    if (svcRes.error) {
      hadError = true;
      message = svcRes.error.message;
      setServices(seedServices());
    } else {
      setServices((svcRes.data as Service[]) ?? []);
    }

    if (actRes.error) {
      hadError = true;
      message = actRes.error.message;
      setAIActions(seedAIActions());
    } else {
      setAIActions((actRes.data as AIAction[]) ?? []);
    }

    if (hadError && message) {
      setError('Running in offline mode — showing local sample data.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(CONV_KEY);
      if (raw) setConversation(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(CONV_KEY, JSON.stringify(conversation));
    } catch {}
  }, [conversation]);

  const addDeployment = useCallback(async (input: NewDeploymentInput) => {
    const insert = {
      name: input.name,
      framework: input.framework,
      type: input.type,
      source: input.source ?? 'github',
      repo_url: input.repo_url ?? null,
      branch: input.branch ?? 'main',
      status: 'draft',
      environment: input.environment ?? 'production',
      memory_limit_mb: input.memory_limit_mb ?? 512,
      cpu_limit: input.cpu_limit ?? 0.5,
      replicas: input.replicas ?? 1,
      health: 'unknown',
    };
    const { data, error: err } = await supabase
      .from('deployments')
      .insert(insert)
      .select()
      .single();
    if (err) {
      setError(err.message);
      return null;
    }
    const row = data as Deployment;
    setDeployments((prev) => [row, ...prev]);
    return row;
  }, []);

  const updateDeployment = useCallback(async (id: string, patch: Partial<Deployment>) => {
    const { error: err } = await supabase.from('deployments').update(patch).eq('id', id);
    if (err) { setError(err.message); return; }
    setDeployments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch, updated_at: new Date().toISOString() } : d))
    );
  }, []);

  const deleteDeployment = useCallback(async (id: string) => {
    const { error: err } = await supabase.from('deployments').delete().eq('id', id);
    if (err) { setError(err.message); return; }
    setDeployments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const deployDeployment = useCallback(async (id: string) => {
    const target = deployments.find((d) => d.id === id);
    if (!target) return;
    // Simulate a deployment lifecycle: queued -> building -> deploying -> running
    await updateDeployment(id, { status: 'queued', health: 'unknown' });
    setTimeout(() => updateDeployment(id, { status: 'building' }), 600);
    setTimeout(() => updateDeployment(id, { status: 'deploying' }), 1400);
    setTimeout(() => {
      updateDeployment(id, {
        status: 'running',
        health: 'healthy',
        last_deployed_at: new Date().toISOString(),
        image: target.image ?? `cloudos/${target.name.toLowerCase().replace(/\s+/g, '-')}:latest`,
      });
    }, 2400);
  }, [deployments, updateDeployment]);

  const addService = useCallback(async (input: NewServiceInput) => {
    const insert = {
      name: input.name,
      kind: input.kind,
      version: input.version ?? 'latest',
      status: 'provisioning',
      storage_gb: input.storage_gb ?? 10,
      memory_limit_mb: input.memory_limit_mb ?? 512,
      health: 'unknown',
    };
    const { data, error: err } = await supabase
      .from('services')
      .insert(insert)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    const row = data as Service;
    setServices((prev) => [row, ...prev]);
    // Simulate provisioning -> running
    setTimeout(() => {
      supabase.from('services').update({ status: 'running', health: 'healthy' }).eq('id', row.id)
        .then(() => {
          setServices((prev) =>
            prev.map((s) => (s.id === row.id ? { ...s, status: 'running', health: 'healthy' } : s))
          );
        });
    }, 1500);
    return row;
  }, []);

  const updateService = useCallback(async (id: string, patch: Partial<Service>) => {
    const { error: err } = await supabase.from('services').update(patch).eq('id', id);
    if (err) { setError(err.message); return; }
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch, updated_at: new Date().toISOString() } : s))
    );
  }, []);

  const deleteService = useCallback(async (id: string) => {
    const { error: err } = await supabase.from('services').delete().eq('id', id);
    if (err) { setError(err.message); return; }
    setServices((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addAIAction = useCallback(async (action: Partial<AIAction>) => {
    const insert = {
      deployment_id: action.deployment_id ?? null,
      intent: action.intent ?? 'diagnose',
      prompt: action.prompt ?? '',
      plan: action.plan ?? null,
      status: action.status ?? 'proposed',
      result: action.result ?? null,
    };
    const { data, error: err } = await supabase
      .from('ai_actions')
      .insert(insert)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    const row = data as AIAction;
    setAIActions((prev) => [row, ...prev]);
    return row;
  }, []);

  const updateAIAction = useCallback(async (id: string, patch: Partial<AIAction>) => {
    const { error: err } = await supabase.from('ai_actions').update(patch).eq('id', id);
    if (err) { setError(err.message); return; }
    setAIActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch, updated_at: new Date().toISOString() } : a))
    );
  }, []);

  const addConversationMessage = useCallback((msg: Partial<ConversationMessage>) => {
    setConversation((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: msg.role ?? 'user',
        content: msg.content ?? '',
        created_at: new Date().toISOString(),
      },
    ]);
  }, []);

  const clearConversation = useCallback(() => setConversation([]), []);

  const refresh = useCallback(async () => {
    setLoading(true);
    await loadAll();
  }, [loadAll]);

  return (
    <AppContext.Provider
      value={{
        deployments,
        services,
        aiActions,
        conversation,
        loading,
        error,
        addDeployment,
        updateDeployment,
        deleteDeployment,
        deployDeployment,
        addService,
        updateService,
        deleteService,
        addAIAction,
        updateAIAction,
        addConversationMessage,
        clearConversation,
        refresh,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
