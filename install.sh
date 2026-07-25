#!/usr/bin/env bash
# ============================================================================
# CloudOS AI — one-click installer for Linux servers
# ============================================================================
# Usage:
#   curl -fsSL https://your.host/install.sh | bash
#   # or, after cloning:
#   chmod +x install.sh && ./install.sh
#
# What it does:
#   1. Checks for Docker + Docker Compose (installs Docker if missing on apt)
#   2. Generates a secure .env if none exists
#   3. Builds and starts the app + Postgres containers
#   4. Applies db/schema.sql (tables, indexes, RLS, seeds) to the database
#   5. Waits for the app to respond and prints the dashboard URL
# ============================================================================

set -euo pipefail

# Pretty printing
BOLD="\033[1m"; DIM="\033[2m"; GREEN="\033[32m"; YELLOW="\033[33m"
RED="\033[31m"; BLUE="\033[34m"; PURPLE="\033[35m"; RESET="\033[0m"
info()  { printf "${BLUE}▸${RESET} %s\n" "$1"; }
ok()    { printf "${GREEN}✓${RESET} %s\n" "$1"; }
warn()  { printf "${YELLOW}!${RESET} %s\n" "$1"; }
err()   { printf "${RED}✗${RESET} %s\n" "$1" >&2; }
title() { printf "\n${BOLD}${PURPLE}╔══ CloudOS AI ══╗${RESET}\n${BOLD}${PURPLE}╚══ %s ══╝${RESET}\n\n" "$1"; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

title "one-click installer"

# ----------------------------------------------------------------------------
# 1. Preflight checks
# ----------------------------------------------------------------------------
info "Checking prerequisites..."

if [[ $EUID -eq 0 ]]; then
  warn "Running as root — containers will run, but consider a non-root user."
fi

need_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    return 1
  fi
  return 0
}

# Docker
if ! need_cmd docker; then
  warn "Docker not found. Attempting automatic install (Debian/Ubuntu only)..."
  if need_cmd apt-get; then
    info "Installing Docker via the official get-docker script..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable --now docker || true
    usermod -aG docker "${USER:-$(whoami)}" 2>/dev/null || true
    ok "Docker installed. You may need to log out/in for group changes."
  else
    err "Docker is not installed and this isn't an apt-based system."
    err "Install Docker manually: https://docs.docker.com/engine/install/"
    exit 1
  fi
else
  ok "Docker found: $(docker --version)"
fi

# Docker Compose (v2 plugin or standalone)
COMPOSE=""
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
  ok "Docker Compose v2 found."
elif need_cmd docker-compose; then
  COMPOSE="docker-compose"
  ok "docker-compose (standalone) found."
else
  warn "Docker Compose not found. Installing the compose plugin (apt)..."
  if need_cmd apt-get; then
    apt-get update -qq && apt-get install -y -qq docker-compose-plugin
    COMPOSE="docker compose"
    ok "Docker Compose plugin installed."
  else
    err "Docker Compose is required. Install it: https://docs.docker.com/compose/install/"
    exit 1
  fi
fi

# ----------------------------------------------------------------------------
# 2. Generate .env if missing
# ----------------------------------------------------------------------------
if [[ ! -f .env ]]; then
  info "No .env found — generating one from .env.example..."
  if [[ -f .env.example ]]; then
    cp .env.example .env
  else
    # Minimal fallback if .env.example is absent
    cat > .env <<'ENV'
APP_PORT=3000
APP_DOMAIN=cloudos.local
POSTGRES_USER=cloudos
POSTGRES_PASSWORD=REPLACE_ME
POSTGRES_DB=cloudos
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
ENV
  fi

  # Generate a strong random Postgres password
  GEN_PASS="$(openssl rand -base64 24 2>/dev/null || head -c 24 /dev/urandom | base64)"
  # sed in-place that works on both GNU and BSD sed
  sed -i.bak "s|POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=${GEN_PASS}|" .env && rm -f .env.bak
  ok ".env created with a generated Postgres password."
  warn "Review .env and set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY"
  warn "if you want the dashboard wired to a Supabase project."
else
  ok ".env already exists — keeping your settings."
fi

# Load env so the compose file can read vars (compose reads .env automatically,
# but we also need POSTGRES_* below for the SQL apply step).
set -a
# shellcheck disable=SC1091
source .env 2>/dev/null || true
set +a

PGUSER="${POSTGRES_USER:-cloudos}"
PGPASS="${POSTGRES_PASSWORD:-cloudos_secret}"
PGDB="${POSTGRES_DB:-cloudos}"
APP_PORT="${APP_PORT:-3000}"

# ----------------------------------------------------------------------------
# 3. Build & start the stack
# ----------------------------------------------------------------------------
title "building containers"
info "Building and starting CloudOS AI (app + postgres)..."
$COMPOSE -f docker-compose.selfhost.yml up -d --build

ok "Containers started."

# ----------------------------------------------------------------------------
# 4. Wait for Postgres, then apply schema + seeds
# ----------------------------------------------------------------------------
title "database setup"
info "Waiting for Postgres to accept connections..."

wait_for_pg() {
  for i in $(seq 1 40); do
    if docker exec cloudos-db pg_isready -U "$PGUSER" -d "$PGDB" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  return 1
}

if wait_for_pg; then
  ok "Postgres is ready."
else
  err "Postgres did not become ready in time. Check: docker logs cloudos-db"
  exit 1
fi

info "Applying schema + seed data from db/schema.sql..."
if docker exec -i cloudos-db psql -U "$PGUSER" -d "$PGDB" -v ON_ERROR_STOP=1 < db/schema.sql > /tmp/cloudos-schema.log 2>&1; then
  ok "Schema applied. Tables, indexes, RLS, and seed rows are in place."
else
  warn "Schema apply reported an error. See /tmp/cloudos-schema.log"
  warn "Continuing — you can re-run: docker exec -i cloudos-db psql -U $PGUSER -d $PGDB < db/schema.sql"
fi

# ----------------------------------------------------------------------------
# 5. Wait for the app and print the URL
# ----------------------------------------------------------------------------
title "starting dashboard"
info "Waiting for the app to respond on port ${APP_PORT}..."

wait_for_app() {
  for i in $(seq 1 40); do
    if curl -fsS "http://localhost:${APP_PORT}" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  return 1
}

if wait_for_app; then
  ok "App is responding."
else
  warn "App didn't respond within 40s. It may still be starting."
  warn "Check: docker logs cloudos-app"
fi

# ----------------------------------------------------------------------------
# 6. Summary
# ----------------------------------------------------------------------------
SERVER_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
[[ -z "$SERVER_IP" ]] && SERVER_IP="localhost"

title "install complete"
printf "${GREEN}CloudOS AI is running.${RESET}\n\n"
printf "  Dashboard:   ${BOLD}http://${SERVER_IP}:${APP_PORT}${RESET}\n"
printf "  Local:       ${BOLD}http://localhost:${APP_PORT}${RESET}\n\n"
printf "${DIM}Manage your stack:${RESET}\n"
printf "  Logs:        ${BOLD}$COMPOSE -f docker-compose.selfhost.yml logs -f${RESET}\n"
printf "  Stop:        ${BOLD}$COMPOSE -f docker-compose.selfhost.yml down${RESET}\n"
printf "  Restart:     ${BOLD}$COMPOSE -f docker-compose.selfhost.yml restart${RESET}\n"
printf "  Update:      ${BOLD}git pull && $COMPOSE -f docker-compose.selfhost.yml up -d --build${RESET}\n\n"
printf "${DIM}Database:${RESET}\n"
printf "  Connect:     ${BOLD}docker exec -it cloudos-db psql -U $PGUSER -d $PGDB${RESET}\n"
printf "  Re-seed:     ${BOLD}docker exec -i cloudos-db psql -U $PGUSER -d $PGDB < db/schema.sql${RESET}\n\n"
printf "${YELLOW}Next:${RESET} Open the dashboard URL in your browser. Demo deployments,\n"
printf "databases, and AI agent activity are pre-loaded.\n"
