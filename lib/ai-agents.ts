// AI assistants and crawlers, told apart by their user agent. proxy.ts uses this to hand them the
// Markdown notebook instead of the 3D one, and lib/ai-docs.ts to record which one read it.
// "User fetch" agents fetch a page because a person asked them to; crawlers index ahead of time.

const agents: [pattern: RegExp, name: string][] = [
  [/ChatGPT-User/i, "ChatGPT, user fetch"],
  [/OAI-SearchBot/i, "ChatGPT search"],
  [/GPTBot/i, "OpenAI crawler"],
  [/Claude-User/i, "Claude, user fetch"],
  [/Claude-SearchBot/i, "Claude search"],
  [/ClaudeBot|anthropic-ai|Claude-Web/i, "Anthropic crawler"],
  [/Perplexity-User/i, "Perplexity, user fetch"],
  [/PerplexityBot/i, "Perplexity crawler"],
  [/Google-Extended|GoogleAgent|Gemini/i, "Gemini"],
  [/meta-externalagent|meta-externalfetcher/i, "Meta AI"],
  [/MistralAI-User/i, "Mistral, user fetch"],
  [/cohere-ai|cohere-training/i, "Cohere"],
  [/DuckAssistBot/i, "DuckDuckGo AI"],
  [/YouBot/i, "You.com"],
  [/Amazonbot/i, "Amazon"],
  [/Bytespider/i, "ByteDance"],
];

/** The AI agent behind a user agent string, or null for anything else (people, search engines). */
export function aiAgent(userAgent: string | null): string | null {
  if (!userAgent) return null;
  return agents.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;
}
