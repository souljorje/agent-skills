#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/operations kb/payments

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Engineering operations
description: Incident handling and payment system operations. Use it during outages.
---

# Engineering operations

- [Operations](./operations/index.md) - How engineering handles incidents.
- [Payments](./payments/index.md) - How the payment system runs and fails.
EOF

cat > kb/operations/index.md <<'EOF'
# Operations

How engineering handles incidents.

- [Incident response](./incident-response.md) - Severity levels, paging, and escalation for all production incidents.
EOF

cat > kb/operations/incident-response.md <<'EOF'
---
type: Playbook
title: Incident response
description: Severity levels, paging, and escalation for all production incidents.
tags: [incidents, oncall, escalation]
---

# Incident response

## Severity levels

- SEV1: customers cannot pay or log in.
- SEV2: a major feature is degraded.

## Escalation

Page the incident commander for every SEV1.
Escalate a SEV2 to SEV1 when it lasts more than 60 minutes.
EOF

cat > kb/payments/index.md <<'EOF'
# Payments

How the payment system runs and fails.

- [Payment outages](./payment-outages.md) - What to do when a payment provider fails, including escalation and refund queue handling.
EOF

cat > kb/payments/payment-outages.md <<'EOF'
---
type: Playbook
title: Payment outages
description: What to do when a payment provider fails, including escalation and refund queue handling.
tags: [payments, incidents, escalation]
---

# Payment outages

## Detection

The checkout error rate alert fires when more than 5% of payments fail.

## Escalation

Page the payments on-call engineer when the alert fires.

## Refund queue

Pause the refund queue until the provider recovers.
EOF
