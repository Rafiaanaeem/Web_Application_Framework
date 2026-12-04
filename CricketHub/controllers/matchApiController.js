
const mongoose = require('mongoose');

const Match = require('../models/match');
const Team = require('../models/team');
const Series = require('../models/series');

const allowedFields = [
    'team1',
    'team2',
    'series',
    'venue',
    'matchDate',
    'format',
    'status',
    'innings',
    'winner',
    'result',
    'currentRunRate'
];

function registerModels() {
    Team();
    Series();
}

// GET ALL MATCHES
// GET /api/matches
exports.getAllMatches = async (req, res) => {
    try {
        registerModels();
        const status = (req.query.status || '').trim();
        const allowedStatuses = ['Upcoming', 'Live', 'Completed'];
        const filter = {};
        if (allowedStatuses.includes(status)) filter.status = status;
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
        const [matches, total] = await Promise.all([
            Match().find(filter).populate('team1').populate('team2').populate('series')
                .populate('winner').populate('innings.battingTeam')
                .sort({ matchDate: -1 }).skip((page - 1) * limit).limit(limit),
            Match().countDocuments(filter)
        ]);
        return res.status(200).json({ success: true, page, limit, total, totalPages: Math.ceil(total / limit), data: matches });
    } catch (error) {
        console.error('Get All Matches API Error:', error);
        return res.status(500).json({ success: false, message: 'Unable to fetch matches.' });
    }
};

// GET MATCH BY ID
// GET /api/matches/:id
exports.getMatchById = async (req, res) => {
    try {
        registerModels();

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid match ID.'
            });
        }

        const match = await Match()
            .findById(id)
            .populate('team1')
            .populate('team2')
            .populate('series')
            .populate('winner')
            .populate('innings.battingTeam');

        if (!match) {
            return res.status(404).json({
                success: false,
                message: 'Match not found.'
            });
        }

        return res.status(200).json({
            success: true,
            data: match
        });

    } catch (error) {
        console.error('Get Match By ID API Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch match.'
        });
    }
};


// CREATE MATCH
// POST /api/matches
exports.createMatch = async (req, res) => {
    try {
        registerModels();

        const matchData = {};

        // Accept only allowed fields.
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                matchData[field] = req.body[field];
            }
        });

        if (
            !matchData.team1 ||
            !matchData.team2 ||
            !matchData.venue ||
            !matchData.matchDate ||
            !matchData.format
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required match fields.'
            });
        }

        if (matchData.team1.toString() === matchData.team2.toString()) {
            return res.status(400).json({
                success: false,
                message: 'A team cannot play against itself.'
            });
        }

        const match = await Match().create(matchData);

        return res.status(201).json({
            success: true,
            message: 'Match created successfully.',
            data: match
        });

    } catch (error) {
        console.error('Create Match API Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create match.',
            error: error.message
        });
    }
};


// UPDATE MATCH
// PUT /api/matches/:id
exports.updateMatch = async (req, res) => {
    try {
        registerModels();

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid match ID.'
            });
        }

        const updateData = {};

    
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update.'
            });
        }

    
        const existingMatch = await Match().findById(id);

        if (!existingMatch) {
            return res.status(404).json({
                success: false,
                message: 'Match not found.'
            });
        }

        const team1 = updateData.team1 || existingMatch.team1;
        const team2 = updateData.team2 || existingMatch.team2;

        if (team1.toString() === team2.toString()) {
            return res.status(400).json({
                success: false,
                message: 'A team cannot play against itself.'
            });
        }

        const match = await Match()
            .findByIdAndUpdate(
                id,
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            )
            .populate('team1')
            .populate('team2')
            .populate('series')
            .populate('winner')
            .populate('innings.battingTeam');

        if (!match) {
            return res.status(404).json({
                success: false,
                message: 'Match not found.'
            });
        }

    
       const io = req.app.get('io');
const roomName = `match:${id}`;

console.log('========== SOCKET DEBUG ==========');
console.log('Match ID:', id);
console.log('Room name:', roomName);

if (io) {
    const room = io.sockets.adapter.rooms.get(roomName);

    console.log('Users in room:', room ? room.size : 0);

    io.to(roomName).emit('scoreUpdate', {
        matchId: id
    });

    console.log('Score update event emitted!');
} else {
    console.log('Socket.IO instance not found!');
}

console.log('==================================');

        return res.status(200).json({
            success: true,
            message: 'Match updated successfully.',
            data: match
        });

    } catch (error) {
        console.error('Update Match API Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update match.',
            error: error.message
        });
    }
};


// DELETE MATCH
// DELETE /api/matches/:id
exports.deleteMatch = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid match ID.'
            });
        }

        const match = await Match().findByIdAndDelete(id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: 'Match not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Match deleted successfully.'
        });

    } catch (error) {
        console.error('Delete Match API Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete match.'
        });
    }
};
