
const mongoose = require('mongoose');

const Series = require('../models/series');
const Team = require('../models/team');

// GET: Fetch all series
exports.getAllSeries = async (req, res) => {
    try {
        Team();
        const status = (req.query.status || '').trim();
        const allowedStatuses = ['Upcoming', 'Ongoing', 'Completed'];
        const filter = {};
        if (allowedStatuses.includes(status)) filter.status = status;
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
        const [seriesList, total] = await Promise.all([
            Series().find(filter).populate('participatingTeams', 'name country shortName')
                .sort({ startDate: -1 }).skip((page - 1) * limit).limit(limit),
            Series().countDocuments(filter)
        ]);
        res.status(200).json({ success: true, page, limit, total, totalPages: Math.ceil(total / limit), data: seriesList });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Unable to fetch series.', error: error.message });
    }
};

// GET: Fetch one series by ID
exports.getSeriesById = async (req, res) => {
    try {
        Team();

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid series ID.'
            });
        }

        const series = await Series()
            .findById(id)
            .populate('participatingTeams', 'name country shortName');

        if (!series) {
            return res.status(404).json({
                success: false,
                message: 'Series not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: series
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to fetch series.',
            error: error.message
        });
    }
};


// POST: Create a new series
exports.createSeries = async (req, res) => {
    try {
        const {
            name,
            format,
            startDate,
            endDate,
            hostCountry,
            participatingTeams,
            status
        } = req.body;

        if (!name || !format || !startDate || !endDate || !hostCountry) {
            return res.status(400).json({
                success: false,
                message: 'Name, format, dates and host country are required.'
            });
        }

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: 'End date cannot be before start date.'
            });
        }

        const series = await Series().create({
            name,
            format,
            startDate,
            endDate,
            hostCountry,
            participatingTeams: participatingTeams || [],
            status
        });

        res.status(201).json({
            success: true,
            message: 'Series created successfully.',
            data: series
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to create series.',
            error: error.message
        });
    }
};


// PUT: Update an existing series
exports.updateSeries = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid series ID.'
            });
        }

        const allowedFields = [
            'name',
            'format',
            'startDate',
            'endDate',
            'hostCountry',
            'participatingTeams',
            'status'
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

        const existingSeries = await Series().findById(id);

        if (!existingSeries) {
            return res.status(404).json({
                success: false,
                message: 'Series not found.'
            });
        }

        const startDate = updates.startDate || existingSeries.startDate;
        const endDate = updates.endDate || existingSeries.endDate;

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: 'End date cannot be before start date.'
            });
        }

        const series = await Series().findByIdAndUpdate(
            id,
            updates,
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: 'Series updated successfully.',
            data: series
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Unable to update series.',
            error: error.message
        });
    }
};


// DELETE: Delete a series
exports.deleteSeries = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid series ID.'
            });
        }

        const series = await Series().findByIdAndDelete(id);

        if (!series) {
            return res.status(404).json({
                success: false,
                message: 'Series not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Series deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Unable to delete series.',
            error: error.message
        });
    }
};
