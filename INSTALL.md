# CloudOS AI — Linux Server Install Guide

This guide walks you through installing **CloudOS AI** on a Linux server
(Ubuntu / Debian / any modern distro) using the one-click installer.

The installer brings up two containers: **PostgreSQL** (your database) and the
**CloudOS AI dashboard** (the Next.js app). Everything runs on your server —
no cloud account required.

---

## What you need

| Requirement | Notes |
|---|---|
| A Linux server | Ubuntu 20.04+, Debian 11+, or any distro with Docker support |
| 1 GB RAM minimum | 2 GB+ recommended for production |
| 10 GB free disk | For the database and container images |
| Root or sudo access | Only needed to install Docker (once) |
| Open port 3000 | The dashboard runs on port 3000 by default (configurable) |

---

## Step 1 — Get the code on your server

**Option A: Clone from Git** (if you pushed the project to a repo)

```bash
git clone https://your-repo-url/cloudos-ai.git
cd cloudos-ai
```

**Option B: Upload the folder** (scp / rsync from your machine)

```bash
# from your local machine
scp -r cloudos-ai user@your-server-ip:~/
ssh user@your-server-ip
cd ~/cloudos-ai
```

---

## Step 2 — Run the one-click installer

From inside the project folder:

```bash
chmod +x install.sh
./install.sh
```

The installer does everything for you:

1. **Checks for Docker** — installs it automatically on Ubuntu/Debian if missing.
2. **Checks for Docker Compose** — installs the plugin if missing.
3. **Generates a `.env` file** — with a secure, random Postgres password.
4. **Builds and starts the containers** — app + PostgreSQL.
5. **Applies the database schema + seed data** — tables, indexes, RLS, and demo rows.
6. **Waits for the app to respond** and prints your dashboard URL.

When it finishes, you'll see something like:

```
Dashboard:   http://192.168.1.50:3000
```

Open that URL in your browser — your CloudOS AI dashboard is live.

---

## Step 3 — (Optional) Wire up Supabase

By default, the dashboard talks to a Supabase project for its data. To point
it at your Supabase project, edit `.env`:

```bash
nano .env
```

Set these two values (found in your Supabase project's **Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Then rebuild so the values are baked into the app:

```bash
docker compose -f docker-compose.selfhost.yml up -d --build
```

> **Fully local mode:** If you don't want to use Supabase at all, you can run
> a local Supabase stack (see [supabase.com/docs](https://supabase.com/docs))
> and point the two `NEXT_PUBLIC_SUPABASE_*` vars at your local instance.

---

## Step 4 — (Optional) Put it behind a real domain with HTTPS

The `docker-compose.selfhost.yml` file includes a commented-out **Traefik**
reverse proxy block. To enable auto-SSL on a real domain:

1. Point your domain's DNS A-record to your server's IP.
2. Edit `.env` and set:
   ```env
   APP_DOMAIN=cloudos.yourdomain.com
   LETSENCRYPT_EMAIL=you@yourdomain.com
   ```
3. Uncomment the entire `traefik:` service block in
   `docker-compose.selfhost.yml` (and the `cloudos-letsencrypt:` volume).
4. Re-run:
   ```bash
   docker compose -f docker-compose.selfhost.yml up -d --build
   ```

Traefik will auto-request a free Let's Encrypt certificate and redirect HTTP
to HTTPS. Your dashboard will be at `https://cloudos.yourdomain.com`.

---

## Managing your installation

All commands use Docker Compose from the project folder.

| Action | Command |
|---|---|
| **View live logs** | `docker compose -f docker-compose.selfhost.yml logs -f` |
| **Stop the stack** | `docker compose -f docker-compose.selfhost.yml down` |
| **Restart** | `docker compose -f docker-compose.selfhost.yml restart` |
| **Update to a new version** | `git pull && docker compose -f docker-compose.selfhost.yml up -d --build` |
| **Check container status** | `docker compose -f docker-compose.selfhost.yml ps` |

### Database access

```bash
# open a Postgres shell
docker exec -it cloudos-db psql -U cloudos -d cloudos

# re-apply the schema + seeds (safe to re-run, it's idempotent)
docker exec -i cloudos-db psql -U cloudos -d cloudos < db/schema.sql
```

---

## File reference

| File | Purpose |
|---|---|
| `install.sh` | One-click installer — run this to start everything |
| `docker-compose.selfhost.yml` | Defines the app + Postgres (+ optional Traefik) |
| `Dockerfile` | Multi-stage build that produces a tiny production image |
| `.env.example` | Template for environment config (copy to `.env`) |
| `db/schema.sql` | Bundled schema + seed data (idempotent, safe to re-run) |
| `supabase/migrations/` | The same migration as applied via Supabase MCP |

---

## Troubleshooting

**Port 3000 is already in use**
Edit `.env` and change `APP_PORT=3000` to another port (e.g. `8080`), then:
`docker compose -f docker-compose.selfhost.yml up -d`

**Docker permission denied**
Your user isn't in the docker group. Run: `sudo usermod -aG docker $USER`,
then log out and back in.

**Dashboard loads but shows no data**
The seed data lives in the bundled Postgres. If you pointed the app at a
Supabase project instead, make sure the migration was applied there (it was,
if you used the platform's database tooling). To re-apply locally:
`docker exec -i cloudos-db psql -U cloudos -d cloudos < db/schema.sql`

**App won't start — check the logs**
`docker compose -f docker-compose.selfhost.yml logs app`

**Want a fresh database**
This will delete all data — only do this on a fresh install:
```bash
docker compose -f docker-compose.selfhost.yml down -v
./install.sh
```
