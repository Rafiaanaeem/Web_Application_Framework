
const express = require('express');

const router = express.Router();

const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware');

// Only authenticated administrators can access this route
router.get('/', isAdmin, adminController.dashboard);

module.exports = router;
