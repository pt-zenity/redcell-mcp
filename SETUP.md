# REDCELL MCP Server Setup untuk Claude Desktop

## Persyaratan

- Node.js 18+ dan npm/yarn/bun
- REDCELL jalan di `http://localhost:8080` (atau ubah `REDCELL_API` env var)
- Claude Desktop terbaru

## 1. Install MCP Server

```bash
# Clone atau download folder ini
cd redcell-mcp

# Install dependencies
npm install

# Build TypeScript
npm run build
```

## 2. Daftarkan di Claude Desktop

Edit file konfigurasi Claude Desktop:

**macOS/Linux:**
```bash
~/.claude/settings.json
```

**Windows:**
```
%AppData%\Claude\settings.json
```

Tambahkan ke `mcpServers`:

```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/path/to/redcell-mcp/dist/index.js"],
      "env": {
        "REDCELL_API": "http://localhost:8080",
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Untuk remote server REDCELL:**
```json
{
  "mcpServers": {
    "redcell": {
      "command": "node",
      "args": ["/path/to/redcell-mcp/dist/index.js"],
      "env": {
        "REDCELL_API": "https://redcell.example.com",
        "REDCELL_SESSION": "your_session_cookie"
      }
    }
  }
}
```

## 3. Restart Claude Desktop

Close dan buka kembali Claude Desktop. Tools dari REDCELL harus muncul di palette.

## 4. Gunakan di Skill atau Direct Chat

### Direct dalam chat:
```
Buat session baru untuk network penetration test ke target 192.168.1.0/24
```

### Atau gunakan skill (lihat redcell-skill.md)

## Tools yang tersedia

- `list_sessions` - List semua sessions
- `create_session` - Buat session baru (network, osint, code, mobile, general)
- `start_run` - Mulai engagement
- `list_runs` - Lihat runs di session
- `get_run` - Detail run
- `list_findings` - Lihat findings dengan filter severity
- `verify_finding` - Verifikasi atau dismiss finding
- `get_report` - Generate report (PDF/JSON/SARIF)
- `steer_run` - Chat dengan orchestrator untuk mengarahkan
- `stop_run` - Hentikan run
- `get_hosts` - Lihat hosts yang ditemukan
- `get_loot` - Lihat loot/data yang diekstrak

## Environment Variables

- `REDCELL_API` - URL API REDCELL (default: `http://localhost:8080`)
- `REDCELL_SESSION` - Session cookie untuk auth (optional)

## Troubleshooting

**"Tool not found" error:**
- Pastikan `npm run build` sudah dijalankan
- Restart Claude Desktop
- Check path di `settings.json` benar

**"Connection refused":**
- Pastikan REDCELL jalan di `localhost:8080`
- Ubah `REDCELL_API` kalau running di tempat lain
- Test dengan: `curl http://localhost:8080/api/health`

**Timeout errors:**
- Raise timeout di `src/index.ts`: `timeout: 60000` untuk long-running operations

---

## Gunakan Skill (Recommended)

Lihat `.claude/skills/redcell-agent/` untuk workflow lengkap dengan approval gates dan checkpoint management.
