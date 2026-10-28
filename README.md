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

### iOS Compatibility

Full iOS automation requires **Xcode 16+** and **macOS Sonoma 14.5+**.

| Command | Xcode 16+ | Xcode 13-15 |
|---------|-----------|-------------|
| `open` | ✓ | ✓ |
| `screenshot` | ✓ | ✓ |
| `home` | ✓ | ✓ |
| `back` | ✓ | ✓ |
| `snapshot` | ✓ | ✗ |
| `tap` | ✓ | ✗ |
| `type` | ✓ | ✗ |
| `swipe` | ✓ | ✗ |
| `press` | ✓ | ✗ |

Commands like `tap`, `type`, and `snapshot` require the XCUITest runner, which uses Xcode 16 project features (`PBXFileSystemSynchronizedRootGroup`).

### Android Compatibility

Android automation works on any OS (macOS, Linux, Windows) with Android SDK installed. No Xcode required.

## Installation

```bash
npm install
```

## Configuration

```bash
cp .env.example .env
```

See `.env.example` for all available options. Key settings:

| Variable | Description |
|----------|-------------|
| `API_TOKEN` | Auth token for protected endpoints (optional) |
| `ANDROID_ADB_HOST` | Default Android device/emulator address |

## Usage

### PATH Setup (Android)

Ensure `adb` is in your PATH. Add to `~/.zshrc` or `~/.bash_profile`:

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

Then restart your terminal or run `source ~/.zshrc`. Verify with `adb --version`.

### Boot iOS Simulator

```bash
open -a Simulator
# or pick a specific device:
xcrun simctl list devices available
xcrun simctl boot "iPhone 17 Pro"
```

### Run Server

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

API docs: http://localhost:3001/docs

## Docker

### Full Stack (Linux only)

Run both MAAS and Android emulator in Docker. Requires KVM for hardware acceleration.

```bash
cp .env.example .env
docker-compose up -d

# Rebuild after code changes
docker-compose up -d --build 

# View emulator: http://localhost:6080
# API: http://localhost:3001/docs
```

### MAAS Only (macOS)

On macOS, run the emulator natively and only MAAS in Docker:

```bash
# 1. Start Android emulator via Android Studio

# 2. Enable ADB over TCP
adb tcpip 5555

# 3. Set .env
echo "ANDROID_ADB_HOST=host.docker.internal:5555" >> .env

# 4. Build
docker build -t maas .

# 5. Run MAAS container (mount ADB keys for auth)
docker run --name maas -p 3001:3001 \
  -v ~/.android:/root/.android:ro \
  --env-file .env maas

# Rebuild after code changes
docker build -t maas . && docker rm -f maas && docker run -d --name maas -p 3001:3001 \
  -v ~/.android:/root/.android:ro --env-file .env maas
```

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
# Android
curl -X POST http://localhost:3001/sessions \
  -H "Content-Type: application/json" \
  -d '{"platform": "android"}'

# iOS
curl -X POST http://localhost:3001/sessions \
  -H "Content-Type: application/json" \
  -d '{"platform": "ios"}'
```

### Execute Commands

```bash
# Screenshot
curl -X POST http://localhost:3001/sessions/<ID>/command \
  -H "Content-Type: application/json" \
  -d '{"action": "screenshot"}'

# UI Snapshot
curl -X POST http://localhost:3001/sessions/<ID>/command \
  -H "Content-Type: application/json" \
  -d '{"action": "snapshot"}'

# Tap element by text
curl -X POST http://localhost:3001/sessions/<ID>/command \
  -H "Content-Type: application/json" \
  -d '{"action": "tap", "params": {"target": {"text": "Settings"}}}'

# Type text
curl -X POST http://localhost:3001/sessions/<ID>/command \
  -H "Content-Type: application/json" \
  -d '{"action": "type", "params": {"text": "hello"}}'
```

### Execute Program (batch)

```bash
curl -X POST http://localhost:3001/sessions/<ID>/program \
  -H "Content-Type: application/json" \
  -d '{
    "commands": [
      {"action": "tap", "params": {"target": {"text": "Search"}}},
      {"action": "type", "params": {"text": "hello"}},
      {"action": "screenshot"}
    ]
  }'
```

### Close Session

```bash
curl -X DELETE http://localhost:3001/sessions/<ID>
```

> Add `-H "Authorization: Bearer $API_TOKEN"` if `API_TOKEN` is set in `.env`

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
