const Match = require('../models/match');
const Team = require('../models/team');
const Series = require('../models/series');
const Player = require('../models/player');

exports.home = async (req, res, next) => {
    try {
        Team();
        Series();
        const [recentMatches, upcomingSeries, totals, topScorers] = await Promise.all([
            Match().find().populate('team1', 'name shortName').populate('team2', 'name shortName')
                .populate('winner', 'name').sort({ matchDate: -1 }).limit(4).lean(),
            Series().find({ status: 'Upcoming' }).sort({ startDate: 1 }).limit(3).lean(),
            Promise.all([
                Match().countDocuments(),
                Team().countDocuments(),
                Player().countDocuments(),
                Series().countDocuments()
            ]),
            Player().aggregate([
                { $match: { 'stats.runs': { $gt: 0 } } },
                { $sort: { 'stats.runs': -1 } },
                { $limit: 3 },
                { $project: { name: 1, country: 1, role: 1, runs: '$stats.runs', wickets: '$stats.wickets' } }
            ])
        ]);

        res.render('home', {
            title: 'CricketHub | Cricket Dashboard',
            recentMatches,
            upcomingSeries,
            totals: { matches: totals[0], teams: totals[1], players: totals[2], series: totals[3] },
            topScorers
        });
    } catch (error) {
        next(error);
    }
};
