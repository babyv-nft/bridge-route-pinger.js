# X402 Agent Setup

This project now includes an AI agent accessible via the X402 protocol using `@lucid-dreams/agent-kit`.

## Agent Endpoints

The agent is available at `/api/agent/x402` and provides the following routes:

### Discovery & Health
- `GET /api/agent/x402/health` - Health check endpoint
- `GET /api/agent/x402/entrypoints` - List all available entrypoints
- `GET /api/agent/x402/.well-known/agent.json` - Agent manifest (AgentCard)
- `GET /api/agent/x402/.well-known/agent-card.json` - Agent card metadata

### Agent Entrypoints

#### 1. Echo (500 base units)
Simple echo service that returns your message with a timestamp.

**Endpoint:** `POST /api/agent/x402/entrypoints/echo/invoke`

**Input:**
```json
{
  "message": "Hello, agent!"
}
```

**Output:**
```json
{
  "run_id": "...",
  "status": "completed",
  "output": {
    "echo": "Hello, agent!",
    "timestamp": "2025-11-02T..."
  },
  "usage": {
    "total_tokens": 13
  }
}
```

#### 2. Chat (1000 base units invoke, 1500 stream)
Chat with the agent with optional streaming support.

**Endpoints:**
- `POST /api/agent/x402/entrypoints/chat/invoke` - Non-streaming
- `POST /api/agent/x402/entrypoints/chat/stream` - Server-Sent Events streaming

**Input:**
```json
{
  "prompt": "What can you help me with?",
  "context": "Optional context"
}
```

**Output (invoke):**
```json
{
  "run_id": "...",
  "status": "completed",
  "output": {
    "response": "...",
    "tokens": 42
  },
  "usage": {
    "total_tokens": 42
  }
}
```

**Output (stream):** Server-Sent Events with `run-start`, `delta`, and `run-end` events.

#### 3. Process (750 base units)
Process arrays of numbers with various operations.

**Endpoint:** `POST /api/agent/x402/entrypoints/process/invoke`

**Input:**
```json
{
  "data": [1, 2, 3, 4, 5],
  "operation": "sum"
}
```

**Operations:** `sum`, `average`, `max`, `min`

**Output:**
```json
{
  "run_id": "...",
  "status": "completed",
  "output": {
    "result": 15,
    "operation": "sum"
  },
  "usage": {
    "total_tokens": 5
  }
}
```

## Configuration

Configure your agent by setting environment variables in `.env.local`:

### Payment Configuration
```bash
FACILITATOR_URL=https://facilitator.example.com
ADDRESS=0xYourPaymentAddress
NETWORK=base-sepolia
DEFAULT_PRICE=1000
```

### Wallet Configuration
```bash
LUCID_API_URL=https://api.lucid-dreams.com
AGENT_WALLET_MAX_PAYMENT_BASE_UNITS=1000000
AGENT_WALLET_MAX_PAYMENT_USDC=1
```

### Agent Identity (ERC-8004 Trust)
```bash
AGENT_DOMAIN=agent.yourdomain.com
CHAIN_ID=84532
IDENTITY_REGISTRY_ADDRESS=0xRegistryAddress
RPC_URL=https://sepolia.base.org
```

## X402 Protocol

The X402 protocol enables monetized API access with automatic payment handling. When payments are configured:

1. Clients make requests with payment credentials
2. The facilitator validates and processes payments
3. The agent executes the requested entrypoint
4. Responses include usage metrics for billing

## Testing the Agent

### Local Testing
```bash
# Start the development server
npm run dev

# Test health endpoint
curl http://localhost:3000/api/agent/x402/health

# List entrypoints
curl http://localhost:3000/api/agent/x402/entrypoints

# Get agent manifest
curl http://localhost:3000/api/agent/x402/.well-known/agent.json

# Invoke echo entrypoint
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/echo/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!"}'
```

### With X402 Payments
When payments are enabled, you'll need to include payment headers or use an X402-compatible client library.

## Extending the Agent

Add new entrypoints in `/app/api/agent/x402/route.ts`:

```typescript
addEntrypoint({
  key: "your-entrypoint",
  description: "Description of what it does",
  input: z.object({
    // Define input schema with Zod
  }),
  output: z.object({
    // Define output schema with Zod
  }),
  price: "1000", // Price in base units
  async handler({ input }) {
    // Your logic here
    return {
      output: { /* your output */ },
      usage: { total_tokens: 0 },
    };
  },
});
```

## Resources

- [@lucid-dreams/agent-kit Documentation](https://github.com/lucid-dreams/agent-kit)
- [X402 Protocol Specification](https://x402.org)
- [Hono Framework](https://hono.dev)
- [Zod Schema Validation](https://zod.dev)
