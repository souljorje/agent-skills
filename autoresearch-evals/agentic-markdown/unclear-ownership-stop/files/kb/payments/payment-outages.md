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
