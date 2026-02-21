> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw  
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Fire Financial Services Business API CLI

A production-ready command-line interface for the [fire.com](https://fire.com) Fire Financial Services Business API. Business banking, accounts, transactions, payment batches directly from your terminal.

> **Disclaimer**: This is an unofficial CLI tool and is not affiliated with, endorsed by, or supported by fire.com.

## Features

- **Accounts** — View account details and balances
- **Transactions** — Access transaction history
- **Payees** — Manage payment recipients
- **Payment Batches** — Create and manage payment batches
- **Bearer Auth** — OAuth2-style access token authentication
- **JSON output** — All commands support `--json` for scripting and piping
- **Colorized output** — Clean, readable terminal output with chalk

## Why CLI > MCP

MCP servers are complex, stateful, and require a running server process. A CLI is:

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe output to other tools
- **Scriptable** — Use in shell scripts, CI/CD pipelines, cron jobs
- **Debuggable** — See exactly what's happening with `--json` flag
- **AI-friendly** — AI agents can call CLIs just as easily as MCPs, with less overhead

## Installation

```bash
npm install -g @ktmcp-cli/firecom
```

## Authentication Setup

### Configure the CLI

```bash
firecom config set --api-key YOUR_API_KEY
# or for token-based:
firecom config set --access-token YOUR_ACCESS_TOKEN
```

### Verify

```bash
firecom config show
```

## Commands

See help for all available commands:

```bash
firecom --help
firecom <command> --help
```

## JSON Output

All commands support `--json` for machine-readable output:

```bash
firecom <command> --json
```

## Contributing

Issues and pull requests are welcome at [github.com/ktmcp-cli/firecom](https://github.com/ktmcp-cli/firecom).

## License

MIT — see [LICENSE](LICENSE) for details.

---

Part of the [KTMCP CLI](https://killthemcp.com) project — replacing MCPs with simple, composable CLIs.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
