#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/policies kb/support kb/billing kb/people

concept() { # path type title description tags body
  cat > "$1" <<EOF
---
type: $2
title: $3
description: $4
tags: [$5]
---

# $3

$6
EOF
}

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Support handbook
description: Policies, procedures, billing rules, and people for the support team. Use it to answer support process questions.
---

# Support handbook

- [Policies](./policies/index.md) - Customer-facing policies: refunds, shipping, privacy.
- [Support](./support/index.md) - Internal support procedures: approvals, escalation, tone.
- [Billing](./billing/index.md) - Invoices, payment methods, and chargebacks.
- [People](./people/index.md) - Who leads which area.
EOF

cat > kb/policies/index.md <<'EOF'
# Policies

Customer-facing policies.

- [Refund policy](./refunds.md) - Which purchases customers can return, and the time limits.
- [Shipping policy](./shipping.md) - Delivery times and shipping costs.
- [Privacy policy](./privacy.md) - What customer data the store keeps and for how long.
EOF
concept kb/policies/refunds.md Policy "Refund policy" "Which purchases customers can return, and the time limits." "refunds, policy" "Customers can return physical items within 30 days. Digital goods are refundable within 14 days if not downloaded. For who may approve a refund and the amount limits, see [Approvals](../support/approvals.md)."
concept kb/policies/shipping.md Policy "Shipping policy" "Delivery times and shipping costs." "shipping, policy" "Standard delivery takes 3 to 5 business days. Orders over \$50 ship free."
concept kb/policies/privacy.md Policy "Privacy policy" "What customer data the store keeps and for how long." "privacy, policy" "The store keeps order data for 7 years and support chats for 2 years."

cat > kb/support/index.md <<'EOF'
# Support

Internal support procedures.

- [Approvals](./approvals.md) - Who may approve refunds, credits, and account changes, and the amount limits for each role.
- [Escalation](./escalation.md) - When to hand a ticket to a team lead or another team.
- [Tone guide](./tone.md) - How support staff write to customers.
EOF
concept kb/support/approvals.md Procedure "Approvals" "Who may approve refunds, credits, and account changes, and the amount limits for each role." "support, approvals, refunds" "| Action | Support agent | Team lead | Finance |
|---|---|---|---|
| Refund | up to \$250 | up to \$1,000 | above \$1,000 |
| Account credit | up to \$50 | up to \$300 | above \$300 |
| Email change | yes, after identity check | yes | n/a |"
concept kb/support/escalation.md Procedure "Escalation" "When to hand a ticket to a team lead or another team." "support, escalation" "Escalate to a team lead when a customer disputes a decision. Escalate to billing for chargebacks. Refunds above \$500 that look like fraud go to the risk team."
concept kb/support/tone.md Guideline "Tone guide" "How support staff write to customers." "support, writing" "Write short, calm sentences. Never promise a refund before approval."

cat > kb/billing/index.md <<'EOF'
# Billing

Invoices, payment methods, and chargebacks.

- [Invoices](./invoices.md) - How invoices are issued and corrected.
- [Payment methods](./payment-methods.md) - Which payment methods the store accepts.
- [Chargebacks](./chargebacks.md) - How to respond to a card chargeback.
EOF
concept kb/billing/invoices.md Procedure "Invoices" "How invoices are issued and corrected." "billing, invoices" "Invoices are issued at shipment. Billing corrects an invoice within 2 business days."
concept kb/billing/payment-methods.md Reference "Payment methods" "Which payment methods the store accepts." "billing, payments" "The store accepts cards, PayPal, and bank transfer for orders over \$2,000."
concept kb/billing/chargebacks.md Procedure "Chargebacks" "How to respond to a card chargeback." "billing, chargebacks" "Respond to a chargeback within 7 days with the order record and the delivery proof."

cat > kb/people/index.md <<'EOF'
# People

Who leads which area.

- [Anna Ivanova](./anna-ivanova.md) - Head of support; sets approval limits.
- [Marco Rossi](./marco-rossi.md) - Billing lead.
EOF
concept kb/people/anna-ivanova.md Person "Anna Ivanova" "Head of support; sets approval limits." "people, support" "Anna sets the approval limits and reviews them each quarter."
concept kb/people/marco-rossi.md Person "Marco Rossi" "Billing lead." "people, billing" "Marco leads billing and owns chargeback responses."
