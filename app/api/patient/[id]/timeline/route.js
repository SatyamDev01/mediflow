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

    // Fetch patient
    const patient = db
      .prepare('SELECT * FROM patients WHERE id = ?')
      .get(patientId);

    if (!patient) {
      return Response.json(
        { error: 'Patient not found' },
        { status: 404 }
      );
    }

    // Fetch medical events ordered by date descending
    const events = db
      .prepare(`
        SELECT 
          me.id,
          me.patient_id,
          me.provider_id,
          me.event_type,
          me.description,
          me.event_date,
          p.name as provider_name,
          p.specialty
        FROM medical_events me
        LEFT JOIN providers p ON me.provider_id = p.id
        WHERE me.patient_id = ?
        ORDER BY me.event_date DESC
      `)
      .all(patientId);

    // For each event, fetch associated medications
    const eventsWithMeds = events.map(event => {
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
          WHERE patient_id = ? AND start_date = ?
          ORDER BY medication_name
        `)
        .all(patientId, event.event_date);

      return {
        ...event,
        medications: medications || [],
      };
    });

    // Fetch appointments ordered by date
    const appointments = db
      .prepare(`
        SELECT 
          a.id,
          a.patient_id,
          a.provider_id,
          a.appointment_date,
          a.status,
          a.notes,
          p.name as provider_name,
          p.specialty
        FROM appointments a
        LEFT JOIN providers p ON a.provider_id = p.id
        WHERE a.patient_id = ?
        ORDER BY a.appointment_date DESC
      `)
      .all(patientId);

    return Response.json({
      patient,
      events: eventsWithMeds,
      appointments,
    });
  } catch (error) {
    console.error('Error fetching timeline:', error);
    return Response.json(
      { error: 'Failed to fetch timeline' },
      { status: 500 }
    );
  }
}
