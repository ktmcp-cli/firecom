# AGENT.md — Fire Financial Services Business API CLI for AI Agents

This document explains how to use the firecom CLI as an AI agent.

## Overview

The `firecom` CLI provides access to the Fire Financial Services Business API. Use it for business banking, accounts, transactions, payment batches.

## Prerequisites

The CLI must be configured before use. Check status with:

```bash
firecom config show
```

If not configured, run:
```bash
firecom config set --api-key <key>
# or
firecom config set --access-token <token>
```

## All Commands

### Config

```bash
firecom config set --api-key <key>
firecom config set --access-token <token>
firecom config show
```

### Commands

Run `firecom --help` to see all available commands.

## JSON Output

All commands support `--json` for structured output. Always use `--json` when parsing results programmatically:

```bash
firecom <command> --json
```

## Error Handling

The CLI exits with code 1 on error and prints an error message to stderr. Common errors:

- `Not configured` — Run `firecom config set`
- `Authentication failed` — Check your credentials
- `Resource not found` — Check the ID/parameters are correct

## Tips for Agents

1. Always use `--json` when you need to extract specific fields
2. Check the help output (`--help`) to discover all available commands
3. Handle errors gracefully and provide meaningful feedback to users
