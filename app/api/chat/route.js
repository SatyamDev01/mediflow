import { askMediFlow } from '@/lib/agent';

export async function POST(req) {
  try {
    const body = await req.json();
    const { question, patientData } = body;

    if (!question) {
      return Response.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const response = await askMediFlow(question, patientData || {});

    return Response.json({
      success: true,
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat API error:', error);

    return Response.json(
      {
        error: 'Failed to get response',
        details: error.message
      },
      { status: 500 }
    );
  }
}
