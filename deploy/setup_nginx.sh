#!/bin/bash
# =========================================================
# ElScore Nginx Configuration Script
# =========================================================
set -e

echo "[Nginx] Writing reverse proxy configuration..."

cat > /etc/nginx/sites-available/elscore <<'NGINX'
server {
    listen 80;
    server_name 200.234.39.163;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # File upload limit (increase if you have file uploads)
    client_max_body_size 50M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    # Next.js static assets — served directly by Nginx for speed
    location /_next/static/ {
        alias /var/www/elscore/.next/static/;
        expires 365d;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Public folder
    location /public/ {
        alias /var/www/elscore/public/;
        expires 30d;
        add_header Cache-Control "public";
        access_log off;
    }

    # All other requests → Next.js app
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
    }
}
NGINX

# Enable the site
rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/elscore /etc/nginx/sites-enabled/elscore

# Test config
nginx -t

# Reload
systemctl reload nginx
systemctl enable nginx

echo "✅ Nginx configured and running"

# ── Firewall ────────────────────────────────────────────
echo "[Firewall] Configuring UFW..."
ufw --force enable
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw status

echo "✅ Firewall active: SSH + HTTP/HTTPS allowed"
