const mongoose = require('mongoose');
const inningsSchema = new mongoose.Schema({
    battingTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },

    runs: {
        type: Number,
        default: 0
    },

    wickets: {
        type: Number,
        default: 0
    },

    overs: {
        type: Number,
        default: 0
    },

    extras: {
        type: Number,
        default: 0
    }
}, { _id: false });

const matchSchema = new mongoose.Schema({
    team1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },

    team2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },

    series: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Series'
    },

    venue: {
        type: String,
        required: true
    },

    matchDate: {
        type: Date,
        required: true,
        index: true
    },

    format: {
        type: String,
        enum: ['Test', 'ODI', 'T20', 'T20I'],
        required: true
    },

    status: {
        type: String,
        enum: ['Upcoming', 'Live', 'Completed'],
        default: 'Upcoming'
    },

    innings: [inningsSchema],

    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
    },

    result: {
        type: String,
        default: ''
    },

    currentRunRate: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

matchSchema.index({ matchDate: -1, status: 1 });

module.exports = (connection = mongoose) => {
    return connection.models.Match ||
        connection.model('Match', matchSchema);
};
