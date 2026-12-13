# Admin

[All flows](README.md) · [Main README](../../README.md)

**Account:** Request access → Admin. Another admin approves. Demo: admin / Admin@2026 (continue as Admin or Field team).

## Flow
```mermaid
flowchart LR
  A[Sign in] --> B[Control room: Needs check] --> C{Valid?} -->|Yes| D[Check and send to team] --> E[Team clears] --> F[Cleared tab]
  C -->|No| G[Not valid]
```

## What they can see
- Control room: every report, numbers, map with full details
- Accounts: staff requests, registered visitors
- Example and Test badges on reports

## What they can do
- Check a report and send it to the right team, or mark it not valid
- Approve or refuse requests, change roles and teams, stop or turn on accounts
- Print QR signs, reset demo data

**Limits:** Cannot change their own access.

![Admin](../accounts.jpg)
