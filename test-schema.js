const { getDb } = require('./lib/db.js');

const db = getDb();

// Check patients table schema
const schema = db.prepare(`PRAGMA table_info(patients)`).all();
console.log('Patients table schema:');
schema.forEach(col => {
  console.log(`  ${col.name} (${col.type})`);
});
