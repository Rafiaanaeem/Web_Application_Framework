
const mongoose = require('mongoose');
const Player = require('../models/player');

// Display all players with search, role filter and pagination
exports.getAllPlayers = async (req, res) => {
    try {
        const search = (req.query.search || '').trim();
        const role = (req.query.role || '').trim();

        // Prevent invalid role values from being used as filters
        const allowedRoles = [
            'Batter',
            'Bowler',
            'All-Rounder',
            'Wicket-Keeper'
        ];

        const filter = {};

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { country: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        if (allowedRoles.includes(role)) {
            filter.role = role;
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = 8;

        const totalPlayers = await Player().countDocuments(filter);
        const totalPages = Math.ceil(totalPlayers / limit);

        const currentPage = totalPages > 0
            ? Math.min(page, totalPages)
            : 1;

        const players = await Player()
            .find(filter)
            .sort({ name: 1 })
            .skip((currentPage - 1) * limit)
            .limit(limit);

        res.render('players/index', {
            title: 'Players | CricketHub',
            players,
            search,
            role,
            currentPage,
            totalPages,
            totalPlayers
        });

    } catch (error) {
        console.error('Players Page Error:', error);
        res.status(500).send('Unable to load players.');
    }
};

// Display an individual player profile
exports.getPlayerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).render('404');
        }

        const player = await Player().findById(id);

        if (!player) {
            return res.status(404).render('404');
        }

        res.render('players/details', {
            title: `${player.name} | CricketHub`,
            player
        });

    } catch (error) {
        console.error('Player Profile Error:', error);
        res.status(500).send('Unable to load player profile.');
    }
};
