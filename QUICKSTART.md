# X402 Agent - Quick Start Guide

Get your X402 agent up and running in 5 minutes!

## Prerequisites

- Node.js 20+ installed
- npm or yarn package manager
- Terminal/command line access

## Step 1: Install Dependencies

All dependencies are already installed! If you need to reinstall:

```bash
npm install
```

## Step 2: Start the Development Server

```bash
npm run dev
```

The agent will be available at: `http://localhost:3000/api/agent/x402`

## Step 3: Test Your Agent

### Option A: Use the Test Script

```bash
./test-agent.sh
```

This will test all endpoints and display results.

### Option B: Manual Testing with cURL

```bash
# Health check
curl http://localhost:3000/api/agent/x402/health

# Echo test
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/echo/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, Agent!"}'

# Chat test
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/chat/invoke \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What can you do?"}'

# Process test
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/process/invoke \
  -H "Content-Type: application/json" \
  -d '{"data": [1,2,3,4,5], "operation": "sum"}'
```

### Option C: Browser Testing

Open your browser and visit:
- http://localhost:3000/api/agent/x402 - HTML manifest viewer
- http://localhost:3000/api/agent/x402/health - Health check
- http://localhost:3000/api/agent/x402/.well-known/agent.json - Full manifest

## Step 4: Explore the Agent

### View Available Entrypoints

```bash
curl http://localhost:3000/api/agent/x402/entrypoints
```

### Get Agent Manifest

```bash
curl http://localhost:3000/api/agent/x402/.well-known/agent.json | jq '.'
```

## What's Available?

Your agent has 3 entrypoints ready to use:

### 1. **echo** - Simple Echo Service
```bash
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/echo/invoke \
  -H "Content-Type: application/json" \
  -d '{"message": "test"}'
```

### 2. **chat** - Interactive Chat
```bash
# Non-streaming
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/chat/invoke \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello!"}'

# Streaming (SSE)
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Tell me a story"}'
```

### 3. **process** - Data Processing
```bash
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/process/invoke \
  -H "Content-Type: application/json" \
  -d '{"data": [10,20,30], "operation": "average"}'
```

Operations: `sum`, `average`, `max`, `min`

## Next Steps

### 1. Customize Your Agent

Edit `/app/api/agent/x402/route.ts` to:
- Add new entrypoints
- Modify existing functionality
- Integrate with LLM providers
- Add custom business logic

### 2. Configure Payments (Optional)

Edit `.env.local` to enable X402 payments:

```bash
FACILITATOR_URL=https://your-facilitator.com
ADDRESS=0xYourPaymentAddress
NETWORK=base-sepolia
DEFAULT_PRICE=1000
```

### 3. Deploy to Production

```bash
# Build for production
npm run build

# Deploy to Vercel
vercel deploy
```

## Common Tasks

### Add a New Entrypoint

Open `/app/api/agent/x402/route.ts` and add:

```typescript
addEntrypoint({
  key: "my-entrypoint",
  description: "My custom entrypoint",
  input: z.object({
    input_field: z.string(),
  }),
  output: z.object({
    result: z.string(),
  }),
  price: "500",
  async handler({ input }) {
    return {
      output: { result: `Processed: ${input.input_field}` },
      usage: { total_tokens: 1 },
    };
  },
});
```

### Test After Changes

```bash
# Rebuild
npm run build

# Restart dev server
npm run dev

# Test your new endpoint
curl -X POST http://localhost:3000/api/agent/x402/entrypoints/my-entrypoint/invoke \
  -H "Content-Type: application/json" \
  -d '{"input_field": "test"}'
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Agent Not Responding
1. Check the dev server is running
2. Verify the URL is correct
3. Check browser console for errors
4. Review server logs in terminal

## Documentation

- **Full Documentation:** See `README-AGENT.md`
- **Implementation Details:** See `AGENT-IMPLEMENTATION.md`
- **TypeScript Examples:** See `examples/use-agent.ts`

## Getting Help

1. Check the documentation files
2. Review the example code
3. Test with the provided test script
4. Check the agent-kit repository

## Success Checklist

- [ ] Dev server is running
- [ ] Health endpoint returns `{"ok": true}`
- [ ] Entrypoints are listed
- [ ] Echo test works
- [ ] Chat test works
- [ ] Process test works
- [ ] Manifest is accessible

If all checks pass, your agent is ready! 🎉

---

**Quick Links:**
- Agent Base URL: http://localhost:3000/api/agent/x402
- Health Check: http://localhost:3000/api/agent/x402/health
- Manifest: http://localhost:3000/api/agent/x402/.well-known/agent.json
- Test Script: `./test-agent.sh`
