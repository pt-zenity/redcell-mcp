# REDCELL MCP Server untuk Claude Desktop — Complete Guide

Integrasikan REDCELL penetration testing platform ke Claude Desktop untuk:
- Manage sessions dan runs lewat chat
- Monitor findings real-time
- Steer orchestrator interaktif
- Generate professional reports
- Autonomous orchestration (optional)

---

## 📦 Apa yang diberikan

```
redcell-mcp/
├── MCP Server (TypeScript/Node.js)
│   ├── 11 tools untuk REDCELL API
│   ├── Streaming output support
│   └── Error handling + retry logic
│
├── Documentation
│   ├── QUICKSTART.md         ← Start here (5 min)
│   ├── SETUP.md              ← Detailed setup
│   ├── REDCELL-SKILL.md      ← Command reference
│   ├── CLAUDE-AGENT.md       ← Autonomous orchestration
│   ├── INTEGRATION.md        ← Full integration guide
│   └── README.md
│
└── Example Files
    ├── .env.example
    ├── .gitignore
    └── package.json
```

---

## 🚀 Quick Start (5 menit)

### 1. Build

```bash
cd redcell-mcp
npm install
npm run build
```

### 2. Configure

**~/.claude/settings.json:**
```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/full/path/to/redcell-mcp/dist/index.js"],
      "env": {"REDCELL_API": "http://localhost:8080"}
    }
  }
}
```

### 3. Restart Claude Desktop

Close and reopen completely.

### 4. Test

In Claude chat:
```
list_sessions
```

### 5. Use

```
create_session "Lab Test" network "192.168.1.0/24"
start_run sess_xxx "Find vulnerabilities" gpt-4
list_findings sess_xxx high
get_report sess_xxx pdf
```

Done!

---

## 🛠️ Tools Available (11 total)

### Session Management
- `list_sessions` - List all sessions
- `create_session` - Create new session (network/osint/code/mobile/general)

### Run Management
- `start_run` - Start engagement
- `list_runs` - List runs in session
- `get_run` - Get run details
- `stop_run` - Stop active run

### Findings & Results
- `list_findings` - View findings (filter by severity)
- `verify_finding` - Verify or dismiss finding
- `get_hosts` - Discovered hosts
- `get_loot` - Extracted credentials/files

### Reports & Output
- `get_report` - Generate PDF/JSON/SARIF
- `steer_run` - Chat with orchestrator

---

## 📚 Documentation Map

| File | Purpose | Read when |
|------|---------|-----------|
| QUICKSTART.md | 5-min setup | First time |
| SETUP.md | Detailed installation | Troubleshooting |
| README.md | Overview | Understanding architecture |
| REDCELL-SKILL.md | **Command reference** | Using daily |
| CLAUDE-AGENT.md | Autonomous workflows | Want automation |
| INTEGRATION.md | Full integration | Custom setup |

---

## 💻 Usage Examples

### Example 1: Interactive Penetration Test

```
Human: Start a network pentest on 192.168.1.5. It's a lab server, authorized.

Claude: I'll create a session and start the engagement...
[Calls: create_session, start_run]

Claude: Run started: run_123
Monitoring...

[After 30 min]
✓ SQL Injection found in /api/users endpoint (severity: high)
Verify this finding? (yes/no)
