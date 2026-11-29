#!/usr/bin/env bash
set -euo pipefail

echo "=== QuantCooks Sovereign Video Editor Cloud Deployment ==="

TARGET_DIR="/var/www/quantcooks"
RELEASE_TAR="/tmp/quantcooks-release.tar.gz"

if [ ! -f "$RELEASE_TAR" ]; then
    echo "Error: Release archive $RELEASE_TAR not found."
    exit 1
fi

sudo mkdir -p "$TARGET_DIR"
sudo tar -xzf "$RELEASE_TAR" -C "$TARGET_DIR"
sudo chown -R www-data:www-data "$TARGET_DIR" 2>/dev/null || true

# Update Caddy configuration if Caddyfile is present
if [ -f "$TARGET_DIR/deploy/Caddyfile" ]; then
    echo "Configuring Caddy for cooks.quantrinity.in..."
    sudo cp "$TARGET_DIR/deploy/Caddyfile" /etc/caddy/vhosts/cooks.quantrinity.in.caddy 2>/dev/null || true
    sudo systemctl reload caddy 2>/dev/null || true
fi

echo "QuantCooks web bundle deployed to $TARGET_DIR."
