/**
 * Database Migration Script
 * Creates the maintenance_tasks table and indexes
 */

const db = require('../config/db');

// SQL to create maintenance_tasks table
const createMaintenanceTasksSQL = `
CREATE TABLE IF NOT EXISTS maintenance_tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    task_name VARCHAR(255) NOT NULL,
    description TEXT,
    priority ENUM('high', 'medium', 'low') DEFAULT 'medium',
    status ENUM('pending', 'completed', 'overdue') DEFAULT 'pending',
    due_date DATE NOT NULL,
    mileage_due INT,
    estimated_cost DECIMAL(10, 2),
    reminder_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    
    INDEX idx_user_id (user_id),
    INDEX idx_vehicle_id (vehicle_id),
    INDEX idx_user_vehicle (user_id, vehicle_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    INDEX idx_priority (priority),
    INDEX idx_created_at (created_at),
    INDEX idx_completed_at (completed_at)
)`;

// Run migration
db.query(createMaintenanceTasksSQL, (err, results) => {
    if (err) {
        console.error('❌ Migration failed:', err);
        process.exit(1);
    }
    
    console.log('✅ Migration successful: maintenance_tasks table created');
    console.log('   - Table: maintenance_tasks');
    console.log('   - Columns: id, user_id, vehicle_id, task_name, description, priority, status, due_date, mileage_due, estimated_cost, reminder_sent, created_at, completed_at, updated_at');
    console.log('   - Indexes: user_id, vehicle_id, user_vehicle, status, due_date, priority, created_at, completed_at');
    
    process.exit(0);
});
