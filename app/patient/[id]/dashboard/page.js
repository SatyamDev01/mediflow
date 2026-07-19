'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function PatientDashboard() {
  const params = useParams();
  const patientId = params.id;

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
          <h1 className="text-4xl font-bold text-gray-900 mt-4">Patient Dashboard</h1>
          <p className="text-gray-600 mt-2">Patient ID: {patientId}</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="text-center">
            <div className="inline-block bg-indigo-100 rounded-full p-4 mb-4">
              <svg
                className="w-8 h-8 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Dashboard Feature Coming Soon</h2>
            <p className="text-gray-600">
              This feature will provide a comprehensive overview of patient health metrics,
              upcoming appointments, and key health indicators.
            </p>
          </div>
        </div>

        {/* Features Preview */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Health Metrics</h3>
            <p className="text-gray-600 text-sm">Real-time vital signs and health indicators</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Upcoming Care</h3>
            <p className="text-gray-600 text-sm">Next appointments and scheduled follow-ups</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h3>
            <p className="text-gray-600 text-sm">Fast access to common patient care tasks</p>
          </div>
        </div>
      </div>
    </div>
  );
}
