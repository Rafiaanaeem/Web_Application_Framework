
const mongoose = require('mongoose');
const Team = require('../models/team');
const Player = require('../models/player');
// Display all teams
exports.getAllTeams = async (req, res) => {
    try {

        Player();

        const search = (req.query.search || '').trim();
        const filter = {};

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { country: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = 8;

        const totalTeams = await Team().countDocuments(filter);
        const totalPages = Math.ceil(totalTeams / limit);
        const currentPage = totalPages > 0
            ? Math.min(page, totalPages)
            : 1;

        const teams = await Team()
            .find(filter)
            .populate('captain', 'name role')
            .sort({ name: 1 })
            .skip((currentPage - 1) * limit)
            .limit(limit);

        res.render('teams/index', {
            title: 'Teams | CricketHub',
            teams,
            search,
            currentPage,
            totalPages,
            totalTeams
        });

    } catch (error) {
        console.error('Teams Page Error:', error);
        res.status(500).send('Unable to load teams.');
    }
};

// Display an individual team's details and squad
exports.getTeamById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).render('404');
        }

        const team = await Team()
            .findById(id)
            .populate('captain', 'name role country')
            .populate('players', 'name country role stats');

        if (!team) {
            return res.status(404).render('404');
        }

        res.render('teams/details', {
            title: `${team.name} | CricketHub`,
            team
        });

    } catch (error) {
        console.error('Team Details Error:', error);
        res.status(500).send('Unable to load team details.');
    }
};
