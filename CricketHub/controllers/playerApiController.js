
const mongoose = require('mongoose');
const Player = require('../models/player');

// GET - Fetch all players with pagination and search
exports.getAllPlayers = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = 10;
        const skip = (page - 1) * limit;

        const search = (req.query.search || '').trim();
        if (search.length > 60 || !/^[\p{L}\p{N} .'-]*$/u.test(search)) {
            return res.status(400).json({ success: false, message: 'Search must be 60 characters or fewer and contain only letters, numbers, spaces, apostrophes, dots or hyphens.' });
        }

        const filter = {};

        if (search) {
            const safeSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            filter.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { country: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        const totalPlayers = await Player().countDocuments(filter);

        const players = await Player()
            .find(filter)
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            currentPage: page,
            totalPages: Math.ceil(totalPlayers / limit),
            totalPlayers,
            data: players
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch players.',
            error: error.message
        });
    }
};


// GET: Fetch one player by ID
exports.getPlayerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid player ID.'
            });
        }

        const player = await Player().findById(id);

        if (!player) {
            return res.status(404).json({
                success: false,
                message: 'Player not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: player
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch player.',
            error: error.message
        });
    }
};


// POST: Create a new player
exports.createPlayer = async (req, res) => {
    try {
        const {
            name,
            country,
            age,
            role,
            battingStyle,
            bowlingStyle,
            image,
            stats
        } = req.body;

        if (!name || !country || !age || !role) {
            return res.status(400).json({
                success: false,
                message: 'Name, country, age and role are required.'
            });
        }

        const player = await Player().create({
            name,
            country,
            age,
            role,
            battingStyle,
            bowlingStyle,
            image,
            stats
        });

        res.status(201).json({
            success: true,
            message: 'Player created successfully.',
            data: player
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to create player.',
            error: error.message
        });
    }
};


// PUT: Update an existing player
exports.updatePlayer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid player ID.'
            });
        }

        const allowedFields = [
            'name',
            'country',
            'age',
            'role',
            'battingStyle',
            'bowlingStyle',
            'image',
            'stats'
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

        const player = await Player().findByIdAndUpdate(
            id,
            updates,
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!player) {
            return res.status(404).json({
                success: false,
                message: 'Player not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Player updated successfully.',
            data: player
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to update player.',
            error: error.message
        });
    }
};


// DELETE: Remove a player
exports.deletePlayer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid player ID.'
            });
        }

        const player = await Player().findByIdAndDelete(id);

        if (!player) {
            return res.status(404).json({
                success: false,
                message: 'Player not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Player deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to delete player.',
            error: error.message
        });
    }
};
