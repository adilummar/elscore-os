#!/bin/bash
# =========================================================
# ElScore Production Server Setup Script
# Ubuntu 24.04 LTS | Node 22 | PostgreSQL | PM2 | Nginx
# =========================================================
set -e

echo "======================================================"
echo " ElScore Server Setup — Ubuntu 24.04"
echo "======================================================"

# ── 1. System Update ──────────────────────────────────────
echo "[1/8] Updating system packages..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get upgrade -y -qq
apt-get install -y -qq curl git nginx ufw unzip

# ── 2. Install Node.js 22 via NodeSource ──────────────────
echo "[2/8] Installing Node.js 22..."
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs
node -v
npm -v

# ── 3. Install PM2 globally ───────────────────────────────
echo "[3/8] Installing PM2..."
npm install -g pm2

# ── 4. Install & Configure PostgreSQL ────────────────────
echo "[4/8] Setting up PostgreSQL..."
apt-get install -y postgresql postgresql-contrib

systemctl start postgresql
systemctl enable postgresql

# Create DB, user, and grant privileges
sudo -u postgres psql <<SQL
CREATE DATABASE elscore;
CREATE USER elscore_admin WITH ENCRYPTED PASSWORD 'ElScore@Prod2026!';
GRANT ALL PRIVILEGES ON DATABASE elscore TO elscore_admin;
ALTER DATABASE elscore OWNER TO elscore_admin;
\c elscore
GRANT USAGE, CREATE ON SCHEMA public TO elscore_admin;
GRANT ALL ON SCHEMA public TO elscore_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO elscore_admin;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO elscore_admin;
SQL

echo "✅ PostgreSQL ready | DB: elscore | User: elscore_admin"

# ── 5. Clone App from GitHub ──────────────────────────────
echo "[5/8] Cloning ElScore from GitHub..."
mkdir -p /var/www/elscore
cd /var/www/elscore

if [ -d ".git" ]; then
  git pull origin main
else
  git clone https://github.com/adilummar/elscore-os.git .
fi

# ── 6. Write Production .env ──────────────────────────────
echo "[6/8] Writing production environment..."
NEXTAUTH_SECRET=$(openssl rand -base64 48)

cat > /var/www/elscore/.env.production <<EOF
# ─── PostgreSQL (Production) ───────────────────────────
DATABASE_URL="postgresql://elscore_user:STRONG_PASSWORD_HERE@localhost:5432/elscore"

# ─── NextAuth ──────────────────────────────────────────
NEXTAUTH_URL="http://200.234.39.163"   # or https://yourdomain.com
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"

# ─── Supabase ──────────────────────────────────────────
# Replace the values below with your real Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=REPLACE_ME
SUPABASE_SERVICE_ROLE_KEY=REPLACE_ME

NODE_ENV=production
EOF

chmod 600 /var/www/elscore/.env.production

# Also create .env.local pointing to production (Next.js loads this)
cp /var/www/elscore/.env.production /var/www/elscore/.env

echo "✅ Environment file written (permissions: 600)"
echo "   NEXTAUTH_SECRET = auto-generated strong secret"

# ── 7. Install deps, generate Prisma, migrate, build ─────
echo "[7/8] Installing dependencies & building..."
cd /var/www/elscore
npm ci

echo "   → Generating Prisma client..."
npx prisma generate

echo "   → Running database migrations..."
npx prisma migrate deploy

echo "   → Building Next.js (this may take 2-3 minutes)..."
npm run build

# ── 8. PM2 Setup ─────────────────────────────────────────
echo "[8/8] Configuring PM2..."
cat > /var/www/elscore/ecosystem.config.js <<'EOF'
module.exports = {
  apps: [{
    name: 'elscore',
    script: 'node_modules/.bin/next',
    args: 'start',
    cwd: '/var/www/elscore',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/pm2/elscore-error.log',
    out_file: '/var/log/pm2/elscore-out.log',
    log_file: '/var/log/pm2/elscore-combined.log',
    time: true,
    max_restarts: 10,
    restart_delay: 3000,
    watch: false
  }]
}
EOF

mkdir -p /var/log/pm2
pm2 start /var/www/elscore/ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root | tail -1 | bash

echo "✅ PM2 running & persisted across reboots"

echo "======================================================"
echo " Setup complete! App running at http://200.234.39.163"
echo "======================================================"
