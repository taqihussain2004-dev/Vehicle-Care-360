const express = require("express");
const router = express.Router();
const vehicleController = require("../controllers/vehicleController");

// Create
router.post("/", vehicleController.addVehicle);
router.get("/", vehicleController.getVehicles);
router.get("/user/:userId", vehicleController.getVehiclesByUserId);
router.get("/user/:userId/latest", vehicleController.getLatestVehicleByUserId);
router.get("/:id", vehicleController.getVehicleById);
router.put("/:id", vehicleController.updateVehicle);
router.delete("/:id", vehicleController.deleteVehicle);
module.exports = router;