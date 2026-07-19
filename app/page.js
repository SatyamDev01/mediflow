'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [patients, setPatients] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [patientsRes, hospitalsRes, doctorsRes] = await Promise.all([
          fetch('/api/patients'),
          fetch('/api/hospitals'),
          fetch('/api/doctors')
        ]);

        if (!patientsRes.ok || !hospitalsRes.ok || !doctorsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const patientData = await patientsRes.json();
        const hospitalData = await hospitalsRes.json();
        const doctorData = await doctorsRes.json();

        setPatients(patientData);
        setHospitals(hospitalData);
        setDoctors(doctorData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#0A1628] to-[#0D2339] text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5 w-96 h-96">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="0.5" />
            <path d="M30 50 Q50 30 70 50 Q50 70 30 50" fill="none" stroke="white" strokeWidth="0.5" />
          </svg>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 tracking-tight">
            MediFlow
          </h1>
          <p className="text-2xl text-gray-300 mb-8 max-w-2xl">
            Intelligent Healthcare Navigation
          </p>
          <p className="text-lg text-gray-400 mb-8 max-w-2xl">
            Connecting patients with the right care, at the right time
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link href="/patient" className="bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition transform hover:scale-105">
              Register as Patient
            </Link>
            <Link href="/provider" className="bg-white hover:bg-gray-100 text-[#0A1628] font-semibold py-3 px-8 rounded-lg transition transform hover:scale-105">
              I'm a Healthcare Provider
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics Bar */}
      <div className="bg-white border-b border-[#E2E8F0] py-8 px-4 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-20 animate-pulse mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Total Patients */}
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Patients</p>
                  <p className="text-2xl font-bold text-gray-900">{patients.length}</p>
                </div>
              </div>

              {/* Total Hospitals */}
              <div className="flex items-center gap-4">
                <div className="bg-emerald-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-[#059669]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5.5M9 21H3.5M9 3h5.5M9 3V1m0 0h4m-4 0a2 2 0 100 4h4a2 2 0 100-4m0 0V1m4 0v2m0 0v4" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Registered Hospitals</p>
                  <p className="text-2xl font-bold text-gray-900">{hospitals.length}</p>
                </div>
              </div>

              {/* Total Doctors */}
              <div className="flex items-center gap-4">
                <div className="bg-amber-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-[#D97706]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Registered Doctors</p>
                  <p className="text-2xl font-bold text-gray-900">{doctors.length}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-12 px-4">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Registered Patients Section */}
        <div className="mb-16">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Registered Patients</h2>
              <p className="text-gray-600">View patient profiles and medical records</p>
            </div>
            <Link href="/patient" className="bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition">
              + Register Patient
            </Link>
          </div>

          {patients.length === 0 ? (
            <div className="bg-white rounded-xl border-2 border-dashed border-[#E2E8F0] p-12 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No patients registered yet</h3>
              <p className="text-gray-600 mb-6">Start by registering your first patient to get started with MediFlow</p>
              <Link href="/patient" className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition">
                Register First Patient
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {patients.map((patient) => (
                <Link key={patient.id} href={`/patient/${patient.id}`}>
                  <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-l-4 border-[#2563EB] p-6 h-full">
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-gray-900">{patient.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {patient.age} years • {patient.gender || 'Not specified'}
                      </p>
                    </div>

                    {patient.blood_group && (
                      <div className="mb-3">
                        <span className="inline-block bg-blue-100 text-[#2563EB] text-xs font-semibold px-3 py-1 rounded-full">
                          Blood: {patient.blood_group}
                        </span>
                      </div>
                    )}

                    {patient.chronic_conditions && (
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Conditions:</p>
                        <p className="text-sm text-gray-600">{patient.chronic_conditions}</p>
                      </div>
                    )}

                    <div className="flex items-center text-[#2563EB] font-semibold text-sm mt-4">
                      View Details →
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Ask MediFlow AI</h2>
          <p className="text-gray-600 mb-8">Get healthcare guidance from our intelligent assistant</p>
          <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-8">
            <div className="bg-gradient-to-r from-[#0A1628] to-[#0D2339] rounded-lg p-12 text-white text-center">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-2xl font-bold mb-2">Healthcare Assistant</h3>
              <p className="text-gray-300 mb-6">Ask questions about your health, medications, symptoms, and more</p>
              <Link href="/chat" className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition">
                Start Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
