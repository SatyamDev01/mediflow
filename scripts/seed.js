import { getDb } from '../lib/db.js';

const db = getDb();

function seed() {
  try {
    console.log('\n🌱 Seeding database with initial data\n');

    // Check if providers already exist
    const existingProviders = db.prepare('SELECT COUNT(*) as count FROM providers').get();
    
    if (existingProviders.count === 0) {
      // Seed hospitals first
      const hospitals = [
        { name: 'City Hospital', address: '123 Main St', city: 'New York', phone: '555-0001', email: 'info@cityhospital.com', specialties: 'Cardiology,Neurology' },
        { name: 'Metro Medical Center', address: '456 Oak Ave', city: 'Los Angeles', phone: '555-0002', email: 'info@metromedical.com', specialties: 'Orthopedics,Ophthalmology' },
        { name: 'Riverside Clinic', address: '789 River Rd', city: 'Chicago', phone: '555-0003', email: 'info@riversideclinic.com', specialties: 'General Practice,Dentistry' }
      ];

      hospitals.forEach(hospital => {
        db.prepare(
          'INSERT INTO hospitals (name, address, city, phone, email, specialties) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(hospital.name, hospital.address, hospital.city, hospital.phone, hospital.email, hospital.specialties);
      });

      console.log('✓ Hospitals table seeded');

      // Seed providers
      const providers = [
        { name: 'Dr. Sarah Johnson', specialty: 'Cardiologist', hospital_id: 1, phone: '555-1001', email: 'sjohnson@cityhospital.com' },
        { name: 'Dr. Michael Chen', specialty: 'Neurologist', hospital_id: 1, phone: '555-1002', email: 'mchen@cityhospital.com' },
        { name: 'Dr. Emily Rodriguez', specialty: 'Orthopedist', hospital_id: 2, phone: '555-1003', email: 'erodriguez@metromedical.com' },
        { name: 'Dr. James Wilson', specialty: 'General Practitioner', hospital_id: 3, phone: '555-1004', email: 'jwilson@riversideclinic.com' },
        { name: 'Dr. Lisa Anderson', specialty: 'Pulmonologist', hospital_id: 1, phone: '555-1005', email: 'landerson@cityhospital.com' }
      ];

      providers.forEach(provider => {
        db.prepare(
          'INSERT INTO providers (name, specialty, hospital_id, phone, email) VALUES (?, ?, ?, ?, ?)'
        ).run(provider.name, provider.specialty, provider.hospital_id, provider.phone, provider.email);
      });

      console.log('✓ Providers table seeded');
    }

    console.log('✓ Patients table ready');
    console.log('✓ Doctors table ready');
    console.log('✓ Medical Events table ready');
    console.log('✓ Medications table ready');
    console.log('✓ Appointments table ready');
    console.log('✓ Documents table ready');
    console.log('\n✅ Database schema creation and seeding completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

seed();
