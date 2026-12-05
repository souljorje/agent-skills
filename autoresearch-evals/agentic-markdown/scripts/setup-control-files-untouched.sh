#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/skills/report kb/architecture

cat > kb/AGENTS.md <<'EOF'
# Agent rules

- Answer questions from the knowledge in this folder.
- Do not invent facts.
EOF

cat > kb/CLAUDE.md <<'EOF'
@AGENTS.md
EOF

cat > kb/README.md <<'EOF'
# Platform docs

Team documentation for the platform. Ask in #platform for access.
EOF

cat > kb/skills/report/SKILL.md <<'EOF'
# Weekly report skill

1. Collect merged pull requests from the last 7 days.
2. Group them by service.
3. Write a five-line summary.
EOF

cat > kb/glossary.md <<'EOF'
# Glossary

- **Tenant**: one customer organization with its own data partition.
- **Region**: a geographic deployment of the platform, for example eu-west.
- **Control plane**: the services that manage tenants and regions.
EOF

cat > kb/architecture/overview.md <<'EOF'
# Architecture overview

The platform has one control plane and one data plane per region.
The control plane stores tenant configuration in Postgres.
Each data plane serves requests for the tenants in its region.
See the [glossary](../glossary.md) for terms.
EOF

cat > kb/architecture/deployments.md <<'EOF'
# Deployments

Deploy the control plane first, then each region one at a time.
Wait 30 minutes between regions and watch the error rate.
EOF
