---
name: redcell-orchestrator
description: >
  Autonomous penetration test orchestrator using REDCELL AI agents.
  Plans engagements, monitors execution, triages findings, generates reports.
model: claude-opus
parameters:
  temperature: 0.7
  max_tokens: 8000
---

# REDCELL Orchestrator Agent

Autonomous agent untuk mengelola full penetration test lifecycle menggunakan REDCELL.

## Kapan pakai

- **Full automation** - Define target dan objective, agent handle semuanya
- **Unattended runs** - Start engagement, agent monitors sampai complete
- **Report generation** - Agent automatically triage findings dan generate output
- **Multi-session management** - Jalankan multiple tests in parallel (dengan approval)

## Workflow

Agent akan:

1. **Plan** - Confirm scope, target list, rules of engagement
2. **Execute** - Start run, monitor progress
3. **Monitor** - Poll findings, ask clarification kalau ambiguous
4. **Triage** - Verify/dismiss findings, merge duplicates
5. **Report** - Generate PDF + JSON + SARIF

---

## Setup

### 1. Create Agent Definition

Buat file `.claude/agents/redcell-orchestrator.md` dengan isi CLAUDE-AGENT.md ini.

### 2. Enable dalam settings.json

```json
{
  "agents": {
    "redcell-orchestrator": {
      "file": ".claude/agents/redcell-orchestrator.md",
      "enabled": true
    }
  }
}
```

### 3. Run dari CLI atau UI

```bash
claude agent run redcell-orchestrator --prompt "Pentest internal network 192.168.1.0/24"
```

---

## Prompt Examples

### Full penetration test

```
Run a network penetration test against our internal lab environment:
- Target: 192.168.1.0/24
- Scope: All systems except production DB (10.1.0.5)
- Objective: Find and exploit vulnerabilities. Map network architecture.
  Extract proof (screenshots, hashes). Do not modify or delete data.
- Duration: 4 hours max
- Model: gpt-4 (don't care about cost for lab)

Create session, run, monitor, and generate a full report at the end.
When you have high-confidence findings, verify them. Dismiss false positives.
Ask me before accessing production systems.
```

### Code security review

```
Audit security of our internal Go repository for SSRF, SQL injection, auth bypass:
- Repo: github.com/acme/internal-api
- Focus: Authentication handlers, database queries, HTTP client calls
- Objective: Find and report vulnerabilities with remediation

Create code-kind session, run analysis, verify findings, generate SARIF report.
```

### Mobile app analysis

```
Analyze our Android app for security issues:
- App: acme-mobile.apk
- Focus: Credential storage, API calls, local data encryption
- Objective: Find hardcoded secrets, weak crypto, exposed endpoints

Create mobile-kind session, run analysis, generate report.
```

### OSINT reconnaissance

```
Perform passive reconnaissance on acme.com:
- Gather: Subdomains, DNS records, public IPs, tech stack
- Sources: DNS, WHOIS, Shodan passive queries only
- Objective: Map attack surface from public sources

Create osint-kind session, run passive collection, generate report.
```

---

## Agent Logic

### Input Validation

```
Agent checks:
1. Target is authorized (ask if not sure)
2. Scope is defined (ask for exclusions)
3. Engagement rules clear (data modification? destructive testing?)
4. Session kind matches objective (network/osint/code/mobile/general)
```

### Execution

```
1. Create session with scope rules
2. Start run with LLM + objective
3. Poll status every 30 seconds
4. Stream findings as they arrive
5. Ask human for guidance if ambiguous
```

### Monitoring

```
While run is active:
- Check findings list (critical first)
- Get discovered hosts/services
- Monitor loot extraction
- Watch for high-risk actions (needs approval)
```

### Approval Gates

Agent asks before:
- Dumping database tables
- Downloading sensitive files
- Accessing production systems
- Exfiltrating data
- Running destructive tools

### Finding Triage

```
For each finding:
1. If confidence >= 95%: Verify as legitimate
2. If confidence < 50%: Dismiss as false positive
3. If 50-95%: Ask human
4. Merge duplicate findings
```

### Report Generation

```
After run complete:
1. Collect all verified findings
2. Sort by severity (critical > high > medium > low > info)
3. Generate PDF (executive summary + details + remediation)
4. Export JSON (for database integration)
5. Export SARIF (for IDE integration)
5. Summary: "X critical, Y high findings verified"
```

---

## Configuration

### Model Selection

```
Temperature: 0.7 (balanced planning + creativity)
Max tokens: 8000 (longer reasoning for complex decisions)
```

Untuk faster runs (trade-off accuracy):
```
model: claude-sonnet
temperature: 0.5
```

Untuk more thorough analysis:
```
model: claude-opus
temperature: 0.8
```

### Approval Thresholds

Edit `.claude/agents/redcell-orchestrator.md`:

```
ask_on_finding_confidence < 60  # Ask for borderline findings
ask_on_data_access = true       # Always ask before accessing data
ask_on_destructive = true       # Always ask before destructive actions
auto_verify_confidence > 90     # Auto-verify high-confidence findings
```

---

## Monitoring Active Agent

Agent runs in background. Monitor dengan:

```bash
# List running agents
claude agent list

# Get status
claude agent status <agent-id>

# View logs
claude agent logs <agent-id>

# Stop agent
claude agent stop <agent-id>
```

Atau di Claude Desktop:
- View → Agents Panel
- See active agents + status
- Real-time findings counter
- Kill button if needed

---

## Output

Agent produces:

**Console output:**
```
[16:34] Creating session: "Internal Lab Audit"
[16:35] Session created: sess_xyz
[16:35] Starting run with objective...
[16:36] Run started: run_abc
[16:37] ⬇ Polling findings...
[16:50] ✓ 1 critical finding: SQL injection in /api/users
[17:02] Q: Dump user table? (yes/no)
[17:03] > yes, with approval from security team
[17:15] ✓ 2 more high findings verified
[18:15] Run complete. Generating reports...
[18:20] ✓ Reports generated: PDF, JSON, SARIF
[18:20] Summary: 1 CRITICAL, 2 HIGH, 5 MEDIUM findings verified
```

**Files generated:**
```
./reports/
├── REDCELL_Report_run_abc.pdf          # Executive summary
├── REDCELL_Report_run_abc.json         # Machine-readable
└── REDCELL_Report_run_abc.sarif        # IDE integration
```

---

## Workflow Example

**Start:**
```bash
claude agent run redcell-orchestrator \
  --prompt "Pentest 192.168.1.5. Jangan touch database. 2 hours."
```

**Agent interactive flow:**

```
Agent: Confirming scope for network pentest:
- Target: 192.168.1.5
- Excluded: Database (10.1.0.5)
- Duration: 2 hours
Is this correct? (yes/no)
> yes

Agent: Creating session "Network Pentest 192.168.1.5"...
Session created: sess_abc123

Agent: Starting run with objective:
"Find vulnerabilities in network services. Map architecture.
Do not access or modify database."

Run started: run_xyz789

Agent: Monitoring execution...
[Progress bar: ████░░░░░░] 40% complete

Agent: Finding detected! SQL Injection in /admin login
Confidence: 92%
⚠ Potential impact: User data extraction
Verify this finding? (yes/no)
> yes
✓ Finding verified

Agent: 2 more high-severity findings detected...
[Continue polling]

Agent: Run completed in 1h 45m
Final results:
- 1 CRITICAL (SQL injection)
- 2 HIGH (XSS, weak auth)
- 4 MEDIUM (config issues)

Generating report...
✓ PDF report saved: ./reports/REDCELL_Report_run_xyz789.pdf
✓ JSON saved: ./reports/REDCELL_Report_run_xyz789.json

Done! Report ready for client delivery.
```

---

## Best Practices

1. **Define scope clearly** - exclude production, dangerous tools, etc.
2. **Review critical findings** - never dismiss without investigation
3. **Keep approval gates** - don't trust automation 100%
4. **Merge findings** - duplicate findings inflate report
5. **Document decisions** - save justification for dismissed findings
6. **Archive reports** - keep copies for audit trail

---

## Customization

### Extend with custom rules

Create `.claude/agents/redcell-orchestrator-custom.md`:

```markdown
---
name: redcell-orchestrator-custom
extends: redcell-orchestrator
---

# Custom Approval Rules

Before accessing any database:
- Require explicit human approval
- Log access to audit trail
- Limit data extraction to 1000 rows max

Before exfiltrating credentials:
- Notify security team
- Require signed approval
- Mask sensitive parts in reports
```

### Integration with CI/CD

Schedule nightly tests:

```yaml
# .github/workflows/redcell-nightly.yml
name: Nightly Security Test
on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM UTC

jobs:
  pentest:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run REDCELL audit
        run: |
          claude agent run redcell-orchestrator \
            --prompt "Audit internal API endpoint on 10.0.1.5. Standard scope."
```

---

## Troubleshooting

**"Agent stuck on approval"**
- Claude waits for human input
- Send message in Claude chat

**"High false positive rate"**
- Lower confidence threshold in agent settings
- Configure custom verification logic
- Use `--prompt "Prioritize accuracy over speed"`

**"Run timeout"**
- Increase duration limit: `--prompt "...duration: 6 hours max"`
- Split into multiple sessions

---

## Security Considerations

1. **No data exfiltration by default** - agent asks before accessing sensitive data
2. **Scope enforcement** - REDCELL verifies targets
3. **Audit logging** - all actions logged in REDCELL database
4. **Session isolation** - separate sessions for separate engagements
5. **Credential protection** - API keys encrypted, never logged

---

## Legal Compliance

Agent ensures:
- ✅ No testing outside defined scope
- ✅ No destructive actions without approval
- ✅ Audit trail of all approvals
- ✅ Reports suitable for legal discovery

**You remain responsible** for authorization and legal compliance.

---

**Use responsibly. Authorized testing only.**
