const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '12345',
  database: 'vehiclecare360'
});

console.log('\n=== Checking maintenance_tasks Table Structure ===\n');

db.query('DESCRIBE maintenance_tasks', (err, results) => {
  if (err) {
    console.error('❌ ERROR querying table:', err.message);
    console.error('Full error:', err);
    process.exit(1);
  }

  console.log('Field Name'.padEnd(20) + ' | Type'.padEnd(30) + ' | Null | Key | Default');
  console.log('-'.repeat(110));
  
  results.forEach(row => {
    const field = row.Field.padEnd(20);
    const type = (row.Type || 'N/A').padEnd(30);
    const nullable = (row.Null || 'N/A').padEnd(4);
    const key = (row.Key || '').padEnd(3);
    const defaultVal = row.Default || 'NULL';
    console.log(`${field} | ${type} | ${nullable} | ${key} | ${defaultVal}`);
  });

  console.log('\n=== Sample Data from maintenance_tasks ===\n');
  
  db.query('SELECT * FROM maintenance_tasks ORDER BY id DESC LIMIT 3', (err, tasks) => {
    if (err) {
      console.error('Error fetching sample data:', err.message);
    } else {
      if (tasks.length === 0) {
        console.log('No tasks found in database');
      } else {
        console.log(`Found ${tasks.length} recent tasks:`);
        tasks.forEach((task, i) => {
          console.log(`\nTask ${i + 1}:`);
          console.log(JSON.stringify(task, null, 2));
        });
      }
    }
    
    db.end();
    process.exit(0);
  });
});

setTimeout(() => {
  console.error('Connection timeout');
  process.exit(1);
}, 10000);
