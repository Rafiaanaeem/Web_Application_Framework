const mongoose = require('mongoose');
const axios = require('axios');
const Match = require('../models/match');
const Team = require('../models/team');
const Series = require('../models/series');

exports.matchSummary = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid match ID.' });
        }

        Team();
        Series();
        const match = await Match().findById(id)
            .populate('team1', 'name')
            .populate('team2', 'name')
            .populate('winner', 'name')
            .populate('innings.battingTeam', 'name')
            .lean();

        if (!match) return res.status(404).json({ success: false, message: 'Match not found.' });

        const innings = (match.innings || []).map((inn, index) =>
            `Innings ${index + 1}: ${inn.battingTeam?.name || 'Unknown'} scored ${inn.runs}/${inn.wickets} in ${inn.overs} overs (extras: ${inn.extras}).`
        ).join('\n');

        const matchFacts = [
            `Match: ${match.team1?.name || 'Team 1'} vs ${match.team2?.name || 'Team 2'}`,
            `Format: ${match.format}; Status: ${match.status}`,
            `Venue: ${match.venue}; Date: ${new Date(match.matchDate).toDateString()}`,
            innings,
            `Result: ${match.result || 'No result recorded'}`,
            `Winner: ${match.winner?.name || 'Not decided'}`
        ].join('\n');

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(503).json({
                success: false,
                message: 'AI analysis is not configured. Add GEMINI_API_KEY to your .env file and restart the server.'
            });
        }

        const response = await axios.post(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
            {
                contents: [{
                    parts: [{
                        text: `You are a cricket analyst. Based ONLY on the match facts below, write a concise, factual match summary with 3 sections: Match overview, Key performance, and Statistical insight. Do not invent player-level statistics or events. If data is missing, say so.\n\n${matchFacts}`
                    }]
                }],
                generationConfig: { temperature: 0.4, maxOutputTokens: 450 }
            },
            { timeout: 25000, headers: { 'x-goog-api-key': apiKey } }
        );

        const summary = response.data?.candidates?.[0]?.content?.parts
            ?.map(part => part.text || '').join('\n').trim();

        if (!summary) throw new Error('The AI provider returned an empty response.');
        return res.json({ success: true, summary, provider: 'Gemini' });
    } catch (error) {
        console.error('AI match summary error:', error.response?.data || error.message);
        return res.status(502).json({
            success: false,
            message: 'The AI service could not generate a summary. Check the API key, quota and network connection.'
        });
    }
};
