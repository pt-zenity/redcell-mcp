# REDCELL Integration dengan Claude Desktop — Full Guide

Panduan lengkap untuk setup, konfigurasi, dan penggunaan REDCELL dengan Claude Desktop.

## Struktur Folder

```
your-project/
├── .claude/
│   ├── agents/
│   │   └── redcell-orchestrator.md        # Optional: autonomous agent
│   ├── skills/
│   │   └── redcell/
│   │       └── index.md                   # Optional: guided skill
│   └── settings.json                      # MCP config
├── redcell-mcp/
│   ├── src/
│   │   └── index.ts
│   ├── dist/
│   ├── package.json
│   └── SETUP.md
└── README.md
```

---

## Step 1: Install MCP Server

```bash
cd redcell-mcp
npm install
npm run build
```

Output:
```
dist/
├── index.js
└── index.d.ts
```

---

## Step 2: Configure Claude Desktop

### macOS/Linux

Edit `~/.claude/settings.json`:

```bash
nano ~/.claude/settings.json
```

### Windows

Edit `%AppData%\Claude\settings.json`:

```bash
# PowerShell
$env:APPDATA\Claude\settings.json
```

### Add MCP Server

```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/full/path/to/redcell-mcp/dist/index.js"],
      "env": {
        "REDCELL_API": "http://localhost:8080",
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Important: Use FULL path, not relative!**

Verify file ada:
```bash
ls -la /full/path/to/redcell-mcp/dist/index.js
```

---

## Step 3: Verify REDCELL is Running

```bash
# Check API health
curl http://localhost:8080/api/health

# Should return:
# {"status":"ok"}
```

If error:
```bash
# Start REDCELL stack
cd /path/to/redcell/
docker compose -f docker-compose.dev.yml up

# In another terminal, seed data
uv run rc seed
uv run rc db upgrade
```

---

## Step 4: Start Claude Desktop

Close and reopen Claude Desktop completely:
- **macOS:** Cmd+Q, then reopen
- **Windows:** Close and reopen
- **Linux:** Kill process, reopen

Check if MCP connected:
- Look in Claude chat input box
- Try typing: `/` and look for REDCELL tools
- Should see: `list_sessions`, `create_session`, etc.

---

## Step 5: Test Connection

In Claude chat, type:

```
list_sessions
```

**Success response:**
```json
[]
```
(Empty list means no sessions yet, which is correct)

**Error response:**
```
Error: connect ECONNREFUSED 127.0.0.1:8080
```

Fix:
1. Check REDCELL running: `curl http://localhost:8080/api/health`
2. Check path in settings.json (must be FULL path)
3. Check NODE_ENV in settings matches

---

## Step 6: Create First Session

In Claude chat:

```
create_session "Lab Test" network "192.168.1.1"
```

Expected response:
```json
Session created: {
  "id": "sess_abc123",
  "name": "Lab Test",
  "kind": "network",
  ...
}
```

---

## Usage Patterns

### Pattern 1: Interactive Testing

```
Human: Create a session for network testing against 10.0.1.5

Claude: I'll create a network penetration testing session...
[Calls create_session]