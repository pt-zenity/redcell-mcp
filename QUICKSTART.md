# REDCELL + Claude Desktop — 5 Menit Setup

## Prasyarat
- Node.js 18+
- REDCELL jalan di `localhost:8080`
- Claude Desktop terbaru

## 1. Build MCP Server (1 menit)

```bash
cd redcell-mcp
npm install && npm run build
```

## 2. Configure Claude Desktop (2 menit)

**macOS/Linux:**
```bash
# Edit settings
nano ~/.claude/settings.json

# Add (ganti /path/to dengan full path):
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

**Windows:**
```powershell
# Edit settings
$env:APPDATA\Claude\settings.json

# Add same mcpServers block with Windows path
"args": ["C:\\Users\\YourName\\path\\to\\redcell-mcp\\dist\\index.js"]
```

## 3. Restart Claude Desktop (1 menit)

Close and completely reopen Claude Desktop.

## 4. Test (1 menit)

In Claude chat:
```
list_sessions
```

Should return: `[]` (empty list)

## 5. Create First Session

```
create_session "My Pentest Lab" network "192.168.1.0/24"
```

Done! You can now:
- Create sessions
- Start runs
- Monitor findings
- Steer orchestrator
- Generate reports

## Next: Read REDCELL-SKILL.md for full commands

---

**⚠️ Remember: Authorized testing only!**
