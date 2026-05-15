const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '12345',
  database: 'vehiclecare360'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Connection error:', err.message);
    process.exit(1);
  }

  console.log('📋 === Checking maintenance_tasks Schema ===\n');

  db.query('DESCRIBE maintenance_tasks', (err, results) => {
    if (err) {
      console.error('❌ Error:', err.message);
      process.exit(1);
    }

    console.log('Table Structure:');
    results.forEach(row => {
      console.log(`  ${row.Field}: ${row.Type}`);
      if (row.Type.includes('ENUM')) {
        console.log(`    └─ Allowed values: ${row.Type}`);
      }
    });

    // Get the exact status column definition
    console.log('\n📌 Status column details:');
    const statusCol = results.find(r => r.Field === 'status');
    if (statusCol) {
      console.log(`  Type: ${statusCol.Type}`);
      console.log(`  Null: ${statusCol.Null}`);
      console.log(`  Default: ${statusCol.Default || 'NONE'}`);
    }

    console.log('\n📊 Sample data in table:');
    db.query('SELECT id, task_name, status, priority FROM maintenance_tasks LIMIT 3', (err, rows) => {
      if (err) {
        console.error('❌ Error querying data:', err.message);
        db.end();
        process.exit(1);
      }

      if (rows.length === 0) {
        console.log('  (No data)');
      } else {
        rows.forEach(row => {
          console.log(`  ID ${row.id}: task="${row.task_name}" | status="${row.status}" | priority="${row.priority}"`);
        });
      }

      db.end();
    });
  });
});
