/**
 * Auth Middleware
 * Extracts user ID from JWT token or request body
 * This middleware attaches user info to req.user
 */

const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        console.log(`🔐 AUTH MIDDLEWARE: ${req.method} ${req.path}`);
        console.log(`   Authorization Header: ${req.headers.authorization ? 'Present' : 'Missing'}`);
        
        // Check for Bearer token in Authorization header
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            
            try {
                // For now, just extract from token without verifying (implement secret if needed)
                // In production, use: jwt.verify(token, process.env.JWT_SECRET)
                const decoded = jwt.decode(token);
                console.log(`   Decoded Token:`, { id: decoded?.id, email: decoded?.email });
                
                if (decoded && decoded.id) {
                    req.user = { id: decoded.id, email: decoded.email };
                    console.log(`   ✅ User authenticated:`, req.user);
                    return next();
                }
            } catch (err) {
                console.log("   ❌ Token decode error:", err.message);
            }
        }

        // Fallback: Check for user_id in request body (for backward compatibility)
        if (req.body && req.body.user_id) {
            req.user = { id: req.body.user_id };
            console.log(`   ✅ User from body: ${req.user.id}`);
            return next();
        }

        // Fallback: Check for userId in query (for GET requests)
        if (req.query && req.query.userId) {
            req.user = { id: req.query.userId };
            console.log(`   ✅ User from query: ${req.user.id}`);
            return next();
        }

        // If no auth found, log it and continue
        console.log(`   ⚠️  No authentication found - continuing anyway`);
        next();
    } catch (err) {
        console.error("Auth middleware error:", err);
        next();
    }
};

module.exports = authMiddleware;
