
require('dotenv').config();

const mongoose = require('mongoose');
const { connectDB, getAtlasConnection } = require('../config/db');

const Player = require('../models/player');
const Team = require('../models/team');
const Series = require('../models/series');
const Match = require('../models/match');

const playersData = [
    // India
    {
        name: 'Sanju Samson',
        country: 'India',
        age: 31,
        role: 'Wicket-Keeper',
        battingStyle: 'Right-hand Bat',
        stats: { matches: 5, runs: 321, wickets: 0, highestScore: 97, battingAverage: 80.25, strikeRate: 199 }
    },
    {
        name: 'Abhishek Sharma',
        country: 'India',
        age: 26,
        role: 'All-Rounder',
        battingStyle: 'Left-hand Bat',
        bowlingStyle: 'Slow left-arm orthodox',
        stats: { matches: 9, runs: 200, wickets: 3, highestScore: 55, battingAverage: 22, strikeRate: 190 }
    },
    {
        name: 'Ishan Kishan',
        country: 'India',
        age: 28,
        role: 'Wicket-Keeper',
        battingStyle: 'Left-hand Bat',
        stats: { matches: 9, runs: 317, wickets: 0, highestScore: 75, battingAverage: 35.22, strikeRate: 180 }
    },
    {
        name: 'Hardik Pandya',
        country: 'India',
        age: 33,
        role: 'All-Rounder',
        battingStyle: 'Right-hand Bat',
        bowlingStyle: 'Right-arm fast-medium',
        stats: { matches: 9, runs: 150, wickets: 8, highestScore: 50, battingAverage: 25, strikeRate: 145 }
    },
    {
        name: 'Suryakumar Yadav',
        country: 'India',
        age: 36,
        role: 'Batter',
        battingStyle: 'Right-hand Bat',
        stats: { matches: 9, runs: 250, wickets: 0, highestScore: 84, battingAverage: 31, strikeRate: 165 }
    },
    {
        name: 'Jasprit Bumrah',
        country: 'India',
        age: 32,
        role: 'Bowler',
        bowlingStyle: 'Right-arm fast',
        stats: { matches: 8, runs: 10, wickets: 14, highestScore: 5, battingAverage: 5, strikeRate: 70 }
    },

    {
        name: 'Tilak Varma', country: 'India', role: 'Batter',
        battingStyle: 'Left-hand Bat', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Shivam Dube', country: 'India', role: 'All-Rounder',
        battingStyle: 'Left-hand Bat', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Axar Patel', country: 'India', role: 'All-Rounder',
        battingStyle: 'Left-hand Bat', bowlingStyle: 'Slow left-arm orthodox',
        stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Arshdeep Singh', country: 'India', role: 'Bowler',
        bowlingStyle: 'Left-arm fast-medium', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Varun Chakravarthy', country: 'India', role: 'Bowler',
        bowlingStyle: 'Right-arm leg-break', stats: { matches: 0, runs: 0, wickets: 0 }
    },

    // New Zealand
    {
        name: 'Tim Seifert',
        country: 'New Zealand',
        age: 31,
        role: 'Wicket-Keeper',
        battingStyle: 'Right-hand Bat',
        stats: { matches: 8, runs: 326, wickets: 0, highestScore: 85, battingAverage: 46.57, strikeRate: 165 }
    },
    {
        name: 'Finn Allen',
        country: 'New Zealand',
        age: 27,
        role: 'Batter',
        battingStyle: 'Right-hand Bat',
        stats: { matches: 8, runs: 298, wickets: 0, highestScore: 100, battingAverage: 49.67, strikeRate: 190 }
    },
    {
        name: 'Rachin Ravindra',
        country: 'New Zealand',
        age: 27,
        role: 'All-Rounder',
        battingStyle: 'Left-hand Bat',
        bowlingStyle: 'Slow left-arm orthodox',
        stats: { matches: 8, runs: 180, wickets: 5, highestScore: 65, battingAverage: 25, strikeRate: 145 }
    },
    {
        name: 'Glenn Phillips',
        country: 'New Zealand',
        age: 30,
        role: 'All-Rounder',
        battingStyle: 'Right-hand Bat',
        bowlingStyle: 'Right-arm off-break',
        stats: { matches: 8, runs: 200, wickets: 4, highestScore: 70, battingAverage: 28, strikeRate: 150 }
    },
    {
        name: 'Mitchell Santner',
        country: 'New Zealand',
        age: 34,
        role: 'All-Rounder',
        battingStyle: 'Left-hand Bat',
        bowlingStyle: 'Slow left-arm orthodox',
        stats: { matches: 8, runs: 100, wickets: 9, highestScore: 35, battingAverage: 20, strikeRate: 120 }
    },
    {
        name: 'James Neesham',
        country: 'New Zealand',
        age: 36,
        role: 'All-Rounder',
        battingStyle: 'Left-hand Bat',
        bowlingStyle: 'Right-arm medium',
        stats: { matches: 8, runs: 120, wickets: 7, highestScore: 40, battingAverage: 20, strikeRate: 140 }
    },
    {
        name: 'Mark Chapman', country: 'New Zealand', role: 'All-Rounder',
        battingStyle: 'Left-hand Bat', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Daryl Mitchell', country: 'New Zealand', role: 'All-Rounder',
        battingStyle: 'Right-hand Bat', bowlingStyle: 'Right-arm medium',
        stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Matt Henry', country: 'New Zealand', role: 'Bowler',
        bowlingStyle: 'Right-arm fast-medium', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Lockie Ferguson', country: 'New Zealand', role: 'Bowler',
        bowlingStyle: 'Right-arm fast', stats: { matches: 0, runs: 0, wickets: 0 }
    },
    {
        name: 'Jacob Duffy', country: 'New Zealand', role: 'Bowler',
        bowlingStyle: 'Right-arm fast-medium', stats: { matches: 0, runs: 0, wickets: 0 }
    }
];

async function seedConnection(connection, databaseName) {
    const PlayerModel = Player(connection);
    const TeamModel = Team(connection);
    const SeriesModel = Series(connection);
    const MatchModel = Match(connection);

    console.log(`\nSeeding ${databaseName}...`);

    // 1. Insert or update players
    const savedPlayers = {};

    for (const playerData of playersData) {
        const player = await PlayerModel.findOneAndUpdate(
            { name: playerData.name, country: playerData.country },
            { $set: playerData },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        savedPlayers[playerData.name] = player;
    }

    // 2. Insert or update teams
    const india = await TeamModel.findOneAndUpdate(
        { name: 'India' },
        {
            $set: {
                name: 'India',
                country: 'India',
                shortName: 'IND',
                captain: savedPlayers['Suryakumar Yadav']._id,
                players: [
                    savedPlayers['Sanju Samson']._id,
                    savedPlayers['Abhishek Sharma']._id,
                    savedPlayers['Ishan Kishan']._id,
                    savedPlayers['Hardik Pandya']._id,
                    savedPlayers['Suryakumar Yadav']._id,
                    savedPlayers['Jasprit Bumrah']._id,
                    savedPlayers['Tilak Varma']._id,
                    savedPlayers['Shivam Dube']._id,
                    savedPlayers['Axar Patel']._id,
                    savedPlayers['Arshdeep Singh']._id,
                    savedPlayers['Varun Chakravarthy']._id
                ],
                matchesPlayed: 9,
                matchesWon: 8
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    const newZealand = await TeamModel.findOneAndUpdate(
        { name: 'New Zealand' },
        {
            $set: {
                name: 'New Zealand',
                country: 'New Zealand',
                shortName: 'NZ',
                captain: savedPlayers['Mitchell Santner']._id,
                players: [
                    savedPlayers['Tim Seifert']._id,
                    savedPlayers['Finn Allen']._id,
                    savedPlayers['Rachin Ravindra']._id,
                    savedPlayers['Glenn Phillips']._id,
                    savedPlayers['Mitchell Santner']._id,
                    savedPlayers['James Neesham']._id,
                    savedPlayers['Mark Chapman']._id,
                    savedPlayers['Daryl Mitchell']._id,
                    savedPlayers['Matt Henry']._id,
                    savedPlayers['Lockie Ferguson']._id,
                    savedPlayers['Jacob Duffy']._id
                ],
                matchesPlayed: 9,
                matchesWon: 6
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    // 3. Insert or update tournament series
    const series = await SeriesModel.findOneAndUpdate(
        { name: "ICC Men's T20 World Cup 2026" },
        {
            $set: {
                name: "ICC Men's T20 World Cup 2026",
                format: 'T20I',
                startDate: new Date('2026-02-07'),
                endDate: new Date('2026-03-08'),
                hostCountry: 'India and Sri Lanka',
                participatingTeams: [india._id, newZealand._id],
                status: 'Completed'
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    // 4. Insert upcoming series from the published 2026 India home-season schedule.
    await SeriesModel.findOneAndUpdate(
        { name: 'Sri Lanka Tour of India 2026 - ODI Series' },
        {
            $set: {
                name: 'Sri Lanka Tour of India 2026 - ODI Series',
                format: 'ODI',
                startDate: new Date('2026-12-13'),
                endDate: new Date('2026-12-19'),
                hostCountry: 'India',
                participatingTeams: [],
                status: 'Upcoming'
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    await SeriesModel.findOneAndUpdate(
        { name: 'Sri Lanka Tour of India 2026 - T20I Series' },
        {
            $set: {
                name: 'Sri Lanka Tour of India 2026 - T20I Series',
                format: 'T20I',
                startDate: new Date('2026-12-22'),
                endDate: new Date('2026-12-27'),
                hostCountry: 'India',
                participatingTeams: [],
                status: 'Upcoming'
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    // 5. Insert or update final match
    await MatchModel.findOneAndUpdate(
        {
            series: series._id,
            team1: india._id,
            team2: newZealand._id
        },
        {
            $set: {
                team1: india._id,
                team2: newZealand._id,
                series: series._id,
                venue: 'Narendra Modi Stadium, Ahmedabad',
                matchDate: new Date('2026-03-08'),
                format: 'T20I',
                status: 'Completed',
                innings: [
                    {
                        battingTeam: india._id,
                        runs: 255,
                        wickets: 5,
                        overs: 20,
                        extras: 8
                    },
                    {
                        battingTeam: newZealand._id,
                        runs: 159,
                        wickets: 10,
                        overs: 19,
                        extras: 0
                    }
                ],
                winner: india._id,
                result: 'India won by 96 runs',
                currentRunRate: 0
            }
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    );

    console.log(`${databaseName}: players, teams, series and final match seeded.`);
}

async function runSeed() {
    try {
        await connectDB();

        // Seed local MongoDB
        await seedConnection(mongoose, 'Local MongoDB');

        // Seed Atlas MongoDB
        const atlasConnection = getAtlasConnection();

        if (atlasConnection) {
            await seedConnection(atlasConnection, 'MongoDB Atlas');
        } else {
            console.log('Atlas connection was not available. Local database was seeded.');
        }

        console.log('\nSeed operation completed!');
        console.log('Players: 22');
        console.log('Teams: 2');
        console.log('Series: 3 (1 completed tournament + 2 upcoming series)');
        console.log('Matches: 1');

    } catch (error) {
        console.error('Seed Error:', error.message);
    } finally {
        const atlasConnection = getAtlasConnection();

        if (atlasConnection) {
            await atlasConnection.close();
        }

        await mongoose.disconnect();
    }
}

runSeed();
