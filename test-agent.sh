#!/bin/bash

# Test script for X402 Agent endpoints
# Note: Start the dev server first with: npm run dev

BASE_URL="http://localhost:3000/api/agent/x402"

echo "Testing X402 Agent Endpoints"
echo "=============================="
echo ""

echo "1. Health Check"
echo "---------------"
curl -s "${BASE_URL}/health" | jq '.' || curl -s "${BASE_URL}/health"
echo ""
echo ""

echo "2. List Entrypoints"
echo "-------------------"
curl -s "${BASE_URL}/entrypoints" | jq '.' || curl -s "${BASE_URL}/entrypoints"
echo ""
echo ""

echo "3. Get Agent Manifest"
echo "---------------------"
curl -s "${BASE_URL}/.well-known/agent.json" | jq '.name, .version, .description' || curl -s "${BASE_URL}/.well-known/agent.json"
echo ""
echo ""

echo "4. Test Echo Entrypoint"
echo "-----------------------"
curl -s -X POST "${BASE_URL}/entrypoints/echo/invoke" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, X402 Agent!"}' | jq '.' || \
curl -s -X POST "${BASE_URL}/entrypoints/echo/invoke" \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, X402 Agent!"}'
echo ""
echo ""

echo "5. Test Chat Entrypoint"
echo "-----------------------"
curl -s -X POST "${BASE_URL}/entrypoints/chat/invoke" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What is 2+2?"}' | jq '.' || \
curl -s -X POST "${BASE_URL}/entrypoints/chat/invoke" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What is 2+2?"}'
echo ""
echo ""

echo "6. Test Process Entrypoint (Sum)"
echo "---------------------------------"
curl -s -X POST "${BASE_URL}/entrypoints/process/invoke" \
  -H "Content-Type: application/json" \
  -d '{"data": [1, 2, 3, 4, 5], "operation": "sum"}' | jq '.' || \
curl -s -X POST "${BASE_URL}/entrypoints/process/invoke" \
  -H "Content-Type: application/json" \
  -d '{"data": [1, 2, 3, 4, 5], "operation": "sum"}'
echo ""
echo ""

echo "7. Test Process Entrypoint (Average)"
echo "-------------------------------------"
curl -s -X POST "${BASE_URL}/entrypoints/process/invoke" \
  -H "Content-Type: application/json" \
  -d '{"data": [10, 20, 30, 40, 50], "operation": "average"}' | jq '.' || \
curl -s -X POST "${BASE_URL}/entrypoints/process/invoke" \
  -H "Content-Type: application/json" \
  -d '{"data": [10, 20, 30, 40, 50], "operation": "average"}'
echo ""
echo ""

echo "All tests completed!"
