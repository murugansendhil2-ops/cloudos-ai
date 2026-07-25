'use client';

import Link from 'next/link';
import {
  ArrowRight, Sparkles, Rocket, Database, Bot, Zap, Activity,
  Brain, Cloud, Server, GitBranch, ShieldCheck, Boxes, Terminal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-30" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 -right-40 h-[400px] w-[400px] rounded-full bg-accent/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 -left-40 h-[400px] w-[400px] rounded-full bg-chart-2/10 blur-[100px]" />

      {/* Nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent glow">
            <Cloud className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">CloudOS</span>
          <span className="ml-0.5 text-sm font-semibold text-primary">AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
          <Link href="/signup"><Button size="sm" className="gap-1.5">Get Started <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24 text-center">
        <Badge variant="outline" className="mb-6 gap-1.5 border-primary/30 bg-primary/5 px-3 py-1 text-primary animate-fade-in">
          <Sparkles className="h-3 w-3" />
          AI Cloud Operating System · Run on your laptop, scale to the cloud
        </Badge>
        <h1 className="mx-auto max-w-4xl font-display text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl animate-slide-up">
          Deploy anything,
          <br />
          <span className="gradient-text">managed by AI</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground animate-slide-up" style={{ animationDelay: '0.1s' }}>
          CloudOS AI is an AI DevOps engineer that deploys websites, APIs, containers, databases,
          and AI models with one click. It generates Dockerfiles, fixes crashes, scales automatically,
          and runs entirely on your local Docker — no cloud required.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <Link href="/signup">
            <Button size="lg" className="gap-2 px-8 text-base glow-strong">
              Start Deploying <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg" className="px-8 text-base">View Live Demo</Button>
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Runs locally on Docker · k3s · Traefik · No cloud required</p>
      </section>

      {/* Feature grid */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div key={f.title} className="group glass-card relative overflow-hidden rounded-2xl p-6 transition-all hover:border-primary/30 hover:glow animate-slide-up" style={{ animationDelay: `${0.3 + i * 0.05}s` }}>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="glass-card grid grid-cols-2 gap-8 rounded-3xl p-10 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-3xl font-bold gradient-text">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="glass-card relative overflow-hidden rounded-3xl p-12 text-center">
          <div className="pointer-events-none absolute inset-0 gradient-bg" />
          <div className="relative">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Ready to deploy with AI?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Join developers using CloudOS AI to ship faster with an AI DevOps engineer that never sleeps.
            </p>
            <Link href="/signup">
              <Button size="lg" className="mt-8 gap-2 px-8 text-base glow-strong">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
              <Cloud className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold">CloudOS AI</span>
            <span className="text-sm text-muted-foreground">— AI Cloud Operating System</span>
          </div>
          <p className="text-sm text-muted-foreground">Built for developers who ship.</p>
        </div>
      </footer>
    </div>
  );
}

const features = [
  { icon: Rocket, title: 'One-Click Deploy', desc: 'Deploy Next.js, React, Django, FastAPI, Go, Rust, and more. AI auto-generates Dockerfiles, compose, and nginx configs.' },
  { icon: Bot, title: 'AI DevOps Engineer', desc: 'Chat in plain English: "Deploy my Django app", "Why is it crashing?", "Scale to 5 replicas". AI executes after your approval.' },
  { icon: Database, title: 'Managed Databases', desc: 'Provision PostgreSQL, MySQL, MongoDB, Redis, Kafka, and more with backups, scaling, and connection management.' },
  { icon: Activity, title: 'Monitoring & Alerts', desc: 'Real-time CPU, RAM, disk, and container health. Prometheus, Grafana, and Loki integration out of the box.' },
  { icon: GitBranch, title: 'CI/CD Pipelines', desc: 'Auto-build, test, and deploy on every git push. Health checks, automatic rollback, and Slack/Discord notifications.' },
  { icon: ShieldCheck, title: 'Security & Backups', desc: 'SSL via Let\'s Encrypt, RBAC, secrets vault, container isolation, and automatic incremental backups with restore.' },
];

const stats = [
  { value: '20+', label: 'Frameworks supported' },
  { value: '9', label: 'Database engines' },
  { value: '12', label: 'AI agents' },
  { value: '100%', label: 'Local-first' },
];
