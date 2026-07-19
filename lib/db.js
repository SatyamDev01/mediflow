import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'care.db');

let db = null;

function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeSchema();
  }
  return db;
}

function initializeSchema() {
  // Check if tables exist
  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='patients'")
    .all();

  if (tableExists.length === 0) {
    // Run schema migration
    db.exec(`
      CREATE TABLE patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        phone TEXT,
        email TEXT,
        blood_group TEXT,
        chronic_conditions TEXT,
        follow_up_date DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        address TEXT,
        city TEXT,
        phone TEXT,
        email TEXT,
        specialties TEXT,
        registered_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE providers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        specialty TEXT,
        hospital_id INTEGER,
        phone TEXT,
        email TEXT,
        registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
      );

      CREATE TABLE doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        specialty TEXT,
        hospital_id INTEGER,
        experience_years INTEGER,
        qualifications TEXT,
        area_of_expertise TEXT,
        phone TEXT,
        email TEXT,
        registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
      );

      CREATE TABLE medical_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        provider_id INTEGER,
        event_type TEXT NOT NULL,
        event_date DATE,
        provider_name TEXT,
        hospital TEXT,
        description TEXT,
        details_json TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (provider_id) REFERENCES providers(id)
      );

      CREATE TABLE medications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        event_id INTEGER,
        medication_name TEXT,
        medicine_name TEXT NOT NULL,
        dosage TEXT,
        frequency TEXT,
        prescribed_by TEXT,
        prescriber_id INTEGER,
        hospital TEXT,
        start_date DATE,
        end_date DATE,
        active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (event_id) REFERENCES medical_events(id),
        FOREIGN KEY (prescriber_id) REFERENCES providers(id)
      );

      CREATE TABLE appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        doctor_id INTEGER,
        provider_id INTEGER,
        hospital_id INTEGER,
        provider_name TEXT,
        appointment_date DATE,
        scheduled_date DATE,
        department TEXT,
        status TEXT DEFAULT 'pending',
        reason TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (doctor_id) REFERENCES doctors(id),
        FOREIGN KEY (provider_id) REFERENCES providers(id),
        FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
      );

      CREATE TABLE documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        type TEXT,
        source_hospital TEXT,
        extracted_text TEXT,
        file_path TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
      );
    `);
  }
}

export {
  getDb,
};
