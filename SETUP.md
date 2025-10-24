# Quick Setup Guide

Follow these steps to get the reproduction running:

## Step 1: Install dependencies
```bash
npm install
```

## Step 2: Create .env file
```bash
cp .env.example .env
```

## Step 3: Start Convex Dev Server
```bash
npx convex dev
```

When prompted:
- Log in or create account
- Create a new project
- Copy the deployment URL that appears

## Step 4: Configure Environment

Edit `.env` and add:
1. Your Convex deployment URL (from step 3)
2. Your OpenAI API key

```env
EXPO_PUBLIC_CONVEX_URL=https://your-actual-deployment.convex.cloud
OPENAI_API_KEY=sk-your-actual-api-key
```

## Step 5: Set OpenAI Key in Convex
```bash
npx convex env set OPENAI_API_KEY sk-your-actual-api-key
```

## Step 6: Start Expo
```bash
npm start
```

Then press `i` for iOS or `a` for Android.

## Observing the Bug

1. Send a message in the chat
2. Watch the console logs
3. Notice:
   - `hasStreamsProperty: false` (should be true)
   - `streaming: false` on all messages
   - Messages appear instantly, not character-by-character

## Expected Console Output (Web - Working)
```
messageKeys: ['results', 'status', 'isLoading', 'loadMore', 'streams']
hasStreamsProperty: true
Message 0: { status: 'streaming', streaming: true, ... }
```

## Actual Console Output (React Native - Bug)
```
messageKeys: ['results', 'status', 'isLoading', 'loadMore']
hasStreamsProperty: false
streamsValue: undefined
Message 0: { status: 'success', streaming: false, ... }
```
