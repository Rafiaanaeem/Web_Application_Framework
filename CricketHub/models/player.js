
const mongoose = require('mongoose');
const playerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index: true
    },

    country: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        min: 15
    },

    role: {
        type: String,
        enum: [
            'Batter',
            'Bowler',
            'All-Rounder',
            'Wicket-Keeper'
        ],
        required: true
    },

    battingStyle: {
        type: String
    },

    bowlingStyle: {
        type: String
    },

    image: {
        type: String,
        default: '/images/default-player.png'
    },

    stats: {
        matches: { type: Number, default: 0 },
        runs: { type: Number, default: 0 },
        wickets: { type: Number, default: 0 },
        highestScore: { type: Number, default: 0 },
        battingAverage: { type: Number, default: 0 },
        strikeRate: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});

playerSchema.index({ name: 1, country: 1 });
playerSchema.index({ 'stats.runs': -1 });

module.exports = (connection = mongoose) => {
    return connection.models.Player ||
        connection.model('Player', playerSchema);
};
