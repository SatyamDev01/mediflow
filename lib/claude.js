import Anthropic from '@anthropic-ai/sdk';

let client = null;

export function getClaudeClient() {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set or is empty');
    }
    client = new Anthropic({
      apiKey,
    });
  }
  return client;
}
