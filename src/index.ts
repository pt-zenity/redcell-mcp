#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";

const REDCELL_API = process.env.REDCELL_API || "http://localhost:8080";
const REDCELL_SESSION = process.env.REDCELL_SESSION || "";

interface RedcellSession {
  id: string;
  name: string;
  kind: string;
  created_at: string;
}

interface RedcellRun {
  id: string;
  session_id: string;
  status: string;
  created_at: string;
  findings_count: number;
}

interface RedcellFinding {
  id: string;
  title: string;
  severity: string;
  description: string;
  host: string;
  verified: boolean;
}

class RedcellMCPServer {
  private server: Server;
  private client = axios.create({
    baseURL: REDCELL_API,
    timeout: 30000,
    withCredentials: true,
  });

  constructor() {
    this.server = new Server({
      name: "redcell-mcp",
      version: "1.0.0",
    });

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "list_sessions",
          description: "List all REDCELL sessions",
          inputSchema: {
            type: "object" as const,
            properties: {},
          },
        },
        {
          name: "create_session",
          description: "Create a new REDCELL session",
          inputSchema: {
            type: "object" as const,
            properties: {
              name: {
                type: "string",
                description: "Session name",
              },
              kind: {
                type: "string",
                enum: ["general", "network", "osint", "code", "mobile"],
                description: "Type of engagement",
              },
              target: {
                type: "string",
                description: "Target URL or IP (comma-separated for multiple)",
              },
              scope: {
                type: "string",
                description: "Scope rules (e.g., 'allow: 192.168.1.0/24')",
              },
            },
            required: ["name", "kind", "target"],
          },
        },
        {
          name: "start_run",
          description: "Start a new run in a session",
          inputSchema: {
            type: "object" as const,
            properties: {
              session_id: {
                type: "string",
                description: "Session ID",
              },
              objective: {
                type: "string",
                description: "Engagement objective",
              },
              model: {
                type: "string",
                description: "LLM model (e.g., gpt-4, claude-opus)",
              },
            },
            required: ["session_id", "objective"],
          },
        },
        {
          name: "list_runs",
          description: "List runs in a session",
          inputSchema: {
            type: "object" as const,
            properties: {
              session_id: {
                type: "string",
                description: "Session ID",
              },
            },
            required: ["session_id"],
          },
        },
        {
          name: "get_run",
          description: "Get details of a run",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
            },
            required: ["run_id"],
          },
        },
        {
          name: "list_findings",
          description: "List findings from a run",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
              severity: {
                type: "string",
                enum: ["critical", "high", "medium", "low", "info"],
                description: "Filter by severity",
              },
            },
            required: ["run_id"],
          },
        },
        {
          name: "verify_finding",
          description: "Verify or dismiss a finding",
          inputSchema: {
            type: "object" as const,
            properties: {
              finding_id: {
                type: "string",
                description: "Finding ID",
              },
              verified: {
                type: "boolean",
                description: "Mark as verified (true) or dismissed (false)",
              },
            },
            required: ["finding_id", "verified"],
          },
        },
        {
          name: "get_report",
          description: "Generate a report for a run",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
              format: {
                type: "string",
                enum: ["pdf", "json", "sarif"],
                description: "Report format",
              },
            },
            required: ["run_id", "format"],
          },
        },
        {
          name: "steer_run",
          description: "Send chat message to steer orchestrator",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
              message: {
                type: "string",
                description: "Message to orchestrator",
              },
            },
            required: ["run_id", "message"],
          },
        },
        {
          name: "stop_run",
          description: "Stop a running engagement",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
            },
            required: ["run_id"],
          },
        },
        {
          name: "get_hosts",
          description: "Get discovered hosts from a run",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
            },
            required: ["run_id"],
          },
        },
        {
          name: "get_loot",
          description: "Get loot/extracted data from a run",
          inputSchema: {
            type: "object" as const,
            properties: {
              run_id: {
                type: "string",
                description: "Run ID",
              },
            },
            required: ["run_id"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "list_sessions":
            return await this.listSessions();
          case "create_session":
            return await this.createSession(args as any);
          case "start_run":
            return await this.startRun(args as any);
          case "list_runs":
            return await this.listRuns(args as any);
          case "get_run":
            return await this.getRun(args as any);
          case "list_findings":
            return await this.listFindings(args as any);
          case "verify_finding":
            return await this.verifyFinding(args as any);
          case "get_report":
            return await this.getReport(args as any);
          case "steer_run":
            return await this.steerRun(args as any);
          case "stop_run":
            return await this.stopRun(args as any);
          case "get_hosts":
            return await this.getHosts(args as any);
          case "get_loot":
            return await this.getLoot(args as any);
          default:
            return {
              isError: true,
              content: [
                {
                  type: "text" as const,
                  text: `Unknown tool: ${name}`,
                },
              ],
            };
        }
      } catch (error) {
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
        };
      }
    });
  }

  private async listSessions() {
    const { data } = await this.client.get<RedcellSession[]>("/api/sessions");
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async createSession(args: any) {
    const { data } = await this.client.post("/api/sessions", {
      name: args.name,
      kind: args.kind,
      target_hosts: args.target.split(",").map((t: string) => t.trim()),
      scope: args.scope || "",
    });
    return {
      content: [
        {
          type: "text" as const,
          text: `Session created: ${JSON.stringify(data, null, 2)}`,
        },
      ],
    };
  }

  private async startRun(args: any) {
    const { data } = await this.client.post(`/api/runs`, {
      session_id: args.session_id,
      objective: args.objective,
      model: args.model || "gpt-4",
    });
    return {
      content: [
        {
          type: "text" as const,
          text: `Run started: ${JSON.stringify(data, null, 2)}`,
        },
      ],
    };
  }

  private async listRuns(args: any) {
    const { data } = await this.client.get(
      `/api/sessions/${args.session_id}/runs`
    );
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async getRun(args: any) {
    const { data } = await this.client.get(`/api/runs/${args.run_id}`);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async listFindings(args: any) {
    const params = args.severity ? { severity: args.severity } : {};
    const { data } = await this.client.get(
      `/api/runs/${args.run_id}/findings`,
      { params }
    );
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async verifyFinding(args: any) {
    const { data } = await this.client.patch(
      `/api/findings/${args.finding_id}`,
      {
        verified: args.verified,
      }
    );
    return {
      content: [
        {
          type: "text" as const,
          text: `Finding updated: ${JSON.stringify(data, null, 2)}`,
        },
      ],
    };
  }

  private async getReport(args: any) {
    const { data } = await this.client.get(
      `/api/runs/${args.run_id}/report/${args.format}`,
      {
        responseType: args.format === "pdf" ? "arraybuffer" : "json",
      }
    );

    if (args.format === "pdf") {
      const buffer = Buffer.from(data).toString("base64");
      return {
        content: [
          {
            type: "text" as const,
            text: `PDF Report (base64):\n${buffer.substring(0, 500)}...`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async steerRun(args: any) {
    const { data } = await this.client.post(
      `/api/runs/${args.run_id}/chat`,
      {
        message: args.message,
      }
    );
    return {
      content: [
        {
          type: "text" as const,
          text: `Orchestrator response: ${JSON.stringify(data, null, 2)}`,
        },
      ],
    };
  }

  private async stopRun(args: any) {
    const { data } = await this.client.post(
      `/api/runs/${args.run_id}/stop`,
      {}
    );
    return {
      content: [
        {
          type: "text" as const,
          text: `Run stopped: ${JSON.stringify(data, null, 2)}`,
        },
      ],
    };
  }

  private async getHosts(args: any) {
    const { data } = await this.client.get(`/api/runs/${args.run_id}/hosts`);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  private async getLoot(args: any) {
    const { data } = await this.client.get(`/api/runs/${args.run_id}/loot`);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("REDCELL MCP Server running on stdio");
  }
}

const server = new RedcellMCPServer();
server.run().catch(console.error);
