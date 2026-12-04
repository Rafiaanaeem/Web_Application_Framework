
const mongoose = require('mongoose');

const Team = require('../models/team');
const Player = require('../models/player');

// GET: Fetch all teams
exports.getAllTeams = async (req, res) => {
    try {
        Player();
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
        const [teams, total] = await Promise.all([
            Team().find().populate('captain', 'name country role')
                .populate('players', 'name country role')
                .sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
            Team().countDocuments()
        ]);
        res.status(200).json({ success: true, page, limit, total, totalPages: Math.ceil(total / limit), data: teams });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to fetch teams.', error: error.message });
    }
};

// GET: Fetch one team by ID
exports.getTeamById = async (req, res) => {
    try {
        Player();

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team ID.'
            });
        }

        const team = await Team()
            .findById(id)
            .populate('captain', 'name country role')
            .populate('players', 'name country role');

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Team not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: team
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch team.',
            error: error.message
        });
    }
};


// POST: Create a new team
exports.createTeam = async (req, res) => {
    try {
        const {
            name,
            country,
            shortName,
            logo,
            captain,
            players,
            matchesPlayed,
            matchesWon
        } = req.body;

        if (!name || !country || !shortName) {
            return res.status(400).json({
                success: false,
                message: 'Name, country and short name are required.'
            });
        }

        const team = await Team().create({
            name,
            country,
            shortName,
            logo,
            captain: captain || undefined,
            players: players || [],
            matchesPlayed,
            matchesWon
        });

        res.status(201).json({
            success: true,
            message: 'Team created successfully.',
            data: team
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to create team.',
            error: error.message
        });
    }
};


// PUT: Update an existing team
exports.updateTeam = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team ID.'
            });
        }

        const allowedFields = [
            'name',
            'country',
            'shortName',
            'logo',
            'captain',
            'players',
            'matchesPlayed',
            'matchesWon'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one field to update.'
            });
        }

        const team = await Team().findByIdAndUpdate(
            id,
            updates,
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Team not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Team updated successfully.',
            data: team
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to update team.',
            error: error.message
        });
    }
};


// DELETE: Delete a team
exports.deleteTeam = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid team ID.'
            });
        }

        const team = await Team().findByIdAndDelete(id);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Team not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Team deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to delete team.',
            error: error.message
        });
    }
};
