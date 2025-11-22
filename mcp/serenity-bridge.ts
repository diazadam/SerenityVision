
/**
 * SERENITYVISION MCP BRIDGE
 * 
 * This is a Model Context Protocol server that connects Claude Desktop
 * to your SerenityVision lead database.
 * 
 * To run:
 * 1. npm install @modelcontextprotocol/sdk googleapis
 * 2. ts-node serenity-bridge.ts
 * 3. Configure Claude Desktop "claude_desktop_config.json" to point to this script.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { google } from 'googleapis';

// Configuration
// Ideally, use a Service Account key file for local auth
const SPREADSHEET_ID = process.env.SPREADSHEET_ID || 'YOUR_SHEET_ID_HERE';
const KEY_FILE_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json';

const server = new Server(
  {
    name: "serenity-vision-bridge",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Helper to fetch from Sheets
async function getLeadsFromSheet() {
  const auth = new google.auth.GoogleAuth({
    keyFile: KEY_FILE_PATH,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client as any });

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Leads!A:E', // Timestamp, Name, Email, Zip, Status
  });

  const rows = res.data.values;
  if (!rows || rows.length === 0) return [];

  // Convert rows to objects
  const headers = rows[0];
  return rows.slice(1).map(row => {
    let obj: any = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
}

/**
 * Define the tools Claude can use
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_recent_leads",
        description: "Retrieve the most recent pool design leads from the SerenityVision database.",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Number of leads to retrieve (default 10)",
            },
          },
        },
      },
      {
        name: "get_leads_by_zip",
        description: "Find leads in a specific area code to group for service calls.",
        inputSchema: {
          type: "object",
          properties: {
            zipCode: {
              type: "string",
              description: "The 5-digit zip code to search",
            },
          },
          required: ["zipCode"],
        },
      },
    ],
  };
});

/**
 * Handle tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const leads = await getLeadsFromSheet();

    if (request.params.name === "get_recent_leads") {
      const limit = (request.params.arguments?.limit as number) || 10;
      // Return last N leads (assuming new ones are appended at bottom)
      const recent = leads.slice(-limit);
      
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(recent, null, 2),
          },
        ],
      };
    }

    if (request.params.name === "get_leads_by_zip") {
      const zip = request.params.arguments?.zipCode as string;
      const filtered = leads.filter((l: any) => l.ZipCode === zip || l.zipCode === zip); // Case insensitive check typically needed

      return {
        content: [
          {
            type: "text",
            text: filtered.length > 0 
              ? JSON.stringify(filtered, null, 2) 
              : `No leads found in zip code ${zip}.`,
          },
        ],
      };
    }

    throw new Error("Tool not found");
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Error accessing Serenity Database: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("SerenityVision MCP Bridge running on stdio");
}

run().catch((error) => {
  console.error("Fatal error running server:", error);
  (process as any).exit(1);
});
