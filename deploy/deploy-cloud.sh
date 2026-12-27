#!/usr/bin/env bash
# Retired. This script used to unpack the web build into /var/www/quantcooks and
# install the static Caddyfile, which served every editor without a sign-in
# check. The live site is the gated Node server (quantcooks.service on
# 127.0.0.1:5173). Deploy through .github/workflows/deploy-oci.yml instead.
set -euo pipefail
echo "deploy-cloud.sh is retired: it bypassed the QuantID sign-in gate." >&2
echo "Use the deploy-oci.yml workflow (quantcooks.service on 127.0.0.1:5173)." >&2
exit 1
