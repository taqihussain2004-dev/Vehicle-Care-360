/**
 * VehicleCare360 Backend Server - MINIMAL DEBUG VERSION
 * Testing which route is handling the root request
 */

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const db = require("./config/db.js");

const userRoutes = require("./routes/users");
const vehicleRoutes = require("./routes/vehicles");
const serviceRoutes = require("./routes/services");
const maintenanceRoutes = require("./routes/maintenance");

// Setup file logging
const logFile = path.join(__dirname, 'server.log');
function fileLog(msg) {
    fs.appendFileSync(logFile, msg + '\n');
    console.log(msg);
}

// Clear previous logs
fs.writeFileSync(logFile, '=== SERVER START ===\n');

const app = express();

// ============================================
// DEBUG: Show paths
// ============================================
fileLog("=".repeat(60));
fileLog("🔍 DEBUG: Server starting");
fileLog(__dirname);
const frontendDistPath = path.join(__dirname, '../../../Vehicle Maintenance App (3)/dist');
fileLog(frontendDistPath);
fileLog(fs.existsSync(frontendDistPath) ? '✅ dist exists' : '❌ dist NOT found');
fileLog("=".repeat(60));

// ============================================
// Middleware
// ============================================
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// ============================================
// Console output to file logging
// ============================================
const originalLog = console.log;
const originalError = console.error;

console.log = function(...args) {
    const msg = args.join(' ');
    fs.appendFileSync(logFile, msg + '\n');
    originalLog.apply(console, args);
};

console.error = function(...args) {
    const msg = 'ERROR: ' + args.join(' ');
    fs.appendFileSync(logFile, msg + '\n');
    originalError.apply(console, args);
};

// ============================================
// Request logging
// ============================================
app.use((req, res, next) => {
    const msg = `📨 ${req.method} ${req.path}`;
    fileLog(msg);
    next();
});

// ============================================
// API Routes
// ============================================
// Test endpoint - no auth required
app.get("/api/test", (req, res) => {
    fileLog("🔧 TEST ENDPOINT HIT!");
    res.json({ success: true, message: "API is working!" });
});

app.use("/api/users", userRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/maintenance", maintenanceRoutes);

app.get("/api/test-db", (req, res) => {
    db.query("SELECT 1 + 1 AS result", (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Database connection failed", details: err.message });
        }
        res.json({ success: true, message: "MySQL database is connected", result: results[0].result });
    });
});

// ============================================
// Frontend Files
// ============================================
fileLog("📦 Setting up static file serving from:");
fileLog(`   ${frontendDistPath}\n`);
app.use(express.static(frontendDistPath));

// Explicit root route handler
app.get('/', (req, res) => {
    fileLog(`\n🏠 ROOT ROUTE (/) HIT`);
    const indexPath = path.join(frontendDistPath, 'index.html');
    fileLog(`📄 Sending index.html from: ${indexPath}`);
    fileLog(`   Exists: ${fs.existsSync(indexPath) ? '✅' : '❌'}\n`);
    
    res.sendFile(indexPath, (err) => {
        if (err) {
            fileLog("❌ Error:" + err.message);
            res.status(500).send("Error loading application");
        }
    });
});

// ============================================
// Catch-All
// ============================================
app.use((req, res) => {
    fileLog(`\n🎯 CATCH-ALL MIDDLEWARE HIT for ${req.path}`);
    const indexPath = path.join(frontendDistPath, 'index.html');
    fileLog(`📄 Sending index.html: ${indexPath}`);
    fileLog(`   Exists: ${fs.existsSync(indexPath) ? '✅' : '❌'}\n`);
    
    res.set('X-Served-By', 'catch-all');
    res.sendFile(indexPath, (err) => {
        if (err) {
            fileLog("❌ Error:" + err.message);
            res.status(500).send("Error loading application");
        }
    });
});

// ============================================
// Server
// ============================================
app.listen(3000, () => {
    fileLog("✅ Server running on http://localhost:3000\n");
});