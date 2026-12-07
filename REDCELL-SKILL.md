---
name: redcell-pentest
description: Run end-to-end penetration tests with REDCELL AI agents
tags:
  - security
  - penetration-testing
  - red-team
  - osint
  - network
  - code-audit
  - mobile
---

# REDCELL Penetration Testing Skill

Orchestrate full penetration tests menggunakan REDCELL multi-agent engine. AI agents akan plan, execute, dan report findings.

## ⚠️ Legal Notice

**GUNAKAN HANYA UNTUK:**
- ✅ Authorized penetration testing dengan izin tertulis
- ✅ Lab/sandbox milik sendiri
- ✅ CTF dan security research
- ❌ Testing tanpa otorisasi adalah ILLEGAL

Pastikan Anda punya **written permission** sebelum test sistem apapun.

---

## Workflow

### 1. Buat Session

```
Buat session penetration test untuk:
- Target: 192.168.1.0/24
- Jenis: network
- Nama: "Internal Network Audit Q4 2026"
```

Skill akan:
- Create session di REDCELL
- Set scope dan rules
- Konfirmasi target list

### 2. Mulai Engagement

```
Mulai pentest dengan objective:
"Discover and exploit remote code execution vulnerabilities
in internal web applications. Find credential stores.
Map network architecture. Do not modify data."
```

Skill akan:
- Start run di session
- Select LLM model (default: gpt-4)
- Begin real-time monitoring
- Stream findings, hosts, loot

### 3. Monitor & Steer

**Real-time output:**
- Live findings list (severity color-coded)
- Hosts discovered dengan services
- Extracted loot (creds, keys, files)
- Agent activity log

**Steering:**
```
Arahkan orchestrator:
"Skip SQL injection testing. Focus pada finding exposed admin panels."
```

Pesan dikirim ke orchestrator dalam chat. Agents akan adjust strategy.

**Ask approval:**
Kalau agent ingin:
- Dump user table dari database
- Download sensitive files
- Access production system

Skill akan pause dan minta izin Anda sebelum proceed.

### 4. Verify & Report

**Findings triage:**
- Review setiap finding
- Mark verified atau dismiss false positives
- Merge duplicate findings

**Generate report:**
- PDF (formatted executive summary + detailed findings)
- JSON (machine-readable untuk integration)
- SARIF (untuk IDE/tooling)

---

## Commands

### Session Management

**List sessions:**
```
list_sessions
```

**Create session:**
```
create_session <name> <kind> <target> [scope]

# Contoh:
create_session "ACME Web Audit" network "10.0.1.5,10.0.1.6" "allow: 10.0.0.0/8"
```

**Jenis session (kind):**
- `network` - Network penetration testing (Nmap, Metasploit, etc.)
- `osint` - Passive OSINT (DNS, subdomain, public data only)
- `code` - Source code security review (upload git repo atau folder)
- `mobile` - APK/mobile app analysis
- `general` - Full toolset (most flexible)

---

### Run Management

**Start run:**
```
start_run <session_id> <objective> [model]

# Contoh:
start_run sess_123 \
  "Find SQL injection in login form and extract user credentials" \
  "claude-opus"
```

**List runs:**
```
list_runs <session_id>
```

**Get run details:**
```
get_run <run_id>
```

**Monitor live (auto-refresh):**
```
monitor_run <run_id>
```

**Stop run:**
```
stop_run <run_id>
```

**Steer orchestrator:**
```
steer_run <run_id> "Your message/instruction"

# Contoh:
steer_run run_456 "Skip fuzzing. Focus on API endpoints that return 500 errors."
```

---

### Findings & Results

**List findings:**
```
list_findings <run_id> [severity]

# Severity: critical, high, medium, low, info
# Contoh:
list_findings run_456 critical
```

**Verify/dismiss finding:**
```
verify_finding <finding_id> <true|false>

# true = verified legitimate finding
# false = dismiss false positive
```

**Get hosts discovered:**
```
get_hosts <run_id>
```

**Get loot extracted:**
```
get_loot <run_id>

# Lists: credentials, API keys, files, database exports, etc.
```

**Generate report:**
```
get_report <run_id> <format>

# Format: pdf, json, sarif
# PDF includes executive summary + detailed findings + remediation
```

---

## Workflow Example

```bash
# 1. List existing sessions
list_sessions

# 2. Create new session for internal network
create_session "Q4 2026 Internal Audit" network "192.168.1.0/24"
# → Returns: Session created: sess_xyz

# 3. Start engagement
start_run sess_xyz "Find and exploit RCE in web apps. Map architecture." gpt-4
# → Returns: Run started: run_123

# 4. Monitor (auto-streams findings)
monitor_run run_123

# 5. Steer if needed
steer_run run_123 "Found WordPress? Focus on plugin vulns."

# 6. While running, review hosts
get_hosts run_123

# 7. After ~1-2 hours, check findings
list_findings run_123 high
list_findings run_123 critical

# 8. Verify legit ones, dismiss FP
verify_finding find_001 true   # legitimate
verify_finding find_002 false  # false positive

# 9. Generate report
get_report run_123 pdf
# → Downloads PDF ke ~/Downloads/REDCELL_Report_run_123.pdf
```

---

## Model Selection

Pilih LLM untuk orchestrator:

**gpt-4** (default)
- Best for complex reasoning
- Expensive ($0.03-0.06 per 1K tokens)

**claude-opus**
- Strong reasoning, faster
- Mid-cost

**claude-sonnet**
- Fast, good quality
- Budget-friendly

**local/ollama**
- Free, privacy-focused
- Slower reasoning

Ubah di REDCELL Settings atau per-run:
```
start_run sess_xyz "objective" claude-opus
```

---

## Best Practices

1. **Always have written authorization** sebelum test sistem apapun
2. **Define scope clearly** - target hosts, services, excluded systems
3. **Monitor live** - orchestrator bisa ask questions yang memerlukan human judgment
4. **Verify findings** - jangan andalkan automated detection 100%
5. **Keep findings updated** - merge duplicates, dismiss FP
6. **Review reports carefully** - tools bisa generate false positives
7. **Document decisions** - save justification untuk dismissed findings

---

## Troubleshooting

### "Connection refused"
- Pastikan REDCELL jalan di localhost:8080
- Check: `curl http://localhost:8080/api/health`

### "Session not found"
- Copy session ID dari `list_sessions`
- Format: sess_xxxxx

### "Run stuck in 'starting'"
- Check agent logs di REDCELL UI
- 60+ seconds normal untuk first LLM call
- Kill/restart kalau truly stuck

### "WebSocket timeout"
- Jika run stop outputnya, coba `get_run run_id` untuk status
- Run masih jalan di background, MCP connection mungkin timeout

### "403 Unauthorized"
- REDCELL memerlukan login
- Set `REDCELL_SESSION` env var dengan session cookie
- Lihat SETUP.md

---

## LLM Cost Tracking

REDCELL tracks spend per run. Check di dashboard:
- Tokens used (input + output)
- Estimated cost by model
- Price per finding

Contoh:
- gpt-4 run: 150K tokens → ~$2-3
- claude-opus run: 100K tokens → ~$1-1.5

---

## Next Steps

1. Setup MCP server (lihat SETUP.md)
2. Configureatur REDCELL_API env var
3. Restart Claude Desktop
4. Test: `list_sessions` di chat
5. Create first session
6. Run authorized pentest!

---

**Remember: Unauthorized access = CRIME. Get written permission first.**
