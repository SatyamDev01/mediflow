import { getDb } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const patientId = parseInt(id);

    if (isNaN(patientId)) {
      return Response.json(
        { error: 'Invalid patient ID' },
        { status: 400 }
      );
    }

    const db = getDb();

    // Fetch patient to verify they exist
    const patient = db
      .prepare('SELECT * FROM patients WHERE id = ?')
      .get(patientId);

    if (!patient) {
      return Response.json(
        { error: 'Patient not found' },
        { status: 404 }
      );
    }

    // Fetch active medications (medications without end_date)
    const medications = db
      .prepare(`
        SELECT 
          id,
          medication_name,
          dosage,
          frequency,
          prescriber_id,
          start_date,
          end_date
        FROM medications
        WHERE patient_id = ? AND end_date IS NULL
        ORDER BY medication_name
      `)
      .all(patientId);

    return Response.json({
      patient_id: patientId,
      medications: medications || [],
    });
  } catch (error) {
    console.error('Error fetching medications:', error);
    return Response.json(
      { error: 'Failed to fetch medications' },
      { status: 500 }
    );
  }
}
