import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const hospitals = db.prepare('SELECT * FROM hospitals ORDER BY name').all();
    return Response.json(hospitals);
  } catch (error) {
    console.error('[GET /api/hospitals] Error:', error);
    return Response.json(
      { error: 'Failed to fetch hospitals', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    console.log('[POST /api/hospitals] Received:', body);

    if (!body.name?.trim()) {
      return Response.json(
        { error: 'Hospital name is required' },
        { status: 400 }
      );
    }

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO hospitals (name, address, city, phone, email, specialties)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      body.name.trim(),
      body.address || null,
      body.city || null,
      body.phone || null,
      body.email || null,
      body.specialties || null
    );

    console.log('[POST /api/hospitals] Hospital created with ID:', result.lastInsertRowid);

    return Response.json(
      { success: true, id: result.lastInsertRowid },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/hospitals] Error:', error);
    return Response.json(
      { error: 'Failed to create hospital', details: error.message },
      { status: 500 }
    );
  }
}
