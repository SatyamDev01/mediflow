'use client';

import { useState } from 'react';
import Link from 'next/link';

const DOCUMENT_TYPES = [
  { value: 'prescription', label: 'Prescription' },
  { value: 'diagnostic_report', label: 'Diagnostic Report' },
  { value: 'discharge_summary', label: 'Discharge Summary' },
  { value: 'lab_report', label: 'Lab Report' },
  { value: 'other', label: 'Other' },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState('prescription');
  const [patientId, setPatientId] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError('Invalid file type. Please upload a PDF or image (JPG/PNG).');
      return;
    }

    // Validate file size
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum size is 10MB.');
      return;
    }

    setFile(selectedFile);
    setError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!file || !patientId || !docType) {
      setError('Please fill in all required fields.');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('docType', docType);
      formData.append('patientId', patientId);
      formData.append('hospitalName', hospitalName);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const data = await response.json();
      setUploadedFile(data);
      setSuccess(`File uploaded successfully: ${data.filename}`);
      setFile(null);
      setPatientId('');
      setHospitalName('');
      setDocType('prescription');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyzeReport = async () => {
    if (!uploadedFile) {
      setError('No file to analyze. Please upload a file first.');
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: uploadedFile?.path,
          docType: uploadedFile?.docType,
          patientId: uploadedFile?.patientId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const data = await response.json();
      setAnalysis(data);
      setSuccess('Report analyzed successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium inline-block mb-4">
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Upload Medical Report</h1>
          <p className="text-xl text-gray-600">
            Upload prescriptions, diagnostic reports, and discharge summaries for AI analysis
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow border border-gray-200 p-8">
              <form onSubmit={handleUpload} className="space-y-6">
                {/* File Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload Document *
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors cursor-pointer">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-12l-3.172-3.172a4 4 0 00-5.656 0L28 20M12 20l3.172-3.172a4 4 0 015.656 0L28 20"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer rounded-md font-medium text-blue-600 hover:text-blue-500">
                          <span>Click to upload</span>
                          <input
                            type="file"
                            className="sr-only"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PDF or image (JPG, PNG) up to 10MB</p>
                    </div>
                  </div>
                  {file && (
                    <p className="mt-2 text-sm text-green-600">
                      ✓ Selected: {file.name}
                    </p>
                  )}
                </div>

                {/* Document Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Document Type *
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {DOCUMENT_TYPES.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Patient ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Patient ID *
                  </label>
                  <input
                    type="number"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    placeholder="e.g., 1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Enter the patient ID (1 or 2 for demo)
                  </p>
                </div>

                {/* Hospital Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Hospital/Source Name
                  </label>
                  <input
                    type="text"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="e.g., Central Hospital"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Success Message */}
                {success && (
                  <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                    {success}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-1">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Supported Formats</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ PDF documents</li>
                <li>✓ JPEG images</li>
                <li>✓ PNG images</li>
                <li>✓ Up to 10MB</li>
              </ul>
            </div>

            <div className="bg-gray-100 border border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Demo Patients</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>
                  <strong>Patient 1:</strong> Margaret Smith (68)
                  <br />
                  <span className="text-gray-500">Hypertension, Diabetes</span>
                </li>
                <li className="mt-4">
                  <strong>Patient 2:</strong> David Thompson (34)
                  <br />
                  <span className="text-gray-500">Asthma, Allergies</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        {uploadedFile && (
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Uploaded File</h2>
              
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <p className="text-gray-600">Filename</p>
                  <p className="font-semibold text-gray-900">{uploadedFile.filename}</p>
                </div>
                <div>
                  <p className="text-gray-600">Type</p>
                  <p className="font-semibold text-gray-900 capitalize">
                    {uploadedFile.docType.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Patient ID</p>
                  <p className="font-semibold text-gray-900">{uploadedFile.patientId}</p>
                </div>
                <div>
                  <p className="text-gray-600">File Size</p>
                  <p className="font-semibold text-gray-900">
                    {(uploadedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>

              {/* Analyze Button */}
              <button
                onClick={handleAnalyzeReport}
                disabled={analyzing}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors mb-6"
              >
                {analyzing ? 'Analyzing...' : '🔍 Analyze Report'}
              </button>

              {/* Analysis Results */}
              {analysis && (
                <div className="mt-6 border-t border-gray-200 pt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Event Type */}
                    {analysis.event_type && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Event Type</p>
                        <p className="text-lg font-bold text-blue-600">
                          {analysis.event_type.charAt(0).toUpperCase() + analysis.event_type.slice(1)}
                        </p>
                      </div>
                    )}

                    {/* Event Date */}
                    {analysis.event_date && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Event Date</p>
                        <p className="text-lg font-bold text-green-600">
                          {new Date(analysis.event_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {/* Provider */}
                    {analysis.provider_name && (
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Provider</p>
                        <p className="text-lg font-bold text-purple-600">{analysis.provider_name}</p>
                      </div>
                    )}

                    {/* Description */}
                    {analysis.description && (
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Description</p>
                        <p className="text-sm text-orange-900">{analysis.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Medications */}
                  {analysis.medications && analysis.medications.length > 0 && (
                    <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Medications Found</p>
                      <div className="space-y-3">
                        {analysis.medications.map((med, idx) => (
                          <div key={idx} className="bg-white p-3 rounded border border-gray-200">
                            <p className="font-semibold text-gray-900">{med.medicine_name}</p>
                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mt-1">
                              <p>Dosage: <span className="font-medium">{med.dosage}</span></p>
                              <p>Frequency: <span className="font-medium">{med.frequency}</span></p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Raw Text */}
                  {analysis.raw_text && (
                    <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Extracted Text</p>
                      <div className="bg-white p-3 rounded border border-gray-200 text-sm text-gray-700 max-h-48 overflow-y-auto">
                        {analysis.raw_text}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
