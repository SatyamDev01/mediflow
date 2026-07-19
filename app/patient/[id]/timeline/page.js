'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function PatientTimeline() {
  const params = useParams();
  const patientId = params.id;
  const [events, setEvents] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!patientId) return;

    const fetchTimeline = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/patient/${patientId}/timeline`);

        if (!response.ok) {
          throw new Error('Failed to fetch timeline');
        }

        const data = await response.json();
        setEvents(data.events || []);
        setAppointments(data.appointments || []);
      } catch (err) {
        console.error('Error fetching timeline:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeline();
  }, [patientId]);

  const getEventColor = (eventType) => {
    const colors = {
      consultation: 'bg-blue-50 border-l-4 border-blue-500',
      prescription: 'bg-green-50 border-l-4 border-green-500',
      test: 'bg-purple-50 border-l-4 border-purple-500',
      follow_up: 'bg-orange-50 border-l-4 border-orange-500',
      diagnosis: 'bg-red-50 border-l-4 border-red-500',
    };
    return colors[eventType] || 'bg-gray-50 border-l-4 border-gray-500';
  };

  const getEventBadgeColor = (eventType) => {
    const colors = {
      consultation: 'bg-blue-100 text-blue-800',
      prescription: 'bg-green-100 text-green-800',
      test: 'bg-purple-100 text-purple-800',
      follow_up: 'bg-orange-100 text-orange-800',
      diagnosis: 'bg-red-100 text-red-800',
    };
    return colors[eventType] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-600">Loading timeline...</p>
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
          <Link href={`/patient/${patientId}`} className="text-blue-600 hover:text-blue-800">
            ← Back to Patient
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/patient/${patientId}`}
            className="text-indigo-600 hover:text-indigo-800 font-medium mb-4 inline-block"
          >
            ← Back to Patient Detail
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mt-4">Medical Timeline</h1>
          <p className="text-gray-600 mt-2">Patient ID: {patientId}</p>
        </div>

        {/* Medical Events */}
        {events.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📋 Medical Events</h2>
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className={`rounded-lg shadow p-6 ${getEventColor(event.event_type)}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getEventBadgeColor(event.event_type)}`}>
                          {event.event_type.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{event.description}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        📅 {new Date(event.event_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4 text-sm text-gray-700">
                    {event.provider_name && <p>👨‍⚕️ {event.provider_name}</p>}
                    {event.hospital && <p>🏥 {event.hospital}</p>}
                  </div>

                  {event.medications && event.medications.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Associated Medications:</p>
                      <div className="flex flex-wrap gap-2">
                        {event.medications.map((med) => (
                          <span key={med.id} className="bg-white bg-opacity-60 text-gray-800 text-xs px-2 py-1 rounded">
                            {med.medication_name} {med.dosage && `• ${med.dosage}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Appointments */}
        {appointments.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📅 Appointments</h2>
            <div className="space-y-4">
              {appointments.map((apt) => (
                <div key={apt.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-lg font-semibold text-gray-900">
                        {apt.provider_name ? `Dr. ${apt.provider_name}` : 'Appointment'}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">📅 {new Date(apt.appointment_date).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      apt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {apt.status.toUpperCase()}
                    </span>
                  </div>
                  {apt.reason && <p className="text-gray-700 mt-2">{apt.reason}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {events.length === 0 && appointments.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 text-lg">No medical events or appointments found</p>
            <p className="text-gray-500 mt-2">Upload documents or create events to populate the timeline</p>
          </div>
        )}
      </div>
    </div>
  );
}
