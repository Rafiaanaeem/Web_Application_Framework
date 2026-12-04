
const express = require('express');
const router = express.Router();

const seriesApiController = require('../controllers/seriesApiController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/authMiddleware');

// Public GET routes
router.get('/', seriesApiController.getAllSeries);
router.get('/:id', seriesApiController.getSeriesById);

// Admin-only routes
router.post(
    '/',
    isAuthenticated,
    isAdmin,
    seriesApiController.createSeries
);

router.put(
    '/:id',
    isAuthenticated,
    isAdmin,
    seriesApiController.updateSeries
);

router.delete(
    '/:id',
    isAuthenticated,
    isAdmin,
    seriesApiController.deleteSeries
);

module.exports = router;
