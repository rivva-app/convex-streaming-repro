import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import {
  vStreamArgs,
  listUIMessages,
  syncStreams,
  createThread,
  saveMessage,
} from "@convex-dev/agent";
import { chatAgent } from "./agent.config";
import { internal, components } from "./_generated/api";

// Query to list messages with streaming support
// This is the key query that should return streaming deltas
export const listThreadMessages = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    streamArgs: vStreamArgs,
  },
  handler: async (ctx, args) => {
    const paginated = await listUIMessages(ctx, components.agent, args);

    // This should return streaming deltas for React Native
    const streams = await syncStreams(ctx, components.agent, args);

    return { ...paginated, streams };
  },
});

// Mutation to send a message
export const sendMessage = mutation({
  args: {
    threadId: v.string(),
    prompt: v.string(),
  },
  handler: async (ctx, { threadId, prompt }) => {
    // Save the user's message
    const { messageId } = await saveMessage(ctx, components.agent, {
      threadId,
      prompt,
    });

    // Schedule an async action to generate the response
    await ctx.scheduler.runAfter(0, internal.messages.generateResponseAsync, {
      threadId,
      promptMessageId: messageId,
    });

    return { messageId };
  },
});

// Action to generate streaming response
export const generateResponseAsync = action({
  args: {
    threadId: v.string(),
    promptMessageId: v.string(),
  },
  handler: async (ctx, { threadId, promptMessageId }) => {
    // Continue the thread to get a thread object
    const { thread } = await chatAgent.continueThread(ctx, { threadId });

    // Get the messages to find the last user prompt
    const messages = await chatAgent.listMessages(ctx, {
      threadId,
      paginationOpts: { numItems: 1, cursor: null },
    });

    const lastMessage = messages.page[0];
    const prompt =
      typeof lastMessage?.message?.content === "string"
        ? lastMessage.message.content
        : "Continue the conversation";

    // Generate streaming response with deltas saved
    const result = await thread.streamText(
      {
        prompt,
      },
      {
        // CRITICAL: This saves streaming deltas that should be visible in React Native
        saveStreamDeltas: true,
      },
    );

    // Consume the stream to complete the generation
    await result.consumeStream();

    return { success: true };
  },
});

// Mutation to create a new thread
export const createNewThread = mutation({
  handler: async (ctx) => {
    const threadId = await createThread(ctx, components.agent);
    return { threadId };
  },
});
