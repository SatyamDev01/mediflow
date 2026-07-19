import { getClaudeClient } from '@/lib/claude';
import { parseClaudeJSON } from '@/lib/parseClaudeJSON';

export async function POST(request) {
  try {
    const { text, target_language } = await request.json();

    if (!text || !target_language) {
      return Response.json(
        { error: 'Missing text or target_language' },
        { status: 400 }
      );
    }

    const client = getClaudeClient();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      system: `You are a medical translator for patients with no medical background. Rewrite the given medical text/prescription/terminology in very simple, plain, everyday language a 12-year-old could understand, in the target language specified. Keep it short (3-5 sentences max). Do not add medical advice beyond what's in the original text. Return ONLY valid JSON: { "simplified_text": string }.`,
      messages: [
        {
          role: 'user',
          content: `Text: "${text}"\n\nTarget language: ${target_language}\n\nProvide the simplified explanation in ${target_language}.`,
        },
      ],
    });

    // Extract text from response
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Parse JSON defensively using shared helper
    const parsed = parseClaudeJSON(responseText);

    return Response.json({
      simplified_text: parsed.simplified_text || 'Unable to simplify at this time.',
    });
  } catch (error) {
    console.error('Error in explain API:', error);
    
    return Response.json(
      { error: 'Failed to explain text. Please try again.' },
      { status: 500 }
    );
  }
}
