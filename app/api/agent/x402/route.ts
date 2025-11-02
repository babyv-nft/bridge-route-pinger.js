import { createAgentApp, paymentsFromEnv } from "@lucid-dreams/agent-kit";
import { z } from "zod";

// Create the agent with metadata
const { app, addEntrypoint } = createAgentApp(
  {
    name: "x402-agent",
    version: "1.0.0",
    description: "An AI agent accessible via X402 protocol for monetized interactions",
  },
  {
    // Enable payments using environment configuration
    useConfigPayments: true,
    payments: paymentsFromEnv({ defaultPrice: "1000" }),
  }
);

// Add a simple echo entrypoint
addEntrypoint({
  key: "echo",
  description: "Echoes back the provided message",
  input: z.object({
    message: z.string().describe("The message to echo back"),
  }),
  output: z.object({
    echo: z.string().describe("The echoed message"),
    timestamp: z.string().describe("Server timestamp"),
  }),
  price: "500", // 500 base units for this entrypoint
  async handler({ input }) {
    return {
      output: {
        echo: input.message,
        timestamp: new Date().toISOString(),
      },
      usage: {
        total_tokens: input.message.length,
      },
    };
  },
});

// Add a chat entrypoint with streaming support
addEntrypoint({
  key: "chat",
  description: "Chat with the agent and receive streaming responses",
  input: z.object({
    prompt: z.string().describe("The user's message or question"),
    context: z.string().optional().describe("Optional context for the conversation"),
  }),
  output: z.object({
    response: z.string().describe("The agent's response"),
    tokens: z.number().describe("Number of tokens used"),
  }),
  streaming: true,
  price: {
    invoke: "1000",
    stream: "1500",
  },
  async handler({ input }) {
    // Non-streaming response
    const response = `You said: "${input.prompt}". This is a simple echo response. For more advanced AI capabilities, integrate with your preferred LLM provider.`;
    
    return {
      output: {
        response,
        tokens: response.length,
      },
      usage: {
        total_tokens: response.length,
      },
    };
  },
  async stream({ input }, emit) {
    // Streaming response - emit character by character
    const response = `You said: "${input.prompt}". This is a streaming response. Each character is sent as it's generated.`;

    // Stream the response character by character
    for (let i = 0; i < response.length; i++) {
      await emit({
        kind: "delta",
        delta: response[i],
        mime: "text/plain",
      });
      
      // Small delay to simulate real streaming
      await new Promise(resolve => setTimeout(resolve, 20));
    }

    return {
      output: {
        response,
        tokens: response.length,
      },
      usage: {
        total_tokens: response.length,
      },
    };
  },
});

// Add a data processing entrypoint
addEntrypoint({
  key: "process",
  description: "Process and transform data according to specified operations",
  input: z.object({
    data: z.array(z.number()).describe("Array of numbers to process"),
    operation: z.enum(["sum", "average", "max", "min"]).describe("Operation to perform"),
  }),
  output: z.object({
    result: z.number().describe("The result of the operation"),
    operation: z.string().describe("The operation that was performed"),
  }),
  price: "750",
  async handler({ input }) {
    let result: number = 0;
    
    switch (input.operation) {
      case "sum":
        result = input.data.reduce((acc: number, val: number) => acc + val, 0);
        break;
      case "average":
        result = input.data.reduce((acc: number, val: number) => acc + val, 0) / input.data.length;
        break;
      case "max":
        result = Math.max(...input.data);
        break;
      case "min":
        result = Math.min(...input.data);
        break;
    }
    
    return {
      output: {
        result,
        operation: input.operation,
      },
      usage: {
        total_tokens: input.data.length,
      },
    };
  },
});

// Export handlers for Next.js App Router
export async function GET(request: Request) {
  return app.fetch(request);
}

export async function POST(request: Request) {
  return app.fetch(request);
}
