import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();

    // Total patients
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;

    // Total providers
    const totalProviders = db.prepare('SELECT COUNT(*) as count FROM providers').get().count;

    // Total medications
    const totalMedications = db.prepare('SELECT COUNT(*) as count FROM medications').get().count;

    // Total documents
    const totalDocuments = db.prepare('SELECT COUNT(*) as count FROM documents').get().count;

    // Reminders due (follow-ups past due)
    const remindersDue = db.prepare(`
      SELECT COUNT(*) as count FROM patients 
      WHERE follow_up_date IS NOT NULL 
      AND follow_up_date < datetime('now')
    `).get().count;

    // Appointment counts by status
    const appointmentsByStatus = db.prepare(`
      SELECT status, COUNT(*) as count FROM appointments 
      GROUP BY status
    `).all();

    // Event counts by type
    const eventsByType = db.prepare(`
      SELECT event_type, COUNT(*) as count FROM medical_events 
      GROUP BY event_type
    `).all();

    // Upcoming appointments (next 7 days)
    const upcomingAppointments = db.prepare(`
      SELECT COUNT(*) as count FROM appointments 
      WHERE appointment_date >= datetime('now')
      AND appointment_date <= datetime('now', '+7 days')
      AND status != 'cancelled'
    `).get().count;

    // Medications by frequency distribution
    const medicationFrequency = db.prepare(`
      SELECT frequency, COUNT(*) as count FROM medications 
      WHERE end_date IS NULL OR end_date >= datetime('now')
      GROUP BY frequency
    `).all();

    return Response.json({
      success: true,
      statistics: {
        totalPatients,
        totalProviders,
        totalMedications,
        totalDocuments,
        remindersDue,
        upcomingAppointments,
        appointmentsByStatus: appointmentsByStatus.reduce((acc, item) => {
          acc[item.status] = item.count;
          return acc;
        }, {}),
        eventsByType: eventsByType.reduce((acc, item) => {
          acc[item.event_type] = item.count;
          return acc;
        }, {}),
        medicationFrequency: medicationFrequency.reduce((acc, item) => {
          acc[item.frequency || 'unspecified'] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('[GET /api/analytics] Error:', error);
    return Response.json(
      { error: 'Failed to fetch analytics', details: error.message },
      { status: 500 }
    );
  }
}
