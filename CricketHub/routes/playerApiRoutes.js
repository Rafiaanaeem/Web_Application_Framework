
const express = require('express');
const router = express.Router();

const playerApiController = require('../controllers/playerApiController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/authMiddleware');

// Public read routes
router.get('/analytics/top-run-scorers', async (req, res) => {
    try {
        const Player = require('../models/player');
        const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
        const data = await Player().aggregate([
            { $match: { 'stats.runs': { $gt: 0 } } },
            { $sort: { 'stats.runs': -1 } },
            { $limit: limit },
            { $project: { name: 1, country: 1, role: 1, runs: '$stats.runs', matches: '$stats.matches', average: '$stats.battingAverage', strikeRate: '$stats.strikeRate' } }
        ]);
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to calculate player statistics.' });
    }
});
router.get('/', playerApiController.getAllPlayers);
router.get('/:id', playerApiController.getPlayerById);

// Admin-only CRUD routes
router.post(
    '/',
    isAuthenticated,
    isAdmin,
    playerApiController.createPlayer
);

router.put(
    '/:id',
    isAuthenticated,
    isAdmin,
    playerApiController.updatePlayer
);

router.delete(
    '/:id',
    isAuthenticated,
    isAdmin,
    playerApiController.deletePlayer
);

module.exports = router;
