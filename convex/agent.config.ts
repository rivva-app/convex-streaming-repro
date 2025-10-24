import { Agent } from "@convex-dev/agent";
import { openai } from "@ai-sdk/openai";
import { components } from "./_generated/api";

// Configure the agent with OpenAI
export const chatAgent = new Agent(components.agent, {
  name: "chatAgent",
  languageModel: openai("gpt-4o-mini"),
  textEmbeddingModel: openai.embedding("text-embedding-3-small"),
  instructions: "You are a helpful assistant. Respond conversationally to user messages.",
});
