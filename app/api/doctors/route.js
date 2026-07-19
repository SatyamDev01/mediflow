import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const doctors = db.prepare('SELECT * FROM doctors ORDER BY name').all();
    return Response.json(doctors);
  } catch (error) {
    console.error('[GET /api/doctors] Error:', error);
    return Response.json(
      { error: 'Failed to fetch doctors', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    console.log('[POST /api/doctors] Received:', body);

    if (!body.name?.trim()) {
      return Response.json(
        { error: 'Doctor name is required' },
        { status: 400 }
      );
    }

    if (!body.specialty?.trim()) {
      return Response.json(
        { error: 'Specialty is required' },
        { status: 400 }
      );
    }

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO doctors (name, specialty, hospital_id, experience_years, qualifications, area_of_expertise, phone, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      body.name.trim(),
      body.specialty.trim(),
      body.hospital_id || null,
      body.experience_years || null,
      body.qualifications || null,
      body.area_of_expertise || null,
      body.phone || null,
      body.email || null
    );

    console.log('[POST /api/doctors] Doctor created with ID:', result.lastInsertRowid);

    return Response.json(
      { success: true, id: result.lastInsertRowid },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/doctors] Error:', error);
    return Response.json(
      { error: 'Failed to create doctor', details: error.message },
      { status: 500 }
    );
  }
}
