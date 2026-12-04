const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.post('/match-summary/:id', isAuthenticated, aiController.matchSummary);

module.exports = router;
