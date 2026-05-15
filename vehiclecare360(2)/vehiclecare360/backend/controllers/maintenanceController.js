/**
 * Maintenance Tasks Controller
 * Handles all CRUD operations for maintenance tasks
 * Includes status calculation logic (pending, overdue, upcoming)
 */

const db = require("../config/db");

/**
 * Utility function to calculate task status
 * @param {string} dueDate - ISO date string (YYYY-MM-DD)
 * @param {string} status - Current status
 * @returns {string} - Updated status (pending, overdue, upcoming)
 */
const calculateTaskStatus = (dueDate, status) => {
    if (status === 'completed') return 'completed';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const daysUntilDue = Math.floor((due - today) / (1000 * 60 * 60 * 24));
    
    // If due date has passed, mark as overdue
    if (daysUntilDue < 0) {
        return 'overdue';
    }
    
    // If within 3 days, mark as upcoming
    if (daysUntilDue <= 3 && daysUntilDue >= 0) {
        return 'upcoming';
    }
    
    // Otherwise pending
    return 'pending';
};

/**
 * Get all maintenance tasks for a specific user and vehicle
 * Optionally filter by status
 * GET /maintenance?vehicle_id=X&status=pending
 */
exports.getMaintenanceTasks = (req, res) => {
    const userId = req.user?.id; // From auth middleware
    const { vehicle_id, status } = req.query;

    console.log('📋 GET TASKS - Request received:');
    console.log(`   User ID: ${userId}`);
    console.log(`   Vehicle ID: ${vehicle_id || 'all'}`);
    console.log(`   Status Filter: ${status || 'all'}`);

    if (!userId) {
        console.error('❌ GET TASKS - No user ID in auth middleware');
        return res.status(401).json({ message: "Unauthorized" });
    }

    let sql = "SELECT * FROM maintenance_tasks WHERE user_id = ?";
    let params = [userId];

    if (vehicle_id) {
        sql += " AND vehicle_id = ?";
        params.push(vehicle_id);
    }

    if (status && status !== 'all') {
        sql += " AND status = ?";
        params.push(status);
    }

    sql += " ORDER BY due_date ASC";

    console.log('   Executing SELECT query...');

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("❌ GET TASKS - Database error:", err.message);
            return res.status(500).json({ message: "Database error" });
        }

        // Update status for each task based on current date
        const updatedTasks = results.map(task => ({
            ...task,
            status: calculateTaskStatus(task.due_date, task.status)
        }));

        console.log(`✅ GET TASKS - Retrieved ${updatedTasks.length} tasks for user ${userId}`);
        updatedTasks.forEach((task, i) => {
            console.log(`   Task ${i+1}: ID=${task.id}, Name="${task.task_name}", Status=${task.status}, DueDate=${task.due_date}`);
        });

        res.json(updatedTasks);
    });
};

/**
 * Get a single maintenance task by ID
 * GET /maintenance/:id
 */
exports.getMaintenanceTaskById = (req, res) => {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const sql = "SELECT * FROM maintenance_tasks WHERE id = ? AND user_id = ?";

    db.query(sql, [taskId, userId], (err, results) => {
        if (err) {
            console.error("Error fetching task:", err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Task not found" });
        }

        const task = results[0];
        task.status = calculateTaskStatus(task.due_date, task.status);
        res.json(task);
    });
};

/**
 * Create a new maintenance task
 * POST /maintenance
 */
exports.createMaintenanceTask = (req, res) => {
    const userId = req.user?.id;
    const {
        vehicle_id,
        task_name,
        description,
        priority = 'medium',
        due_date,
        mileage_due,
        estimated_cost
    } = req.body;

    console.log('\n🔧 CREATE TASK - Request received:');
    console.log(`   User ID: ${userId}`);
    console.log(`   Vehicle ID: ${vehicle_id}`);
    console.log(`   Task Name: ${task_name}`);
    console.log(`   Due Date: ${due_date}`);
    console.log(`   Priority: ${priority}`);
    console.log(`   Mileage: ${mileage_due}`);
    console.log(`   Cost: ${estimated_cost}`);
    console.log(`   Full request body:`, JSON.stringify(req.body, null, 2));

    if (!userId) {
        console.error('❌ CREATE TASK - No user ID in auth middleware');
        return res.status(401).json({ message: "Unauthorized" });
    }

    // Validation
    if (!vehicle_id || !task_name || !due_date) {
        console.error('❌ CREATE TASK - Missing required fields', {
            vehicle_id,
            task_name,
            due_date
        });
        return res.status(400).json({
            message: "Missing required fields: vehicle_id, task_name, due_date"
        });
    }

    if (!['high', 'medium', 'low'].includes(priority)) {
        console.error(`❌ CREATE TASK - Invalid priority: ${priority}`);
        return res.status(400).json({ message: "Invalid priority value" });
    }

    // Force a valid DB enum value for status; upcoming is computed on read.
    const validStatuses = ['pending', 'completed', 'overdue'];
    const requestedStatus = typeof req.body.status === 'string' ? req.body.status.toLowerCase() : 'pending';
    const initialStatus = validStatuses.includes(requestedStatus) ? requestedStatus : 'pending';
    console.log(`   Status being inserted: ${initialStatus}`);

    // Validate status is a valid ENUM value
    if (!validStatuses.includes(initialStatus)) {
        console.error(`❌ CREATE TASK - Invalid status value: ${initialStatus}. Must be one of: ${validStatuses.join(', ')}`);
        return res.status(400).json({ 
            message: "Invalid status value",
            validValues: validStatuses 
        });
    }

    // Format due_date to YYYY-MM-DD if it's an ISO string
    let formattedDueDate = due_date;
    if (typeof due_date === 'string' && due_date.includes('T')) {
        // Extract just the date part from ISO format
        formattedDueDate = due_date.split('T')[0];
    }

    const sql = `
        INSERT INTO maintenance_tasks 
        (user_id, vehicle_id, task_name, description, priority, status, due_date, mileage_due, estimated_cost)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        userId,
        vehicle_id,
        task_name,
        description || null,
        priority,
        initialStatus,
        formattedDueDate,
        mileage_due || null,
        estimated_cost || null
    ];

    console.log('   === INSERT PARAMETERS ===');
    console.log(`   [0] user_id: ${params[0]} (type: ${typeof params[0]})`);
    console.log(`   [1] vehicle_id: ${params[1]} (type: ${typeof params[1]})`);
    console.log(`   [2] task_name: "${params[2]}" (type: ${typeof params[2]})`);
    console.log(`   [3] description: ${params[3]} (type: ${typeof params[3]})`);
    console.log(`   [4] priority: "${params[4]}" (type: ${typeof params[4]}) - Valid: ['high','medium','low']`);
    console.log(`   [5] status: "${params[5]}" (type: ${typeof params[5]}) - Valid: ['pending','completed','overdue']`);
    console.log(`   [6] due_date: "${params[6]}" (type: ${typeof params[6]})`);
    console.log(`   [7] mileage_due: ${params[7]} (type: ${typeof params[7]})`);
    console.log(`   [8] estimated_cost: ${params[8]} (type: ${typeof params[8]})`);
    console.log('   ========================');

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error("❌ CREATE TASK - Database error occurred!");
            console.error("   Error Message:", err.message);
            console.error("   Error Code:", err.code);
            console.error("   Error Number:", err.errno);
            console.error("   SQL State:", err.sqlState);
            console.error("   Full Error Object:", JSON.stringify(err, null, 2));
            
            return res.status(500).json({ 
                message: "Database error", 
                error: err.message,
                details: {
                    code: err.code,
                    errno: err.errno,
                    sqlState: err.sqlState
                }
            });
        }

        console.log(`✅ CREATE TASK - Task created successfully!`);
        console.log(`   Task ID: ${result.insertId}`);
        console.log(`   Rows affected: ${result.affectedRows}`);

        res.status(201).json({
            message: "Maintenance task created successfully",
            taskId: result.insertId,
            task: {
                id: result.insertId,
                user_id: userId,
                vehicle_id: vehicle_id,
                task_name: task_name,
                description: description || null,
                priority: priority,
                status: initialStatus,
                due_date: due_date,
                mileage_due: mileage_due || null,
                estimated_cost: estimated_cost || null,
                created_at: new Date()
            }
        });
    });
};

/**
 * Update a maintenance task
 * PUT /maintenance/:id
 */
exports.updateMaintenanceTask = (req, res) => {
    const userId = req.user?.id;
    const taskId = req.params.id;
    const {
        task_name,
        description,
        priority,
        status,
        due_date,
        mileage_due,
        estimated_cost
    } = req.body;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    // First, verify the task belongs to this user
    const verifySQL = "SELECT id FROM maintenance_tasks WHERE id = ? AND user_id = ?";

    db.query(verifySQL, [taskId, userId], (err, results) => {
        if (err) {
            console.error("Error verifying task:", err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }

        // Build dynamic update query
        let updateSQL = "UPDATE maintenance_tasks SET ";
        let updateParams = [];
        let updateFields = [];

        if (task_name !== undefined) {
            updateFields.push("task_name = ?");
            updateParams.push(task_name);
        }

        if (description !== undefined) {
            updateFields.push("description = ?");
            updateParams.push(description);
        }

        if (priority !== undefined) {
            if (!['high', 'medium', 'low'].includes(priority)) {
                return res.status(400).json({ message: "Invalid priority value" });
            }
            updateFields.push("priority = ?");
            updateParams.push(priority);
        }

        if (due_date !== undefined) {
            // Format date to YYYY-MM-DD if it's an ISO string
            let formattedDate = due_date;
            if (typeof due_date === 'string' && due_date.includes('T')) {
                // Extract just the date part from ISO format
                formattedDate = due_date.split('T')[0];
            }
            updateFields.push("due_date = ?");
            updateParams.push(formattedDate);
        }

        if (mileage_due !== undefined) {
            updateFields.push("mileage_due = ?");
            updateParams.push(mileage_due);
        }

        if (estimated_cost !== undefined) {
            updateFields.push("estimated_cost = ?");
            updateParams.push(estimated_cost);
        }

        // Handle status update
        if (status !== undefined && ['pending', 'completed', 'overdue'].includes(status)) {
            updateFields.push("status = ?");
            updateParams.push(status);

            if (status === 'completed') {
                updateFields.push("completed_at = NOW()");
            }
        }

        if (updateFields.length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }

        updateSQL += updateFields.join(", ") + " WHERE id = ? AND user_id = ?";
        updateParams.push(taskId, userId);

        db.query(updateSQL, updateParams, (err, result) => {
            if (err) {
                console.error("Error updating task:", err);
                return res.status(500).json({ message: "Database error" });
            }

            res.json({
                message: "Task updated successfully",
                taskId: taskId
            });
        });
    });
};

/**
 * Mark a task as completed
 * PATCH /maintenance/:id/complete
 */
exports.completeMaintenanceTask = (req, res) => {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const sql = `
        UPDATE maintenance_tasks 
        SET status = 'completed', completed_at = NOW()
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [taskId, userId], (err, result) => {
        if (err) {
            console.error("Error completing task:", err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }

        res.json({
            message: "Task marked as completed",
            taskId: taskId
        });
    });
};

/**
 * Delete a maintenance task
 * DELETE /maintenance/:id
 */
exports.deleteMaintenanceTask = (req, res) => {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const sql = "DELETE FROM maintenance_tasks WHERE id = ? AND user_id = ?";

    db.query(sql, [taskId, userId], (err, result) => {
        if (err) {
            console.error("Error deleting task:", err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }

        res.json({
            message: "Task deleted successfully",
            taskId: taskId
        });
    });
};

/**
 * Get service history (completed tasks)
 * GET /maintenance/history/completed
 */
exports.getServiceHistory = (req, res) => {
    const userId = req.user?.id;
    const { vehicle_id, include_all } = req.query;
    const includeAll = String(include_all).toLowerCase() === 'true';

    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    let sql = `
        SELECT * FROM maintenance_tasks 
        WHERE user_id = ?
    `;
    let params = [userId];

    if (!includeAll) {
        sql += " AND status = 'completed'";
    }

    if (vehicle_id) {
        sql += " AND vehicle_id = ?";
        params.push(vehicle_id);
    }

    if (includeAll) {
        sql += " ORDER BY COALESCE(completed_at, due_date, created_at) DESC";
    } else {
        sql += " ORDER BY completed_at DESC";
    }

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("Error fetching service history:", err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json(results);
    });
};
