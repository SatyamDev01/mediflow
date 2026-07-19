const path = require('path');
const fs = require('fs');

// Test: Can we import and use db.js?
const { getDb } = require('./lib/db.js');

console.log('Testing database initialization...');

try {
  const db = getDb();
  console.log('✅ Database initialized successfully');
  
  // Test: Can we query the tables?
  const tables = db.prepare(`
    SELECT name FROM sqlite_master WHERE type='table'
  `).all();
  
  console.log('✅ Found tables:', tables.map(t => t.name).join(', '));
  
  // Test: Can we insert a patient?
  const insertStmt = db.prepare(`
    INSERT INTO patients (name, age, gender, symptoms, medications, allergies, medical_history, follow_up_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const info = insertStmt.run('Test Patient', 45, 'M', 'none', 'none', 'none', 'none', null);
  console.log('✅ Patient inserted with ID:', info.lastInsertRowid);
  
  // Test: Can we query the patient back?
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(info.lastInsertRowid);
  console.log('✅ Patient retrieved:', patient.name, 'Age:', patient.age);
  
  console.log('\n✅ All database tests passed!');
  process.exit(0);
} catch (error) {
  console.error('❌ Database test failed:', error.message);
  console.error(error);
  process.exit(1);
}
