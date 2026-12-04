
const Series = require('../models/series');
const Team = require('../models/team');

exports.getAllSeries = async (req, res) => {
    try {
        Team();

        const status = (req.query.status || '').trim();

        const allowedStatuses = ['Upcoming', 'Ongoing', 'Completed'];

        const filter = {};

        if (allowedStatuses.includes(status)) {
            filter.status = status;
        }

        const seriesList = await Series()
            .find(filter)
            .populate('participatingTeams')
            .sort({ startDate: -1 });

        res.render('series/index', {
            title: 'Cricket Series | CricketHub',
            seriesList,
            status
        });

    } catch (error) {
        console.error('Series Page Error:', error);
        res.status(500).send('Unable to load cricket series.');
    }
};
