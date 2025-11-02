/**
 * Example: Using the X402 Agent programmatically
 * 
 * This example shows how to interact with the X402 agent
 * from TypeScript/JavaScript code.
 */

// Base URL for the agent (adjust for your environment)
const AGENT_BASE_URL = process.env.AGENT_URL || "http://localhost:3000/api/agent/x402";

// Type definitions for agent responses
interface AgentInvokeResponse<T = unknown> {
  run_id: string;
  status: "completed" | "failed" | "running";
  output?: T;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: {
    code: string;
    message?: string;
  };
}

interface EchoOutput {
  echo: string;
  timestamp: string;
}

interface ChatOutput {
  response: string;
  tokens: number;
}

interface ProcessOutput {
  result: number;
  operation: string;
}

/**
 * Call the echo entrypoint
 */
async function callEcho(message: string): Promise<AgentInvokeResponse<EchoOutput>> {
  const response = await fetch(`${AGENT_BASE_URL}/entrypoints/echo/invoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    throw new Error(`Agent request failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Call the chat entrypoint
 */
async function callChat(
  prompt: string,
  context?: string
): Promise<AgentInvokeResponse<ChatOutput>> {
  const response = await fetch(`${AGENT_BASE_URL}/entrypoints/chat/invoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, context }),
  });

  if (!response.ok) {
    throw new Error(`Agent request failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Call the chat entrypoint with streaming
 */
async function* streamChat(prompt: string, context?: string): AsyncGenerator<string> {
  const response = await fetch(`${AGENT_BASE_URL}/entrypoints/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, context }),
  });

  if (!response.ok) {
    throw new Error(`Agent request failed: ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error("Response body is null");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const event = JSON.parse(data);
            if (event.kind === "delta") {
              yield event.delta;
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Call the process entrypoint
 */
async function callProcess(
  data: number[],
  operation: "sum" | "average" | "max" | "min"
): Promise<AgentInvokeResponse<ProcessOutput>> {
  const response = await fetch(`${AGENT_BASE_URL}/entrypoints/process/invoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data, operation }),
  });

  if (!response.ok) {
    throw new Error(`Agent request failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get agent health status
 */
async function getHealth(): Promise<{ ok: boolean; version: string }> {
  const response = await fetch(`${AGENT_BASE_URL}/health`);
  return response.json();
}

/**
 * Get available entrypoints
 */
async function getEntrypoints(): Promise<{
  items: Array<{
    key: string;
    description?: string;
    streaming: boolean;
  }>;
}> {
  const response = await fetch(`${AGENT_BASE_URL}/entrypoints`);
  return response.json();
}

/**
 * Get agent manifest
 */
async function getManifest(): Promise<any> {
  const response = await fetch(`${AGENT_BASE_URL}/.well-known/agent.json`);
  return response.json();
}

// Example usage
async function main() {
  console.log("X402 Agent Client Example");
  console.log("=========================\n");

  // Check health
  const health = await getHealth();
  console.log("Health:", health);
  console.log();

  // List entrypoints
  const entrypoints = await getEntrypoints();
  console.log("Available entrypoints:", entrypoints.items.map(e => e.key));
  console.log();

  // Call echo
  const echoResult = await callEcho("Hello from TypeScript!");
  console.log("Echo result:", echoResult.output);
  console.log();

  // Call chat
  const chatResult = await callChat("What is the meaning of life?");
  console.log("Chat result:", chatResult.output?.response);
  console.log();

  // Stream chat
  console.log("Streaming chat:");
  for await (const chunk of streamChat("Tell me a story")) {
    process.stdout.write(chunk);
  }
  console.log("\n");

  // Call process
  const processResult = await callProcess([1, 2, 3, 4, 5], "sum");
  console.log("Process result:", processResult.output);
  console.log();
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

// Export functions for use in other modules
export {
  callEcho,
  callChat,
  streamChat,
  callProcess,
  getHealth,
  getEntrypoints,
  getManifest,
  type AgentInvokeResponse,
  type EchoOutput,
  type ChatOutput,
  type ProcessOutput,
};
