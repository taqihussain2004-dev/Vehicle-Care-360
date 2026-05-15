const db = require("../config/db");

// Add vehicle
exports.addVehicle = (req, res) => {

    const { user_id, make, model, year, mileage, registrationNumber } = req.body;

    if (!user_id || !make || !model || !year || mileage === undefined || mileage === null || !registrationNumber) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const sql = `
        INSERT INTO vehicles (user_id, name, model, year, mileage, plate_number)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [user_id, make, model, year, mileage, registrationNumber],
        (err, result) => {

            if (err) {
                console.error(err);
                return res.status(500).json({ message: "Database error" });
            }

            res.status(201).json({
                message: "Vehicle added successfully",
                vehicleId: result.insertId
            });
        }
    );

};

exports.getLatestVehicleByUserId = (req, res) => {

    const userId = req.params.userId;

    const sql = "SELECT * FROM vehicles WHERE user_id = ? ORDER BY id DESC LIMIT 1";

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.json(results[0]);

    });
};

exports.getVehicles = (req, res) => {

    const sql = "SELECT * FROM vehicles";

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json(results);

    });

};

exports.getVehicleById = (req, res) => {

    const id = req.params.id;

    const sql = "SELECT * FROM vehicles WHERE id = ?";

    db.query(sql, [id], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.json(results[0]);

    });

};

exports.updateVehicle = (req, res) => {

    const id = req.params.id;
    const { make, name, model, year, mileage, registrationNumber, plate_number } = req.body;
    const vehicleName = make || name;
    const registration = registrationNumber || plate_number;

    if (!vehicleName || !model || !year || mileage === undefined || mileage === null || !registration) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const sql = `
        UPDATE vehicles 
        SET name = ?, model = ?, year = ?, mileage = ?, plate_number = ?
        WHERE id = ?
    `;

    db.query(sql, [vehicleName, model, year, mileage, registration, id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.json({ message: "Vehicle updated successfully" });

    });

};

exports.deleteVehicle = (req, res) => {

    const id = req.params.id;

    const sql = "DELETE FROM vehicles WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.json({ message: "Vehicle deleted successfully" });

    });

};

exports.getVehiclesByUserId = (req, res) => {

    const userId = req.params.userId;
    console.log(`📦 Vehicles list requested for user: ${userId}`);
    const sql = "SELECT * FROM vehicles WHERE user_id = ? ORDER BY id DESC";

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        console.log(`✅ Vehicles found: ${results.length}`);
        res.json(Array.isArray(results) ? results : []);

    });
};