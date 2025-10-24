# Convex Agent Streaming Bug Reproduction - React Native

This project demonstrates the streaming issue reported in [get-convex/agent#174](https://github.com/get-convex/agent/issues/174).

## 🐛 The Issue

AI message streaming does not work in React Native Expo apps using `@convex-dev/agent`. Messages appear **instantly** instead of streaming **character-by-character**.

### Expected Behavior
- Message status progresses: `pending` → `streaming` → `success`
- Text appears incrementally (character-by-character)
- Delta updates are received via streaming query
- `streams` property is present in query results

### Actual Behavior
- Status jumps directly from `pending` to `success`
- All messages show `streaming: false`
- Complete text arrives instantly when generation completes
- No `streams` property in returned object

## 📋 Environment

- **React Native**: 0.76.x (Expo ~52.x)
- **Convex Agent**: Latest version
- **Metro Config**: `unstable_enablePackageExports: true` (required)

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-actual-api-key
```

### 3. Start Convex Development Server

In a separate terminal:

```bash
npx convex dev
```

When prompted:
- Log in or create a Convex account
- Create a new project
- Copy the deployment URL shown

### 4. Update Convex URL

After `npx convex dev` completes, copy the deployment URL and update your `.env`:

```env
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
```

### 5. Add OpenAI API Key to Convex

```bash
npx convex env set OPENAI_API_KEY sk-your-actual-api-key
```

### 6. Start Expo Development Server

```bash
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app

## 🔍 How to Observe the Bug

### Console Logging

The app includes extensive debug logging. Check your terminal/console for:

```javascript
=== CONVEX STREAMING DEBUG ===
Status: success
IsLoading: false
Message count: 2
messageKeys: ['results', 'status', 'isLoading', 'loadMore']
hasStreamsProperty: false  // ❌ SHOULD BE TRUE
streamsValue: undefined    // ❌ SHOULD HAVE DELTA DATA
Message 0: { status: 'success', streaming: false, textLength: 15 }
Message 1: { status: 'success', streaming: false, textLength: 120 }
==============================
```

### Visual Indicators

In the app UI:
1. Send a message
2. Notice the response appears **instantly** when complete
3. No character-by-character streaming animation
4. Message status shows `success` instead of `streaming` → `success` progression

## 📁 Key Files

### Backend (Convex Functions)

- **`convex/agent.config.ts`**: Agent configuration with OpenAI model
- **`convex/messages.ts`**:
  - `listThreadMessages` query with streaming support (`vStreamArgs`, `syncStreams`)
  - `sendMessage` mutation to send user messages
  - `generateResponseAsync` action with `saveStreamDeltas: true`
- **`convex/schema.ts`**: Database schema with agent tables

### Frontend (React Native)

- **`App.js`**: ConvexProvider setup
- **`ChatScreen.js`**: Chat UI with debug logging
- **`metro.config.js`**: **CRITICAL** - includes `unstable_enablePackageExports: true`

## 🔧 Technical Details

### Metro Configuration

The `metro.config.js` includes the required package exports flag:

```javascript
config.resolver.unstable_enablePackageExports = true;
```

This is **required** per the Convex Agent documentation but may be related to the streaming issue.

### Streaming Query Implementation

The query follows the documented pattern from Convex Agent docs:

```typescript
export const listThreadMessages = query({
  args: {
    threadId: v.id("threads"),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs, // ✅ Included
  },
  handler: async (ctx, args) => {
    const paginated = await listUIMessages(ctx, args);
    const streams = await syncStreams(ctx, args); // ✅ Included
    return { ...paginated, streams }; // ✅ Returns streams
  },
});
```

### Action with Stream Deltas

The action saves stream deltas as documented:

```typescript
const result = await chatAgent.streamText(
  ctx,
  { threadId },
  { prompt: "Continue the conversation" },
  { saveStreamDeltas: true } // ✅ Enabled
);
```

## 📝 Notes

- The **exact same backend code works perfectly on web** (as mentioned in the GitHub issue)
- This is a **React Native-specific issue**
- Possibly related to how React Native handles streaming subscriptions differently from web

## 🔗 Related Links

- **GitHub Issue**: https://github.com/get-convex/agent/issues/174
- **Convex Agent Docs**: https://docs.convex.dev/agent
- **Convex React Native Setup**: https://docs.convex.dev/quickstart/react-native

## 💬 Questions to Investigate

1. Does `useStreamingThreadMessages` work properly on React Native?
2. Could React Native-specific polling delay delta arrival until after message completion?
3. Are there undocumented configuration requirements for React Native streaming?
4. Is the `streams` property being filtered out somewhere in the React Native client?

## 📧 Contact

This reproduction was created to help the Convex team debug and understand the streaming issue in React Native environments.
