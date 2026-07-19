import { getClaudeClient } from '@/lib/claude';
import { parseClaudeJSON } from '@/lib/parseClaudeJSON';
import { readFile } from 'fs/promises';
import { join } from 'path';
import fs from 'fs';

export async function POST(request) {
  try {
    const { filePath, docType, patientId } = await request.json();

    if (!filePath) {
      return Response.json(
        { error: 'No file path provided' },
        { status: 400 }
      );
    }

    // Read the file
    const fullPath = join(process.cwd(), 'public', filePath);

    if (!fs.existsSync(fullPath)) {
      return Response.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    const fileBuffer = await readFile(fullPath);
    
    // Determine media type based on file extension
    const ext = fullPath.toLowerCase().split('.').pop();
    let mediaType = 'application/pdf';
    if (ext === 'jpg' || ext === 'jpeg') {
      mediaType = 'image/jpeg';
    } else if (ext === 'png') {
      mediaType = 'image/png';
    }

    // Convert to base64
    const base64Data = fileBuffer.toString('base64');

    // Call Claude to analyze the document
    const client = getClaudeClient();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: `You are a medical document extraction assistant. Extract structured information from the provided medical document. Return ONLY valid JSON, no other text, in this exact shape: { "event_type": "consultation|prescription|test|follow_up|diagnosis", "event_date": "YYYY-MM-DD", "provider_name": string or null, "description": string, "medications": [ { "medicine_name": string, "dosage": string, "frequency": string } ] (empty array if none), "raw_text": string (the full readable text you extracted from the document) }. If a field is not present in the document, use null. Never invent information not present in the document.`,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Please analyze this medical document (${docType}) and extract the key information.`,
            },
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Data,
              },
            },
          ],
        },
      ],
    });

    // Extract and parse the response
    if (!message.content || message.content.length === 0) {
      throw new Error('Claude returned empty content');
    }
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    if (!responseText) {
      throw new Error('Claude returned no text content');
    }
    const analysis = parseClaudeJSON(responseText);

    // If no date is detected, use today
    if (!analysis.event_date) {
      const today = new Date().toISOString().split('T')[0];
      analysis.event_date = today;
    }

    return Response.json({
      success: true,
      ...analysis,
      docType,
      patientId,
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return Response.json(
      { error: 'Analysis failed: ' + error.message },
      { status: 500 }
    );
  }
}
