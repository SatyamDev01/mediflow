import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const patients = db.prepare('SELECT * FROM patients ORDER BY name').all();
    
    return Response.json(patients);
  } catch (error) {
    console.error('[GET /api/patients] Error:', error);
    return Response.json(
      { error: 'Failed to fetch patients', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    console.log('[POST /api/patients] Request received');
    
    const body = await request.json();
    console.log('[POST /api/patients] Body:', JSON.stringify(body, null, 2));

    // Validate required fields
    if (!body.name?.trim()) {
      console.log('[POST /api/patients] Validation failed: name is required');
      return Response.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!body.age || isNaN(body.age) || body.age < 1 || body.age > 150) {
      console.log('[POST /api/patients] Validation failed: invalid age');
      return Response.json(
        { error: 'Age must be between 1 and 150' },
        { status: 400 }
      );
    }

    if (!body.gender) {
      console.log('[POST /api/patients] Validation failed: invalid gender');
      return Response.json(
        { error: 'Gender is required' },
        { status: 400 }
      );
    }

    const db = getDb();

    // Insert patient into database with new schema
    const stmt = db.prepare(`
      INSERT INTO patients (
        name,
        age,
        gender,
        phone,
        email,
        blood_group,
        chronic_conditions
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      body.name.trim(),
      parseInt(body.age, 10),
      body.gender,
      body.phone || null,
      body.email || null,
      body.blood_group || null,
      body.chronic_conditions || null
    );

    console.log('[POST /api/patients] Patient inserted successfully with ID:', result.lastInsertRowid);

    return Response.json(
      {
        success: true,
        id: result.lastInsertRowid,
        message: 'Patient registered successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/patients] Error:', error.message);
    return Response.json(
      { error: 'Failed to save patient', details: error.message },
      { status: 500 }
    );
  }
}
