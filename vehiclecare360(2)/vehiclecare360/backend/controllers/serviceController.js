const db = require("../config/db");

// Add service record
exports.addService = (req, res) => {

    const { vehicle_id, service_type, service_date, cost, notes } = req.body;

    if (!vehicle_id || !service_type || !service_date || !cost) {
        return res.status(400).json({ message: "Required fields missing" });
    }

    const sql = `
        INSERT INTO services (vehicle_id, service_type, service_date, cost, notes)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [vehicle_id, service_type, service_date, cost, notes], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        res.status(201).json({
            message: "Service added successfully",
            serviceId: result.insertId
        });

    });

};

exports.getServicesByVehicleId = (req, res) => {

    const vehicleId = req.params.vehicle_id;

    const sql = "SELECT * FROM services WHERE vehicle_id = ? ORDER BY service_date DESC";

    db.query(sql, [vehicleId], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json(results);

    });

};