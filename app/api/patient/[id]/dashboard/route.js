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

    // Fetch active medications (medications without end_date)
    const activeMedications = db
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

    // Fetch pending appointments
    const pendingAppointments = db
      .prepare(`
        SELECT 
          a.id,
          a.appointment_date,
          a.status,
          a.notes,
          p.name as provider_name,
          p.specialty as department
        FROM appointments a
        LEFT JOIN providers p ON a.provider_id = p.id
        WHERE a.patient_id = ? AND a.status = 'pending'
        ORDER BY a.appointment_date ASC
      `)
      .all(patientId);

    // Fetch missed appointments
    const missedAppointments = db
      .prepare(`
        SELECT 
          a.id,
          a.appointment_date,
          a.status,
          a.notes,
          p.name as provider_name,
          p.specialty as department
        FROM appointments a
        LEFT JOIN providers p ON a.provider_id = p.id
        WHERE a.patient_id = ? AND a.status = 'missed'
        ORDER BY a.appointment_date DESC
      `)
      .all(patientId);

    // Fetch all appointments for compliance calculation
    const allAppointments = db
      .prepare(`
        SELECT 
          id,
          appointment_date,
          status
        FROM appointments
        WHERE patient_id = ?
      `)
      .all(patientId);

    // Compute reminders
    const reminders = [];

    // Add medication reminders (ongoing medications without end_date)
    const ongoingMeds = activeMedications.filter(med => !med.end_date);
    ongoingMeds.forEach(med => {
      reminders.push({
        type: 'medication',
        label: `${med.medication_name} ${med.dosage} — ${med.frequency}`,
        date: null,
        urgency: 'normal',
        details: {
          medicineName: med.medication_name,
          dosage: med.dosage,
        },
      });
    });

    // Add pending appointments within next 14 days
    const now = new Date();
    const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    pendingAppointments.forEach(apt => {
      const aptDate = new Date(apt.appointment_date);
      if (aptDate >= now && aptDate <= twoWeeksLater) {
        reminders.push({
          type: 'appointment',
          label: `${apt.department || 'Appointment'} with ${apt.provider_name || 'Provider'}`,
          date: apt.appointment_date,
          urgency: 'high',
          details: {
            department: apt.department,
            provider: apt.provider_name,
          },
        });
      }
    });

    // Add missed appointments flagged as needing rescheduling
    missedAppointments.slice(0, 3).forEach(apt => {
      reminders.push({
        type: 'missed_followup',
        label: `Reschedule: ${apt.department || 'Appointment'} with ${apt.provider_name || 'Provider'}`,
        date: apt.appointment_date,
        urgency: 'high',
        details: {
          department: apt.department,
          provider: apt.provider_name,
        },
      });
    });

    // Sort reminders by urgency and date
    reminders.sort((a, b) => {
      if (a.urgency !== b.urgency) {
        return a.urgency === 'high' ? -1 : 1;
      }
      if (a.date && b.date) {
        return new Date(a.date) - new Date(b.date);
      }
      return 0;
    });

    // Compute compliance summary
    const completedCount = allAppointments.filter(a => a.status === 'completed').length;
    const missedCount = allAppointments.filter(a => a.status === 'missed').length;
    const totalEvaluated = completedCount + missedCount;
    const compliancePercentage = totalEvaluated > 0 
      ? Math.round((completedCount / totalEvaluated) * 100) 
      : 0;

    return Response.json({
      patient,
      active_medications: activeMedications || [],
      pending_appointments: pendingAppointments || [],
      missed_appointments: missedAppointments || [],
      upcoming_reminders: reminders,
      compliance_summary: {
        compliance_percentage: compliancePercentage,
        completed_count: completedCount,
        missed_count: missedCount,
        total_evaluated: totalEvaluated,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    return Response.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
