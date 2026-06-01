const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// GET /api/health - Diagnostic check endpoint
router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  
  // Mongoose connection state mappings
  const connectionStates = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  const statusResponse = {
    status: dbState === 1 ? 'ok' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      backend: {
        status: 'Online',
        port: process.env.PORT || 5000,
        nodeVersion: process.version
      },
      database: {
        status: connectionStates[dbState] || 'Unknown',
        connectionStateCode: dbState
      }
    }
  };

  // Even if DB is down, we return 200 to prove backend service itself is responsive,
  // while carrying precise DB health information so the UI can draw detailed states.
  res.status(200).json(statusResponse);
});

module.exports = router;
