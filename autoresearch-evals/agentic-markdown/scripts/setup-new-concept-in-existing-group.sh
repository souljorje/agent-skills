#!/usr/bin/env bash
# Run from a fresh temporary directory. Creates ./kb (bundle root).
set -euo pipefail

mkdir -p kb/people kb/teams

cat > kb/index.md <<'EOF'
---
okf_version: "0.3"
title: Company directory
description: People and teams of the company. Use it to find who does what.
---

# Company directory

- [People](./people/index.md) - Staff profiles and roles.
- [Teams](./teams/index.md) - Teams, their scope, and their members.
EOF

cat > kb/people/index.md <<'EOF'
# People

Staff profiles and roles.

- [Anna Ivanova](./anna-ivanova.md) - Head of support; owns support policy and hiring.
- [Marco Rossi](./marco-rossi.md) - Billing specialist; handles refunds and invoice disputes.
EOF

cat > kb/people/anna-ivanova.md <<'EOF'
---
type: Person
title: Anna Ivanova
description: Head of support; owns support policy and hiring.
tags: [people, support, leadership]
owner: "Anna Ivanova"
created: 2025-03-01T09:00:00Z
modified: 2026-02-10T12:00:00Z
---

# Anna Ivanova

Head of support since March 2025. Owns support policy and hiring for the [support team](../teams/support-team.md).
EOF

cat > kb/people/marco-rossi.md <<'EOF'
---
type: Person
title: Marco Rossi
description: Billing specialist; handles refunds and invoice disputes.
tags: [people, billing]
owner: "Anna Ivanova"
created: 2025-06-15T09:00:00Z
modified: 2025-06-15T09:00:00Z
---

# Marco Rossi

Billing specialist. Handles refunds and invoice disputes.
EOF

cat > kb/people/log.md <<'EOF'
# People log

## 2025-06-15
* **Creation**: Added [Marco Rossi](marco-rossi.md).

## 2025-03-01
* **Creation**: Added [Anna Ivanova](anna-ivanova.md).
EOF

cat > kb/teams/index.md <<'EOF'
# Teams

Teams, their scope, and their members.

- [Support team](./support-team.md) - Answers customer tickets and handles escalations.
EOF

cat > kb/teams/support-team.md <<'EOF'
---
type: Team
title: Support team
description: Answers customer tickets and handles escalations.
tags: [teams, support]
owner: "Anna Ivanova"
created: 2025-03-01T09:00:00Z
modified: 2025-03-01T09:00:00Z
---

# Support team

Answers customer tickets and handles escalations.

## Members

- [Anna Ivanova](../people/anna-ivanova.md) - head of support
EOF
