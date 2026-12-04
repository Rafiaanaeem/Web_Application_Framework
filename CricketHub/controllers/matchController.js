
const mongoose = require('mongoose');

const Match = require('../models/match');
const Team = require('../models/team');
const Series = require('../models/series');

exports.getAllMatches = async (req, res) => {
    try {
        // Register referenced models before using populate()
        Team();
        Series();

        const status = (req.query.status || '').trim();

        const allowedStatuses = ['Upcoming', 'Live', 'Completed'];
        const filter = {};

        if (allowedStatuses.includes(status)) {
            filter.status = status;
        }

        const matches = await Match()
            .find(filter)
            .populate('team1')
            .populate('team2')
            .populate('series')
            .populate('winner')
            .sort({ matchDate: -1 });

        res.render('matches/index', {
            title: 'Cricket Matches | CricketHub',
            matches,
            status
        });

    } catch (error) {
        console.error('Matches Page Error:', error);
        res.status(500).send('Unable to load matches.');
    }
};

exports.getMatchById = async (req, res) => {
    try {
        Team();
        Series();

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).render('404');
        }

        const match = await Match()
            .findById(id)
            .populate('team1')
            .populate('team2')
            .populate('series')
            .populate('winner')
            .populate('innings.battingTeam');

        if (!match) {
            return res.status(404).render('404');
        }

        res.render('matches/details', {
            title: 'Match Scoreboard | CricketHub',
            match
        });

    } catch (error) {
        console.error('Match Details Error:', error);
        res.status(500).send('Unable to load match scoreboard.');
    }
};
