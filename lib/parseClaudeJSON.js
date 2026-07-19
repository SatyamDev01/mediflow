/**
 * Parse Claude's JSON response defensively.
 * Strips markdown code blocks if present and returns parsed object.
 */
export function parseClaudeJSON(responseText) {
  let cleanedText = responseText.trim();
  
  // Strip markdown code fences
  if (cleanedText.startsWith('```json')) {
    cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleanedText.startsWith('```')) {
    cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  
  try {
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Failed to parse Claude JSON:', error, 'Text:', cleanedText);
    throw new Error('Failed to parse Claude response');
  }
}
