const jwt = require('jsonwebtoken');

/**
 * Middleware for Reseller API endpoints (/api/v1).
 * Validates the static Bearer token from process.env.RESELLER_API_KEY.
 */
function resellerAuth(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error_code: 'UNAUTHORIZED',
      message: 'Missing or invalid Authorization header. Expected: Bearer <token>',
    });
  }

  const token = authHeader.split(' ')[1];
  if (token !== process.env.RESELLER_API_KEY) {
    return res.status(401).json({
      error_code: 'UNAUTHORIZED',
      message: 'Invalid reseller API token.',
    });
  }

  next();
}

/**
 * Middleware for Admin API endpoints (/api/admin).
 * Validates the JWT issued at POST /api/admin/login.
 */
function adminAuth(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error_code: 'UNAUTHORIZED',
      message: 'Missing or invalid Authorization header.',
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      error_code: 'UNAUTHORIZED',
      message: 'Admin session expired or invalid. Please log in again.',
    });
  }
}

module.exports = { resellerAuth, adminAuth };
