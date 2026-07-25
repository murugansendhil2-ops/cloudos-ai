'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Cloud, ArrowRight, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/providers/auth-provider';

export default function SignUpPage() {
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signUp(email, password, fullName, orgName);
    setLoading(false);
    if (error) {
      toast({ title: 'Sign up failed', description: error, variant: 'destructive' });
    } else {
      toast({
        title: 'Account created!',
        description: 'Your CloudOS cluster is being provisioned...',
      });
      router.push('/dashboard');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-20" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />

      <div className="relative z-10 grid min-h-screen lg:grid-cols-2">
        {/* Left side - form */}
        <div className="flex flex-col items-center justify-center px-6 py-12">
          <Link href="/" className="mb-8 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent glow">
              <Cloud className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">CloudOS</span>
            <span className="ml-0.5 text-sm font-semibold text-primary">AI</span>
          </Link>

          <div className="w-full max-w-md glass-card rounded-2xl p-8 animate-scale-in">
            <h1 className="font-display text-2xl font-bold">Launch your cluster</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Deploy apps with an AI DevOps engineer — free to start</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" placeholder="Sarah Chen" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization</Label>
                <Input id="orgName" placeholder="Acme Inc." value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Work Email</Label>
                <Input id="email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create Cluster <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
            </p>
          </div>
        </div>

        {/* Right side - benefits */}
        <div className="hidden items-center justify-center bg-secondary/30 p-12 lg:flex">
          <div className="max-w-md">
            <h2 className="font-display text-3xl font-bold leading-tight">
              Your infrastructure, <span className="gradient-text">managed by AI</span>
            </h2>
            <ul className="mt-8 space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 animate-slide-up">
                  <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-success/15">
                    <Check className="h-3 w-3 text-success" />
                  </div>
                  <span className="text-sm text-muted-foreground">{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
                  <Cloud className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold">DevMind AI</div>
                  <div className="text-xs text-muted-foreground">Your AI DevOps engineer is ready</div>
                </div>
              </div>
              <p className="mt-3 text-sm italic text-muted-foreground">
                "I detected your Django app, generated a Dockerfile, provisioned Postgres and Redis, and deployed it to your local cluster. Health checks are passing — you're live."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const benefits = [
  'Deploy 20+ frameworks with one click — Next.js, Django, FastAPI, Go, Rust',
  'AI auto-generates Dockerfiles, compose, and nginx/Traefik configs',
  'Managed PostgreSQL, MySQL, MongoDB, Redis, and Kafka',
  'Chat with your infrastructure in natural language',
  '12 specialized AI agents monitoring and optimizing 24/7',
  'Automatic SSL, backups, scaling, and rollback',
  'Runs locally on Docker — no cloud required to start',
];
