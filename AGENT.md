# AGENT.md — Fire CLI for AI Agents

## Overview

The `firecom` CLI provides access to the Fire Financial Services business banking API.

## Prerequisites

```bash
firecom config set --api-key <key>
```

## All Commands

### Config
```bash
firecom config set --api-key <key>
firecom config show
```

### Accounts
```bash
firecom accounts list
firecom accounts get <id>
firecom accounts balance <id>
```

### Transactions
```bash
firecom transactions list <account-id>
firecom transactions list <account-id> --from 2024-01-01 --to 2024-12-31
firecom transactions pending <account-id>
```

### Payees
```bash
firecom payees list
firecom payees get <id>
```

### Payments
```bash
firecom payments send --from <ican> --payee <id> --amount <cents> --ref <ref>
firecom payments batches
firecom payments create-batch
firecom payments submit-batch <uuid>
firecom payments cancel-batch <uuid>
```

### Direct Debits
```bash
firecom direct-debits list <account-id>
firecom direct-debits get <uuid>
firecom direct-debits cancel <uuid>
```

## JSON Output

Always use `--json` when parsing programmatically:
```bash
firecom accounts list --json
firecom transactions list <id> --json
```

## Notes
- Amounts are in cents (minor currency units)
- ICAN is Fire's internal account identifier
