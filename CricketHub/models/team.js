
const mongoose = require('mongoose');
const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    country: {
        type: String,
        required: true
    },

    shortName: {
        type: String,
        required: true
    },

    logo: {
        type: String,
        default: '/images/default-team.png'
    },

    captain: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player'
    },

    players: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player'
    }],

    matchesPlayed: {
        type: Number,
        default: 0
    },

    matchesWon: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

teamSchema.index({ country: 1, name: 1 });

module.exports = (connection = mongoose) => {
    return connection.models.Team ||
        connection.model('Team', teamSchema);
};
