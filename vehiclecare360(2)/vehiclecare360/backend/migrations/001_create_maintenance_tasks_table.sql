-- Create maintenance_tasks table for VehicleCare360
-- This table stores all maintenance tasks linked to users and vehicles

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
    
    -- Foreign keys linking to users and vehicles
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    
    -- Indexes for efficient queries
    INDEX idx_user_id (user_id),
    INDEX idx_vehicle_id (vehicle_id),
    INDEX idx_user_vehicle (user_id, vehicle_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date)
);

-- Add indexes for search and filtering performance
CREATE INDEX idx_priority ON maintenance_tasks(priority);
CREATE INDEX idx_created_at ON maintenance_tasks(created_at);
CREATE INDEX idx_completed_at ON maintenance_tasks(completed_at);
