'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ProviderPage() {
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showHospitalForm, setShowHospitalForm] = useState(false);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    city: '',
    phone: '',
    email: '',
    specialties: '',
  });
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialty: '',
    hospital_id: '',
    experience_years: '',
    qualifications: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [hospitalsRes, doctorsRes] = await Promise.all([
          fetch('/api/hospitals'),
          fetch('/api/doctors'),
        ]);

        if (hospitalsRes.ok) {
          const hospitalData = await hospitalsRes.json();
          setHospitals(hospitalData);
        }

        if (doctorsRes.ok) {
          const doctorData = await doctorsRes.json();
          setDoctors(doctorData);
        }
      } catch (err) {
        console.error('Error fetching provider data:', err);
        setError('Failed to load provider data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddHospital = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hospitalForm),
      });

      if (response.ok) {
        const newHospital = await response.json();
        setHospitals([...hospitals, { id: newHospital.id, ...hospitalForm }]);
        setHospitalForm({ name: '', city: '', phone: '', email: '', specialties: '' });
        setShowHospitalForm(false);
      }
    } catch (err) {
      console.error('Error adding hospital:', err);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doctorForm),
      });

      if (response.ok) {
        const newDoctor = await response.json();
        setDoctors([...doctors, { id: newDoctor.id, ...doctorForm }]);
        setDoctorForm({ name: '', specialty: '', hospital_id: '', experience_years: '', qualifications: '' });
        setShowDoctorForm(false);
      }
    } catch (err) {
      console.error('Error adding doctor:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-600">Loading provider data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Healthcare Provider Network</h1>
        <p className="text-gray-600 mb-12">Manage hospitals and registered doctors</p>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded mb-6">{error}</div>}

        {/* Hospitals Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">🏥 Registered Hospitals</h2>
            <button
              onClick={() => setShowHospitalForm(!showHospitalForm)}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              + Register Hospital
            </button>
          </div>

          {showHospitalForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <form onSubmit={handleAddHospital} className="space-y-4">
                <input
                  type="text"
                  placeholder="Hospital Name"
                  required
                  value={hospitalForm.name}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={hospitalForm.city}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={hospitalForm.phone}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={hospitalForm.email}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                />
                <textarea
                  placeholder="Specialties (comma-separated)"
                  value={hospitalForm.specialties}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, specialties: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 resize-none"
                  rows="2"
                />
                <div className="flex gap-4">
                  <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg">
                    Save Hospital
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHospitalForm(false)}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {hospitals.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600">No hospitals registered yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hospitals.map((hospital) => (
                <div key={hospital.id} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-gray-900">{hospital.name}</h3>
                  {hospital.city && <p className="text-gray-600 text-sm">📍 {hospital.city}</p>}
                  {hospital.phone && <p className="text-gray-600 text-sm">📱 {hospital.phone}</p>}
                  {hospital.email && <p className="text-gray-600 text-sm">✉️ {hospital.email}</p>}
                  {hospital.specialties && <p className="text-gray-600 text-sm mt-2">Specialties: {hospital.specialties}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Doctors Section */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">👨‍⚕️ Registered Doctors</h2>
            <button
              onClick={() => setShowDoctorForm(!showDoctorForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              + Register Doctor
            </button>
          </div>

          {showDoctorForm && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <form onSubmit={handleAddDoctor} className="space-y-4">
                <input
                  type="text"
                  placeholder="Doctor Name"
                  required
                  value={doctorForm.name}
                  onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Specialty"
                  required
                  value={doctorForm.specialty}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={doctorForm.hospital_id}
                  onChange={(e) => setDoctorForm({ ...doctorForm, hospital_id: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Hospital</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Years of Experience"
                  value={doctorForm.experience_years}
                  onChange={(e) => setDoctorForm({ ...doctorForm, experience_years: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Qualifications (e.g., MBBS, MD)"
                  value={doctorForm.qualifications}
                  onChange={(e) => setDoctorForm({ ...doctorForm, qualifications: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex gap-4">
                  <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg">
                    Save Doctor
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDoctorForm(false)}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {doctors.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600">No doctors registered yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {doctors.map((doctor) => (
                <div key={doctor.id} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-gray-900">Dr. {doctor.name}</h3>
                  <p className="text-gray-600 text-sm">🩺 {doctor.specialty}</p>
                  {doctor.experience_years && <p className="text-gray-600 text-sm">📅 {doctor.experience_years} years experience</p>}
                  {doctor.qualifications && <p className="text-gray-600 text-sm">🎓 {doctor.qualifications}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
