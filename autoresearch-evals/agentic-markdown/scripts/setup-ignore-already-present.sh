#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/policies kb/support

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Store knowledge
description: Store policies and support procedures. Use it for refund, shipping, and escalation questions.
---

# Store knowledge

- [Policies](./policies/index.md) - Customer-facing store policies.
- [Support](./support/index.md) - Internal support procedures.
EOF

cat > kb/policies/index.md <<'EOF'
# Policies

Customer-facing store policies.

- [Refund policy](./refunds.md) - When customers can return items and get their money back.
- [Shipping policy](./shipping.md) - Delivery times, carriers, and shipping costs.
EOF

cat > kb/policies/refunds.md <<'EOF'
---
type: Policy
title: Refund policy
description: When customers can return items and get their money back.
tags: [refunds, policy]
---

# Refund policy

## Physical items

Customers can return physical items within 30 days of delivery.
Items must be unused and in the original packaging.
The store refunds the original payment method within 5 business days.

## Digital goods

Customers can get a refund for a digital download within 14 days of purchase, but only if they have not downloaded it.

## Exceptions

Final-sale items and gift cards cannot be returned.
EOF

cat > kb/policies/shipping.md <<'EOF'
---
type: Policy
title: Shipping policy
description: Delivery times, carriers, and shipping costs.
tags: [shipping, policy]
---

# Shipping policy

Standard delivery takes 3 to 5 business days.
Orders over $50 ship free.
EOF

cat > kb/support/index.md <<'EOF'
# Support

Internal support procedures.

- [Escalation](./escalation.md) - When and how support staff escalate a ticket.
EOF

cat > kb/support/escalation.md <<'EOF'
---
type: Procedure
title: Escalation
description: When and how support staff escalate a ticket.
tags: [support, escalation]
---

# Escalation

Escalate a ticket to a team lead when a customer disputes a refund decision.
See the [refund policy](../policies/refunds.md) for eligibility.
EOF
