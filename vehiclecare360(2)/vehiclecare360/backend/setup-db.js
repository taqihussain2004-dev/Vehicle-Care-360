/**
 * Database Setup Script
 * Run this script to initialize the MySQL database for VehicleCare360
 * Usage: node setup-db.js
 */

const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// Connect to MySQL without specifying a database (to create one)
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '12345'
});

connection.connect((err) => {
    if (err) {
        console.error('❌ Failed to connect to MySQL:', err.message);
        console.log('\n⚠️  Make sure MySQL is running and credentials are correct:');
        console.log('   Host: localhost');
        console.log('   User: root');
        console.log('   Password: 12345');
        process.exit(1);
    }
    console.log('✅ Connected to MySQL');
    
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, 'migrations', 'init.sql');
    const sql = fs.readFileSync(sqlFilePath, 'utf8');
    
    // Split SQL statements and execute them
    const statements = sql.split(';').filter(statement => statement.trim());
    let currentStatement = 0;
    
    const executeNext = () => {
        if (currentStatement >= statements.length) {
            console.log('✅ Database setup completed successfully!');
            connection.end(() => {
                console.log('✅ Connection closed');
                process.exit(0);
            });
            return;
        }
        
        const statement = statements[currentStatement].trim() + ';';
        if (statement.trim() === ';') {
            currentStatement++;
            executeNext();
            return;
        }
        
        console.log(`📝 Executing statement ${currentStatement + 1}/${statements.length}...`);
        
        connection.query(statement, (err) => {
            if (err) {
                console.error(`❌ Error executing statement ${currentStatement + 1}:`, err.message);
                connection.end();
                process.exit(1);
            }
            currentStatement++;
            executeNext();
        });
    };
    
    executeNext();
});
