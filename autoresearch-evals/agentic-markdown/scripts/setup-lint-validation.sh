#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root) with
# deliberate structural defects that the linter reports.
set -euo pipefail
mkdir -p kb/guide

cat > kb/index.md <<'EOT'
---
okf_version: "0.3"
title: Service guide
description: Setup and operations docs for the service.
---

# Service guide

Overview of the service and how its docs are organized.

- [Guide](./guide/index.md) - Setup and operations guides.

See the [historical notes](./notes-that-do-not-exist.md) for background.
EOT

cat > kb/guide/index.md <<'EOT'
---
title: Guide
---

# Guide

Setup and operations guides.

- [Setup](./setup.md) - How to set up the service for the first time.
EOT

cat > kb/guide/setup.md <<'EOT'
---
type: Procedure
title: Setup
description: How to set up the service for the first time.
tags: [guide, setup]
---

# Setup

1. Install the CLI.
2. Run `service init`.
3. Continue with [[operations]] once the service is up.
EOT

cat > kb/guide/operations.md <<'EOT'
---
type: Procedure
title: Operations
tags: [guide]
---

# Operations

Restart the service with `service restart`. Check health at `/healthz`.
EOT
