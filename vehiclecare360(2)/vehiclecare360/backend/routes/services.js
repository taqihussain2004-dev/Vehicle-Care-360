const express = require("express");
const router = express.Router();
const serviceController = require("../controllers/serviceController");

// Add service
router.post("/services", serviceController.addService);
router.get("/services/:vehicle_id", serviceController.getServicesByVehicleId);
module.exports = router;