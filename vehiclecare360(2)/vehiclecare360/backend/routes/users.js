const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Create
router.post("/add-user", userController.addUser);
router.post("/register-with-vehicle", userController.registerWithVehicle);

// Read
router.get("/users", userController.getUsers);
router.get("/users/:id", userController.getUserById);

// Update ✅ (ADD THIS)
router.put("/users/:id", userController.updateUser);

// Delete ✅ (ADD THIS)
router.delete("/users/:id", userController.deleteUser);

router.post("/login", userController.loginUser);

module.exports = router;