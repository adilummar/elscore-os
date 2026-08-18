#!/bin/bash
# =========================================================
# ElScore FULL Production Setup — paste this on the server
# Ubuntu 24.04 LTS | Node 22 | PostgreSQL | PM2 | Nginx
# Run: bash /root/deploy.sh
# =========================================================
set -e

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
log()  { echo -e "${GREEN}[✔]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
step() { echo -e "\n${BLUE}━━━ $1 ━━━${NC}"; }

step "1/9  System Update"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get upgrade -y -qq 2>/dev/null
apt-get install -y -qq curl git nginx ufw unzip openssl
log "System updated"

step "2/9  Node.js 22"
if ! command -v node &>/dev/null || [[ "$(node -v)" != v22* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - 2>/dev/null
  apt-get install -y nodejs
fi
log "Node $(node -v) | npm $(npm -v)"

step "3/9  PM2"
npm install -g pm2 --silent
log "PM2 $(pm2 -v)"

step "4/9  PostgreSQL"
apt-get install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

# Create DB and admin user
sudo -u postgres psql 2>/dev/null <<'SQL'
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'elscore_admin') THEN
    CREATE USER elscore_admin WITH ENCRYPTED PASSWORD 'ElScore@Prod2026!';
  END IF;
END $$;
SELECT 'User ready' AS status;
SQL

sudo -u postgres psql 2>/dev/null <<'SQL'
SELECT 'Creating DB...' AS status;
SQL

sudo -u postgres createdb -O elscore_admin elscore 2>/dev/null || true

sudo -u postgres psql -d elscore 2>/dev/null <<'SQL'
GRANT ALL PRIVILEGES ON DATABASE elscore TO elscore_admin;
GRANT USAGE, CREATE ON SCHEMA public TO elscore_admin;
GRANT ALL ON SCHEMA public TO elscore_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO elscore_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO elscore_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO elscore_admin;
SQL

log "PostgreSQL ready — DB: elscore | User: elscore_admin"

step "5/9  Clone Repository"
mkdir -p /var/www/elscore
cd /var/www/elscore

if [ -d ".git" ]; then
  warn "Repo exists, pulling latest..."
  git fetch origin
  git reset --hard origin/main
  git pull origin main
else
  git clone https://github.com/adilummar/elscore-os.git .
fi
log "Code deployed from GitHub"

step "6/9  Production Environment"
NEXTAUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')

# NOTE: Set these via environment before running, or edit directly on the server
SUPABASE_URL="${SUPABASE_URL:-https://iqozyvcclhexkfpnxqpw.supabase.co}"
SUPABASE_PUBLISHABLE_KEY="${SUPABASE_PUBLISHABLE_KEY:-REPLACE_WITH_YOUR_SUPABASE_PUBLISHABLE_KEY}"
SUPABASE_SERVICE_KEY="${SUPABASE_SERVICE_KEY:-REPLACE_WITH_YOUR_SUPABASE_SERVICE_ROLE_KEY}"

cat > /var/www/elscore/.env <<EOF
# ─── PostgreSQL ─────────────────────────────────────────
DATABASE_URL="postgresql://elscore_admin:ElScore%40Prod2026!@localhost:5432/elscore"

# ─── NextAuth ────────────────────────────────────────────
NEXTAUTH_URL="http://200.234.39.163"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"

# ─── Supabase ────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${SUPABASE_PUBLISHABLE_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_KEY}

NODE_ENV=production
EOF

chmod 600 /var/www/elscore/.env
log "Environment written (600 permissions)"

step "7/9  Install & Build"
cd /var/www/elscore

log "Installing npm dependencies..."
npm ci --prefer-offline 2>&1 | tail -5

log "Generating Prisma client..."
npx prisma generate

log "Running database migrations..."
DATABASE_URL="postgresql://elscore_admin:ElScore%40Prod2026!@localhost:5432/elscore" \
  npx prisma migrate deploy

log "Building Next.js (takes 2-3 min)..."
npm run build

log "Build complete"

step "8/9  PM2 Process Manager"
mkdir -p /var/log/pm2

cat > /var/www/elscore/ecosystem.config.js <<'JS'
module.exports = {
  apps: [{
    name: 'elscore',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    cwd: '/var/www/elscore',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/pm2/elscore-error.log',
    out_file:   '/var/log/pm2/elscore-out.log',
    log_file:   '/var/log/pm2/elscore-combined.log',
    time: true,
    max_restarts: 10,
    restart_delay: 3000,
    watch: false
  }]
}
JS

pm2 delete elscore 2>/dev/null || true
pm2 start /var/www/elscore/ecosystem.config.js
pm2 save
env PATH="$PATH:/usr/bin" pm2 startup systemd -u root --hp /root | grep "sudo" | bash || true
log "PM2 running in cluster mode"

step "9/9  Nginx + Firewall"
cat > /etc/nginx/sites-available/elscore <<'NGINX'
server {
    listen 80;
    server_name 200.234.39.163 _;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 50M;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;

    # Serve Next.js static assets directly (fast)
    location /_next/static/ {
        alias /var/www/elscore/.next/static/;
        expires 365d;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    location /favicon.ico {
        alias /var/www/elscore/public/favicon.ico;
        access_log off;
    }

    # Proxy everything else to Next.js
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
        proxy_send_timeout 300s;
    }
}
NGINX

rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/elscore /etc/nginx/sites-enabled/elscore
nginx -t
systemctl enable nginx
systemctl reload nginx
log "Nginx configured"

ufw --force enable
ufw allow OpenSSH
ufw allow 'Nginx Full'
log "Firewall: SSH + HTTP open"

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅  ELSCORE IS LIVE!                            ║${NC}"
echo -e "${GREEN}║                                                    ║${NC}"
echo -e "${GREEN}║   URL: http://200.234.39.163                       ║${NC}"
echo -e "${GREEN}║   DB:  elscore @ localhost:5432                    ║${NC}"
echo -e "${GREEN}║   DB User: elscore_admin                           ║${NC}"
echo -e "${GREEN}║   DB Pass: ElScore@Prod2026!                       ║${NC}"
echo -e "${GREEN}║                                                    ║${NC}"
echo -e "${GREEN}║   PM2 logs: pm2 logs elscore                       ║${NC}"
echo -e "${GREEN}║   Restart:  pm2 restart elscore                    ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
