#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Support knowledge
description: Support playbooks and onboarding for the customer support team. Use it for refund, access, and escalation questions.
---

# Support knowledge

Playbooks and onboarding material for support staff.

- [Support guide](./support-guide.md) - How support staff handle refunds, account access recovery, and edge cases.
- [Onboarding](./onboarding.md) - First-week checklist for new support staff.
EOF

cat > kb/onboarding.md <<'EOF'
---
type: Checklist
title: Onboarding
description: First-week checklist for new support staff.
tags: [support, onboarding]
---

# Onboarding

1. Get access to the ticket queue.
2. Read the [refund workflow](./support-guide.md#refund-workflow) before your first refund ticket.
3. Shadow a senior agent for two days.
EOF

cat > kb/support-guide.md <<'EOF'
---
type: Playbook
title: Support guide
description: How support staff handle refunds, account access recovery, and edge cases.
tags: [support, refunds, access]
---

# Support guide

Refund and login help keeps accounts moving. Support staff protect customer trust.

## Quick rules

- Verify the request goal before you change anything.
- Never reveal private account data in chat.
- Use the smallest account change that solves the problem.
- Escalate suspicious patterns early.

## Refund workflow
EOF
for i in $(seq 1 130); do
  if [ "$i" -eq 61 ]; then
    printf 'Refund step 061: Never ask for a full card number.\n' >> kb/support-guide.md
  else
    printf 'Refund step %03d: follow the refund checklist item %03d.\n' "$i" "$i" >> kb/support-guide.md
  fi
done

cat >> kb/support-guide.md <<'EOF'

## Access recovery

### Email reset
EOF
for i in $(seq 1 45); do printf 'Email reset step %03d.\n' "$i" >> kb/support-guide.md; done

cat >> kb/support-guide.md <<'EOF'

### Device challenge
EOF
for i in $(seq 1 40); do printf 'Device challenge check %03d.\n' "$i" >> kb/support-guide.md; done

cat >> kb/support-guide.md <<'EOF'

### Recovery escalation
EOF
for i in $(seq 1 28); do printf 'Recovery escalation rule %03d.\n' "$i" >> kb/support-guide.md; done

cat >> kb/support-guide.md <<'EOF'

## FAQ / Edge cases
EOF
for i in $(seq 1 32); do printf 'FAQ case %03d: answer for edge case %03d.\n' "$i" "$i" >> kb/support-guide.md; done
