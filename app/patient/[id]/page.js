'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function PatientDetail() {
  const params = useParams();
  const patientId = params.id;
  const [patient, setPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!patientId) return;

    const fetchPatientData = async () => {
      try {
        setLoading(true);
        
        // Fetch patient info
        const patientResponse = await fetch(`/api/patients`);
        if (!patientResponse.ok) {
          throw new Error(`Failed to fetch patients: ${patientResponse.statusText}`);
        }
        const patientData = await patientResponse.json();

        if (Array.isArray(patientData)) {
          const foundPatient = patientData.find((p) => p.id === parseInt(patientId, 10));
          if (foundPatient) {
            setPatient(foundPatient);
          } else {
            setError('Patient not found');
            setLoading(false);
            return;
          }
        } else {
          setError('Failed to fetch patient data');
          setLoading(false);
          return;
        }

        // Fetch timeline data (events and appointments)
        try {
          const timelineResponse = await fetch(`/api/patient/${patientId}/timeline`);
          if (!timelineResponse.ok) {
            throw new Error(`Failed to fetch timeline: ${timelineResponse.statusText}`);
          }
          const timelineData = await timelineResponse.json();
          
          if (timelineData.events) {
            setEvents(timelineData.events.slice(0, 5)); // Get last 5 events
          }
          if (timelineData.appointments) {
            setAppointments(timelineData.appointments.slice(0, 3)); // Get next 3 appointments
          }
        } catch (timelineError) {
          console.error('Failed to fetch timeline:', timelineError);
        }

        // Fetch active medications
        try {
          const medsResponse = await fetch(`/api/patient/${patientId}/medications`);
          if (medsResponse.ok) {
            const medsData = await medsResponse.json();
            if (medsData.medications) {
              setMedications(medsData.medications);
            }
          }
        } catch (medsError) {
          console.error('Failed to fetch medications:', medsError);
        }

      } catch (err) {
        setError('Error loading patient: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-600">Loading patient information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
          <Link href="/patient" className="text-blue-600 hover:text-blue-800">
            Back to Registration
          </Link>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-600">Patient not found</p>
          <Link href="/patient" className="text-blue-600 hover:text-blue-800">
            Back to Registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link href="/patient" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            ← Back to Registration
          </Link>
        </div>

        {/* Patient Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{patient.name}</h1>
              <p className="text-gray-600 mt-1">Patient ID: #{patient.id}</p>
            </div>
            <div className="bg-blue-100 px-4 py-2 rounded-lg">
              <p className="text-sm font-medium text-blue-800">
                {patient.gender === 'M' ? '👨 Male' : patient.gender === 'F' ? '👩 Female' : 'Other'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <p className="text-gray-600 text-sm">Age</p>
              <p className="text-2xl font-bold text-gray-900">{patient.age}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Blood Group</p>
              <p className="text-xl font-semibold text-red-600">{patient.blood_group || 'N/A'}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Phone</p>
              <p className="text-sm text-gray-900">{patient.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Email</p>
              <p className="text-sm text-gray-900">{patient.email || 'Not provided'}</p>
            </div>
          </div>

          {patient.chronic_conditions && (
            <div className="border-t pt-4">
              <p className="text-gray-600 text-sm mb-2">Chronic Conditions</p>
              <p className="text-gray-900">{patient.chronic_conditions}</p>
            </div>
          )}
        </div>

        {/* Active Medications */}
        {medications.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">💊 Active Medications</h2>
            <div className="space-y-3">
              {medications.map((med) => (
                <div key={med.id} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{med.medicine_name}</p>
                    <div className="text-sm text-gray-600 mt-1">
                      {med.dosage && <span>Dosage: {med.dosage}</span>}
                      {med.frequency && <span> • {med.frequency}</span>}
                      {med.prescribed_by && <span> • By: {med.prescribed_by}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Appointments */}
        {appointments.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">📅 Upcoming Appointments</h2>
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div key={apt.id} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {apt.provider_name ? `Dr. ${apt.provider_name}` : 'Appointment'}
                    </p>
                    <div className="text-sm text-gray-600 mt-1">
                      {apt.scheduled_date && (
                        <span>
                          📆 {new Date(apt.scheduled_date).toLocaleDateString()} 
                          {new Date(apt.scheduled_date).toLocaleTimeString()}
                        </span>
                      )}
                      {apt.department && <span> • {apt.department}</span>}
                      <span> • Status: {apt.status}</span>
                    </div>
                    {apt.reason && <p className="text-sm text-gray-700 mt-1">{apt.reason}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Medical Events */}
        {events.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">📋 Recent Medical Events</h2>
            <div className="space-y-3">
              {events.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{event.event_type}</p>
                    <div className="text-sm text-gray-600 mt-1">
                      {event.event_date && <span>📆 {new Date(event.event_date).toLocaleDateString()}</span>}
                      {event.provider_name && <span> • Provider: {event.provider_name}</span>}
                    </div>
                    {event.description && <p className="text-sm text-gray-700 mt-1">{event.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href={`/upload?patientId=${patient.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg text-center transition"
          >
            📄 Upload Documents
          </Link>
          <Link
            href={`/patient/${patient.id}/timeline`}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg text-center transition"
          >
            📅 Medical Timeline
          </Link>
          <Link
            href={`/patient/${patient.id}/dashboard`}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg text-center transition"
          >
            📊 Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

