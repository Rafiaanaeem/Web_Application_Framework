
const express = require('express');
const router = express.Router();

const teamApiController = require('../controllers/teamApiController');

const {
    isAuthenticated,
    isAdmin
} = require('../middleware/authMiddleware');

// Public GET routes
router.get('/', teamApiController.getAllTeams);
router.get('/:id', teamApiController.getTeamById);

// Admin-only routes
router.post(
    '/',
    isAuthenticated,
    isAdmin,
    teamApiController.createTeam
);

router.put(
    '/:id',
    isAuthenticated,
    isAdmin,
    teamApiController.updateTeam
);

router.delete(
    '/:id',
    isAuthenticated,
    isAdmin,
    teamApiController.deleteTeam
);

module.exports = router;
