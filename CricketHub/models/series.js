
const mongoose = require('mongoose');
const seriesSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    format: {
        type: String,
        enum: ['Test', 'ODI', 'T20', 'T20I'],
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    hostCountry: {
        type: String,
        required: true
    },

    participatingTeams: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
    }],

    status: {
        type: String,
        enum: ['Upcoming', 'Ongoing', 'Completed'],
        default: 'Upcoming'
    }
}, {
    timestamps: true
});

seriesSchema.index({ status: 1, startDate: -1 });
seriesSchema.index({ hostCountry: 1 });

module.exports = (connection = mongoose) => {
    return connection.models.Series ||
        connection.model('Series', seriesSchema);
};
