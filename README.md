# MAAS

Mobile Automation API Server wrapping [agent-device](https://agent-device.dev/).

## Capabilities

| Capability | agent-device MCP | MAAS |
|------------|------------------|------|
| **Commands** | | |
| tap, type, fill, swipe, scroll | ✓ | ✓ |
| snapshot, screenshot | ✓ | ✓ |
| back, home, open, find, wait | ✓ | ✓ |
| press, longPress | ✓ | ✓ |
| Element refs (@e1, @e2) | ✓ | ✓ |
| **Protocol** | | |
| MCP (stdio) | ✓ | ✗ |
| HTTP REST | ✗ | ✓ |
| **Features** | | |
| Session management | ✗ (single) | ✓ (multi) |
| Bearer auth | ✗ | ✓ |
| Batch programs | ✗ | ✓ |
| Command definitions endpoint | ✗ | ✓ |
| Swagger docs | ✗ | ✓ |
| **Integration** | | |
| Claude Desktop / Cursor | ✓ | ✗ |
| Any HTTP client | ✗ | ✓ |
| Network accessible | ✗ | ✓ |

## Requirements

- Node.js >= 22.12.0
- macOS (for iOS Simulator)
- Xcode (for iOS)
- Android SDK (for Android)

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file (see `.env.example`):

```bash
PORT=3001
HOST=0.0.0.0
API_TOKEN=your-secret-token  # optional
```

If `API_TOKEN` is set, all `/sessions/*` endpoints require `Authorization: Bearer <token>`.

## Usage

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

API docs: http://localhost:3001/docs

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | No | API info |
| GET | `/health` | No | Health check |
| GET | `/commands` | No | Command definitions |
| GET | `/commands/:action` | No | Specific command |
| GET | `/sessions` | Yes | List sessions |
| POST | `/sessions` | Yes | Create session |
| GET | `/sessions/:id` | Yes | Get session |
| DELETE | `/sessions/:id` | Yes | Close session |
| POST | `/sessions/:id/command` | Yes | Execute command |
| POST | `/sessions/:id/program` | Yes | Execute batch |

## Response Format

**Success** — returns data directly:
```json
{ "id": "abc-123", "platform": "ios", "status": "ready" }
```

**Error** — returns plain text with HTTP status:
```
404: "Session not found"
401: "Unauthorized"
409: "Session is busy"
```

## Command Definitions

The `/commands` endpoint provides machine-readable definitions for LLM integration.

```bash
curl http://localhost:3001/commands
```

```json
{
  "commands": [
    {
      "action": "tap",
      "aliases": ["click"],
      "description": "Tap/click an element on screen",
      "params": {
        "target": {
          "type": "object",
          "properties": {
            "text": { "description": "Find by visible text" },
            "ref": { "description": "Element reference from snapshot" }
          }
        }
      },
      "examples": [
        { "action": "tap", "params": { "target": { "text": "Login" } } }
      ]
    }
  ],
  "examplePrograms": [
    {
      "name": "Login Flow",
      "program": { "commands": [...] }
    }
  ]
}
```

## Examples

### Create Session

```bash
curl -X POST http://localhost:3001/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_TOKEN" \
  -d '{"platform": "ios"}'
```

Response (201):
```json
{
  "id": "abc-123",
  "platform": "ios",
  "status": "ready",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Execute Command

```bash
curl -X POST http://localhost:3001/sessions/abc-123/command \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_TOKEN" \
  -d '{"action": "tap", "params": {"target": {"text": "Login"}}}'
```

Response (200):
```json
{
  "index": 0,
  "action": "tap",
  "status": "success",
  "result": { ... },
  "duration": 120
}
```

### Execute Program

```bash
curl -X POST http://localhost:3001/sessions/abc-123/program \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_TOKEN" \
  -d '{
    "commands": [
      {"action": "tap", "params": {"target": {"text": "Email"}}},
      {"action": "fill", "params": {"target": {"text": "Email"}, "text": "user@test.com"}},
      {"action": "tap", "params": {"target": {"text": "Login"}}},
      {"action": "snapshot"}
    ]
  }'
```

Response (200):
```json
{
  "success": true,
  "results": [...],
  "totalDuration": 450
}
```

## Available Commands

| Action | Description | Params |
|--------|-------------|--------|
| `tap` | Tap element | `{target: {text?, ref?}}` |
| `type` | Type keystrokes | `{text}` |
| `fill` | Fill input | `{target, text}` |
| `swipe` | Swipe | `{direction}` |
| `scroll` | Scroll | `{direction}` |
| `snapshot` | Get UI tree | `{}` |
| `screenshot` | Capture screen | `{}` |
| `back` | Back button | `{}` |
| `home` | Home button | `{}` |
| `open` | Open app | `{app?, platform?}` |
| `find` | Find element | `{target}` |
| `wait` | Wait for element | `{target, timeout?}` |
| `press` | Press key | `{key}` |
| `longPress` | Long press | `{target, duration?}` |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│  MAAS (Fastify) :3001                               │
├─────────────────────────────────────────────────────┤
│  Routes → Services → agent-device                   │
└──────────────────────┬──────────────────────────────┘
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
    iOS Simulator            Android Emulator
    / Device                 / Device
```

## Integration with Agent-Factory

```
Agent-Factory → HTTP → MAAS → agent-device → Mobile Device
```

[agent-factory](https://github.com/Ursa-Minor-Beta/agent-factory)
