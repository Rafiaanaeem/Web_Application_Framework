
const express = require('express');
const router = express.Router();

const matchApiController = require('../controllers/matchApiController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/authMiddleware');

// Public GET routes
router.get('/', matchApiController.getAllMatches);
router.get('/:id', matchApiController.getMatchById);

// Admin-only routes
router.post(
    '/',
    isAuthenticated,
    isAdmin,
    matchApiController.createMatch
);

router.put(
    '/:id',
    isAuthenticated,
    isAdmin,
    matchApiController.updateMatch
);

router.delete(
    '/:id',
    isAuthenticated,
    isAdmin,
    matchApiController.deleteMatch
);

module.exports = router;
