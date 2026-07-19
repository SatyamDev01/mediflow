export async function GET() {
  return Response.json({
    keyExists: !!process.env.GEMINI_API_KEY,
  });
}