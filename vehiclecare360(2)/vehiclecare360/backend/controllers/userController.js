const bcrypt = require("bcrypt");
const db = require("../config/db.js");
const jwt = require("jsonwebtoken");

exports.addUser = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    try {
        // 🔐 Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

        db.query(sql, [name, email, hashedPassword], (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: "Database error" });
            }

            res.status(201).json({
                message: "User registered successfully",
                userId: result.insertId
            });
        });

    } catch (error) {
        res.status(500).json({ message: "Error hashing password" });
    }
};

// Get all users
exports.getUsers = (req, res) => {

    const sql = "SELECT * FROM users";

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json(results);

    });

};

// Get single user
exports.getUserById = (req, res) => {

    const id = req.params.id;

    const sql = "SELECT * FROM users WHERE id = ?";

    db.query(sql, [id], (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(results[0]);

    });

};

// Update user
exports.updateUser = (req, res) => {

    const id = req.params.id;
    const { name, email, password } = req.body;

    const sql = "UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?";

    db.query(sql, [name, email, password, id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User updated successfully" });

    });

};

// Delete user
exports.deleteUser = (req, res) => {

    const id = req.params.id;

    const sql = "DELETE FROM users WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User deleted successfully" });

    });

};

exports.loginUser = (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password required!" });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, results) => {

        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const user = results[0];

        // 🔐 Compare password with hashed password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // 🎟 Create token (we'll improve this later)
        const token = jwt.sign(
            { id: user.id, email: user.email },
            "secret123",
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    });
};

exports.registerWithVehicle = async (req, res) => {
    const {
        name,
        email,
        password,
        vehicleName,
        vehicleModel,
        vehicleYear,
        vehicleMileage
    } = req.body;

    if (!name || !email || !password || !vehicleName || !vehicleModel || !vehicleYear || !vehicleMileage) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const userSql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

        db.query(userSql, [name, email, hashedPassword], (userErr, userResult) => {
            if (userErr) {
                console.error(userErr);
                return res.status(500).json({ message: "Database error" });
            }

            const userId = userResult.insertId;
            const vehicleSql = `
                INSERT INTO vehicles (user_id, name, model, year, mileage)
                VALUES (?, ?, ?, ?, ?)
            `;

            db.query(
                vehicleSql,
                [userId, vehicleName, vehicleModel, vehicleYear, vehicleMileage],
                (vehicleErr, vehicleResult) => {
                    if (vehicleErr) {
                        console.error(vehicleErr);
                        return res.status(500).json({ message: "Database error" });
                    }

                    res.status(201).json({
                        message: "User registered with vehicle",
                        userId,
                        vehicleId: vehicleResult.insertId
                    });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ message: "Error hashing password" });
    }
};