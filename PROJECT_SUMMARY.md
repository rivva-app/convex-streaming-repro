# Project Summary: Convex Streaming Bug Reproduction

## Overview

This Expo React Native project reproduces the streaming issue described in GitHub issue [get-convex/agent#174](https://github.com/get-convex/agent/issues/174), where AI message streaming does not work properly in React Native environments.

## Project Structure

```
convex-streaming-repro/
├── App.js                      # Main app with ConvexProvider setup
├── ChatScreen.js               # Chat UI with debug logging
├── metro.config.js             # Metro config with unstable_enablePackageExports
├── convex/
│   ├── agent.config.ts         # Agent configuration with OpenAI
│   ├── messages.ts             # Queries and mutations for messaging
│   ├── schema.ts               # Database schema
│   ├── convex.json             # Convex configuration
│   └── tsconfig.json           # TypeScript config for Convex
├── .env.example                # Environment variables template
├── README.md                   # Full documentation
├── SETUP.md                    # Quick setup guide
└── package.json                # Dependencies and scripts
```

## Key Features Implemented

### 1. **Metro Configuration** (metro.config.js)
- Includes `unstable_enablePackageExports: true`
- Required for Convex Agent in React Native
- Part of the reproduction environment

### 2. **Backend (Convex Functions)**

#### Agent Configuration (convex/agent.config.ts)
- Uses OpenAI GPT-4o-mini
- Simple conversational instructions

#### Messages Handler (convex/messages.ts)
- **`listThreadMessages`** query:
  - Accepts `streamArgs` (required for streaming)
  - Calls `syncStreams()` to get delta updates
  - Returns `streams` property (missing in React Native)

- **`sendMessage`** mutation:
  - Saves user message
  - Schedules async response generation

- **`generateResponseAsync`** action:
  - Calls `agent.streamText()` with `saveStreamDeltas: true`
  - Should save incremental deltas for streaming

- **`createNewThread`** mutation:
  - Creates conversation thread

### 3. **Frontend (React Native)**

#### App.js
- Sets up `ConvexProvider` with `ConvexReactClient`
- Reads deployment URL from environment

#### ChatScreen.js
- Full chat interface
- **Extensive debug logging** to demonstrate the bug:
  - Logs message keys to show missing `streams` property
  - Logs each message's streaming status
  - Logs status progression
- Visual indicators for message status
- Input field for sending messages

### 4. **Debug Instrumentation**

The app logs detailed information to help identify the issue:

```javascript
=== CONVEX STREAMING DEBUG ===
Status: success
messageKeys: ['results', 'status', 'isLoading', 'loadMore']
hasStreamsProperty: false  // ❌ BUG: Should be true
streamsValue: undefined    // ❌ BUG: Should contain delta data
Message 0: { status: 'success', streaming: false, ... }  // ❌ Should be 'streaming'
==============================
```

## What Makes This Reproduce the Bug

1. ✅ **React Native environment** (Expo 54.x, React Native 0.81.x)
2. ✅ **Metro config** with package exports enabled
3. ✅ **Proper query implementation** with `vStreamArgs` and `syncStreams`
4. ✅ **Stream deltas enabled** in the action (`saveStreamDeltas: true`)
5. ✅ **Debug logging** to observe the missing streaming behavior

## Expected vs Actual Behavior

### Expected (Web - Works)
- Messages stream character-by-character
- Status: `pending` → `streaming` → `success`
- `streams` property present in query results
- `message.streaming === true` during streaming

### Actual (React Native - Bug)
- Messages appear instantly when complete
- Status: `pending` → `success` (skips streaming)
- No `streams` property in query results
- `message.streaming === false` always

## How to Use This Reproduction

### Setup
1. `npm install`
2. Copy `.env.example` to `.env`
3. Add OpenAI API key to `.env`
4. Run `npm run convex:dev`
5. Copy Convex URL to `.env`
6. Set OpenAI key in Convex: `npx convex env set OPENAI_API_KEY sk-...`
7. Run `npm start`

### Testing
1. Launch app on iOS/Android
2. Send a message
3. Observe console logs showing the bug
4. Notice instant message appearance (no streaming)

## Dependencies

- **Expo**: ~54.0.20
- **React Native**: 0.81.5
- **Convex**: ^1.28.0
- **@convex-dev/agent**: ^0.2.11
- **ai**: ^5.0.78
- **@ai-sdk/openai**: ^2.0.53

## Value for Convex Team

This reproduction provides:
1. ✅ Minimal, focused example
2. ✅ Complete working code
3. ✅ Extensive debug instrumentation
4. ✅ Clear documentation
5. ✅ Easy setup process
6. ✅ All environment details
7. ✅ Direct comparison points (expected vs actual)

## Next Steps

Send this reproduction URL to the Convex team via GitHub issue #174 to help them:
- Understand the exact manifestation of the bug
- Debug the React Native client behavior
- Compare with web implementation
- Identify the root cause
- Develop and test a fix

## Notes

- The same backend code works perfectly on web
- Issue is specific to React Native client
- Possibly related to subscription/polling differences
- May be related to how `streams` property is handled in RN
