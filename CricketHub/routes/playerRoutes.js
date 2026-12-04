
const express = require('express');
const router = express.Router();

const playerController = require('../controllers/playerController');
const { query, validationResult } = require('express-validator');

const validateSearch = [
    query('search').optional().trim().isLength({ max: 60 })
        .withMessage('Search must be 60 characters or fewer.')
        .matches(/^[\p{L}\p{N} .'-]*$/u)
        .withMessage('Search contains unsupported characters.'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).render('players/index', {
                title: 'Players | CricketHub', players: [], search: req.query.search || '',
                role: '', currentPage: 1, totalPages: 0, totalPlayers: 0,
                searchError: errors.array()[0].msg
            });
        }
        next();
    }
];

router.get('/', validateSearch, playerController.getAllPlayers);
router.get('/search', validateSearch, playerController.getAllPlayers);
router.get('/:id', playerController.getPlayerById);

module.exports = router;
