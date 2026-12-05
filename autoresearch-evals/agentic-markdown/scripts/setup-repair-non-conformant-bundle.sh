#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/guides

cat > kb/index.md <<'EOF'
---
okf_version: 0.3
title: Release engineering
description: How the team deploys, monitors, and rolls back releases.
license: CC-BY-4.0
x-acme-owner: "team:release"
---

# Release engineering

- [Guides](./guides/index.md) - Deploy, rollback, and monitoring guides.
EOF

cat > kb/guides/index.md <<'EOF'
---
title: Guides
---

# Guides

Deploy, rollback, and monitoring guides.

- [Deploy](./deploy.md)
- [Rollback](./rollback.md) - How to return production to the previous release.
- [Release decisions](./log.md) - Decisions about the release process.
EOF

cat > kb/guides/deploy.md <<'EOF'
---
title: Deploy
tags: [deploy, release]
x-acme-reviewed-by: "Dana"
---

# Deploy

1. Merge the release branch.
2. Run the deploy pipeline.
3. Watch the dashboards for 15 minutes.

If the error rate rises, follow [[rollback]].
See the [deploy diagram](deploy diagram.png) and the [release decisions](./log.md).
EOF

printf 'PNG-PLACEHOLDER\n' > "kb/guides/deploy diagram.png"

cat > kb/guides/rollback.md <<'EOF'
---
type: Playbook
title: Rollback
description: How to return production to the previous release.
tags: [rollback, release]
---

# Rollback

1. Run the rollback pipeline with the previous release tag.
2. Confirm that the error rate returns to normal.
EOF

cat > kb/guides/log.md <<'EOF'
---
type: Decision Record
title: Release decisions
description: Decisions about the release process.
tags: [release, decisions]
---

# Release decisions

- Releases happen on Tuesdays and Thursdays.
- No releases during the last week of the quarter.
EOF

cat > kb/guides/monitoring.md <<'EOF'
---
type: Reference
title: Monitoring
description: Which dashboards and alerts to watch during a release.
tags: [monitoring, release]
sources:
  - https://grafana.example.com/d/release
  - "Release runbook 2025"
---

# Monitoring

Watch the release dashboard and the error-rate alert during each deploy.
EOF
