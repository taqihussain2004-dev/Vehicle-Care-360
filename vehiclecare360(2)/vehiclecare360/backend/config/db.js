const mysql = require("mysql2");

console.log("Loading database connection...");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "12345",
    database: "vehiclecare360"
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
    } else {
        console.log("MySQL Connected Successfully");
    }
});

module.exports = db;
