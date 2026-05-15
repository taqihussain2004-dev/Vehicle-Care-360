/**
 * Maintenance Tasks Routes
 * RESTful endpoints for managing maintenance tasks
 */

const express = require("express");
const router = express.Router();
const maintenanceController = require("../controllers/maintenanceController");
const authMiddleware = require("../middleware/authMiddleware");

// Apply auth middleware to all maintenance routes
router.use(authMiddleware);

/**
 * GET /maintenance
 * Get all maintenance tasks for logged-in user
 * Query params: vehicle_id, status
 */
router.get("/", maintenanceController.getMaintenanceTasks);

/**
 * GET /maintenance/history/completed
 * Get service history (completed tasks)
 * Query params: vehicle_id
 */
router.get("/history/completed", maintenanceController.getServiceHistory);

/**
 * GET /maintenance/:id
 * Get a specific maintenance task
 */
router.get("/:id", maintenanceController.getMaintenanceTaskById);

/**
 * POST /maintenance
 * Create a new maintenance task
 * Body: vehicle_id, task_name, description, priority, due_date, mileage_due, estimated_cost
 */
router.post("/", maintenanceController.createMaintenanceTask);

/**
 * PUT /maintenance/:id
 * Update an existing maintenance task
 * Body: task_name, description, priority, status, due_date, mileage_due, estimated_cost
 */
router.put("/:id", maintenanceController.updateMaintenanceTask);

/**
 * PATCH /maintenance/:id/complete
 * Mark a task as completed
 */
router.patch("/:id/complete", maintenanceController.completeMaintenanceTask);

/**
 * DELETE /maintenance/:id
 * Delete a maintenance task
 */
router.delete("/:id", maintenanceController.deleteMaintenanceTask);

module.exports = router;
