# REDCELL MCP Server untuk Claude Desktop

Integrasikan REDCELL penetration testing platform ke Claude Desktop. Control AI agents, monitor findings, steer orchestrator, generate reports—semua lewat Claude Chat.

## Fitur

✅ **Full session management** - create, list, delete sessions  
✅ **Real-time monitoring** - findings, hosts, loot, activity log  
✅ **Steering & approval** - chat dengan orchestrator, approve sensitive actions  
✅ **Findings triage** - verify, dismiss, merge duplicates  
✅ **Report generation** - PDF, JSON, SARIF  
✅ **Multi-model support** - GPT-4, Claude, local Ollama  
✅ **Scope enforcement** - authorized targets only  

## Quick Start

### 1. Prerequisites

- REDCELL running (dev setup: `docker compose -f docker-compose.dev.yml up`)
- Node.js 18+
- Claude Desktop (latest)

### 2. Build MCP Server

```bash
npm install
npm run build
```

### 3. Configure Claude Desktop

**Edit `~/.claude/settings.json` (macOS/Linux) or `%AppData%\Claude\settings.json` (Windows):**

```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/path/to/redcell-mcp/dist/index.js"],
      "env": {
        "REDCELL_API": "http://localhost:8080"
      }
    }
  }
}
```

### 4. Restart Claude Desktop

Close and reopen. REDCELL tools should appear in `/` palette.

### 5. Try it

In Claude chat:

```
list_sessions
```

Should return JSON list of sessions.

## Usage

See `REDCELL-SKILL.md` for complete workflow and commands.

**Basic example:**

```
# 1. Create session
create_session "Internal Audit" network "192.168.1.0/24"

# 2. Start run
start_run sess_xxx "Find RCE vulnerabilities in web apps" gpt-4

# 3. Monitor
monitor_run run_yyy

# 4. After run completes, generate report
get_report run_yyy pdf
```

## Tools Available

- `list_sessions`, `create_session`
- `start_run`, `list_runs`, `get_run`, `stop_run`
- `list_findings`, `verify_finding`
- `get_report` (PDF/JSON/SARIF)
- `steer_run` - chat with orchestrator
- `get_hosts`, `get_loot`

## Configuration

**Environment variables:**

| Variable | Default | Description |
|---|---|---|
| `REDCELL_API` | `http://localhost:8080` | REDCELL API endpoint |
| `REDCELL_SESSION` | (empty) | Session cookie for auth |

**Remote setup:**

```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/path/to/redcell-mcp/dist/index.js"],
      "env": {
        "REDCELL_API": "https://redcell.example.com",
        "REDCELL_SESSION": "your_session_id"
      }
    }
  }
}
```

## Architecture

```
Claude Desktop
    ↓
MCP Server (Node.js)
    ↓
REDCELL API (FastAPI)
    ↓
PostgreSQL + Redis
    ↓
Worker (arq) + LangGraph
    ↓
Kali Container (nmap, nuclei, metasploit, etc.)
    ↓
Target Systems
```

## Legal Notice

🚨 **AUTHORIZED TESTING ONLY**

REDCELL is for:
- ✅ Authorized penetration tests (written permission)
- ✅ Your own systems and labs
- ✅ CTF competitions
- ✅ Security research

**NOT for:**
- ❌ Unauthorized system access (ILLEGAL)
- ❌ Testing without written permission
- ❌ Exceeding scope

**You are solely responsible** for staying within applicable laws and your engagement scope.

## Troubleshooting

**"Tool not found"**
- Run `npm run build`
- Restart Claude Desktop
- Check settings.json path

**"Connection refused"**
- Is REDCELL running? `curl http://localhost:8080/api/health`
- Check `REDCELL_API` env var
- Try: `curl -v http://localhost:8080/api/sessions`

**"Timeout"**
- Increase timeout in `src/index.ts`: `timeout: 60000`
- Long-running operations (60s+) are normal

## Development

```bash
# Install deps
npm install

# Build
npm run build

# Run (dev mode with tsx)
npm run dev

# Type check
npm run typecheck
```

## Files

```
redcell-mcp/
├── src/
│   └── index.ts           # MCP server + tool handlers
├── dist/                  # Compiled JavaScript
├── package.json
├── tsconfig.json
├── SETUP.md              # Installation guide
├── REDCELL-SKILL.md      # Usage guide
├── .env.example
└── README.md (this file)
```

## Support

- REDCELL docs: https://github.com/martian56/redcell
- MCP spec: https://modelcontextprotocol.io/
- Claude docs: https://claude.ai/docs

---

**Made for authorized security testing and research.** Use responsibly.
