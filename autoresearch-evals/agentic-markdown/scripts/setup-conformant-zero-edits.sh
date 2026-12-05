#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/metrics kb/meetings kb/brand

cat > kb/README.md <<'EOF'
# Finance knowledge

This folder is an OKF bundle. Start at index.md.
EOF

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Acme finance
description: Finance metrics, meeting notes, and brand assets for Acme. Use it for revenue questions and past decisions.
license: CC-BY-4.0
x-acme-owner: "team:finance"
---

# Acme finance

Finance metrics, meeting notes, and brand material.

## Areas

- [Metrics](./metrics/index.md) - Revenue metrics and their definitions.
- [Meetings](./meetings/index.md) - Notes from finance meetings.
- [Brand](./brand/index.md) - Brand material used in finance reports.
EOF

cat > kb/log.md <<'EOF'
# Finance log

## 2026-06-25
* **Update**: Deprecated [Revenue (legacy)](metrics/revenue-legacy.md) in favor of [Revenue](metrics/revenue.md).

## 2026-06-20
* **Initialization**: Created the bundle.
EOF

cat > kb/metrics/index.md <<'EOF'
# Metrics

Revenue metrics and their definitions.

## Current

- [Revenue](./revenue.md) - Recognized revenue for a fiscal year, per the recognition policy.

## Deprecated

- [Revenue (legacy)](./revenue-legacy.md) - Old booked-revenue definition kept for historical reports.
EOF

cat > kb/metrics/revenue.md <<'EOF'
---
type: Metric
title: Revenue
description: Recognized revenue for a fiscal year, per the recognition policy.
tags: [finance, revenue]
status: stable
generated: { by: docs_agent/1.4, at: "2026-06-20T22:53:05Z" }
verified:
  - { by: "human:ahormati", at: "2026-06-01T09:00:00Z" }
  - { by: "process:finance-nightly", at: "2026-06-21T02:00:00Z" }
stale_after: "2026-12-31T00:00:00Z"
sources:
  - id: rev-policy
    resource: https://wiki.acme.example/finance/revenue-recognition
    title: Revenue recognition policy
    author: "team:finance-fpa"
    last_modified: "2026-04-02"
x-acme-dashboard: https://bi.acme.example/revenue
---

# Revenue

Recognized revenue sums `amount` over rows booked to the fiscal year.[^rev-policy]
The [June planning meeting](/meetings/2026-06-24-revenue-planning.md) set the fiscal-year boundary.

## Related

- [Revenue (legacy)](./revenue-legacy.md) - The old definition that some 2025 reports still use.

[^rev-policy]: Revenue recognition policy
EOF

cat > kb/metrics/revenue-legacy.md <<'EOF'
---
type: Metric
title: Revenue (legacy)
description: Old booked-revenue definition kept for historical reports.
tags: [finance, revenue, legacy]
status: deprecated
superseded_by: /metrics/revenue.md
---

# Revenue (legacy)

Booked revenue counted orders when placed, not when recognized.
EOF

cat > kb/meetings/index.md <<'EOF'
# Meetings

Notes from finance meetings.

| Date | Summary | People |
|---|---|---|
| **2026-06-24** | [Revenue planning](./2026-06-24-revenue-planning.md) - Set the fiscal-year boundary for recognized revenue. | Kate, John |
EOF

cat > kb/meetings/2026-06-24-revenue-planning.md <<'EOF'
---
type: Meeting
title: Revenue planning
description: Set the fiscal-year boundary for recognized revenue.
tags: [meetings, revenue, planning]
---

# Revenue planning

Kate and John agreed that the fiscal year ends on June 30.
The [revenue metric](../metrics/revenue.md) uses this boundary.
EOF

cat > kb/brand/index.md <<'EOF'
# Brand

Brand material used in finance reports.

- [Report style](./report-style.md) - Colors and fonts for finance reports.
- [Brand deck](./brand%20deck.pdf) - Full brand presentation.
EOF

printf 'PDF-PLACEHOLDER\n' > "kb/brand/brand deck.pdf"

cat > kb/brand/report-style.md <<'EOF'
---
type: Guideline
title: Report style
description: Colors and fonts for finance reports.
tags: [brand, reports]
---

# Report style

Use the primary blue for headline numbers. See the [brand deck](./brand%20deck.pdf) for the full palette.
EOF
