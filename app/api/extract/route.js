import { getClaudeClient } from '@/lib/claude';
import { parseClaudeJSON } from '@/lib/parseClaudeJSON';
import { readFile } from 'fs/promises';
import { join } from 'path';
import fs from 'fs';

export async function POST(request) {
  try {
    const body = await request.json();
    const { filePath } = body;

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

    // Call Claude to extract information
    const client = getClaudeClient();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: `You are a medical document OCR specialist. Extract structured medical information from the provided document (prescription, medical report, discharge summary, etc.). 

Return ONLY valid JSON in this exact shape, no other text:
{
  "doctor_name": "string or null",
  "hospital_name": "string or null",
  "medicines": [
    {
      "name": "string",
      "dosage": "string",
      "frequency": "string",
      "duration": "string or null",
      "notes": "string or null"
    }
  ],
  "tests": [
    {
      "name": "string",
      "result": "string or null",
      "date": "YYYY-MM-DD or null",
      "status": "string or null"
    }
  ],
  "follow_up_date": "YYYY-MM-DD or null",
  "follow_up_specialty": "string or null",
  "follow_up_notes": "string or null",
  "diagnosis": "string or null",
  "visit_date": "YYYY-MM-DD or null",
  "extracted_text": "string - the full readable text from the document"
}

Instructions:
- Extract doctor/physician name if visible
- Extract hospital, clinic, or healthcare facility name
- List all medications with dosage and frequency
- List all tests mentioned with results if available
- Extract follow-up appointment date and specialty
- Extract diagnosis information if present
- Include visit/appointment date if visible
- Extract all readable text for reference

If a field is not present, use null. Never invent information not in the document. Be thorough but accurate.`,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Please extract all medical information from this document. Be thorough in identifying doctors, hospitals, medicines with dosages, tests, and follow-up information.',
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
    
    let extractedData;
    try {
      extractedData = parseClaudeJSON(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Raw response:', responseText);
      return Response.json(
        { 
          error: 'Failed to parse extracted data',
          details: parseError.message,
          rawResponse: responseText.substring(0, 500)
        },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      data: extractedData,
      extractedAt: new Date().toISOString(),
      fileProcessed: filePath,
    });
  } catch (error) {
    console.error('Extraction error:', error);
    return Response.json(
      { 
        error: 'Extraction failed',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
