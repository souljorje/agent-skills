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
