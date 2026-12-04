
// Connect to the CricketHub Socket.IO server.
const socket = io();

// Get the match ID from the page.
const matchId = document.body.dataset.matchId;

// Elements used by the live scoreboard.
const inningsContainer = document.getElementById('innings-container');
const connectionStatus = document.getElementById('live-connection-status');

// Join the room for this particular match.
socket.on('connect', () => {

    console.log('Connected to CricketHub live server.');

    connectionStatus.textContent = 'Connected. Waiting for score updates...';

    socket.emit('joinMatch', matchId);

});


// Display connection errors.
socket.on('connect_error', (error) => {

    console.error('Socket.IO connection error:', error);

    connectionStatus.textContent = 'Unable to connect to live scoreboard.';

});


// Listen for match score updates.
socket.on('scoreUpdate', async (data) => {

    if (data.matchId !== matchId) {
        return;
    }

    console.log('Live score update received.');

    await fetchLatestScore();

});


// Fetch the latest match information from MongoDB.
async function fetchLatestScore() {

    try {

        const response = await fetch(`/api/matches/${encodeURIComponent(matchId)}`);

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to fetch updated score.');
        }

        const match = result.data;

        renderInnings(match.innings);

        connectionStatus.textContent = 'Live scoreboard connected. Scores are up to date.';

    } catch (error) {

        console.error('Scoreboard update error:', error);

        connectionStatus.textContent = 'Could not refresh the scoreboard.';

    }

}


// Create and display updated innings cards.
function renderInnings(innings) {

    inningsContainer.replaceChildren();

    if (!innings || innings.length === 0) {

        const message = document.createElement('div');

        message.className =
            'rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400';

        message.textContent = 'Scorecard information is not available yet.';

        inningsContainer.appendChild(message);

        return;
    }

    innings.forEach((inning, index) => {

        // Main innings card.
        const card = document.createElement('div');

        card.className =
            'rounded-2xl border border-slate-800 bg-slate-900 p-6';

        // Innings heading.
        const heading = document.createElement('p');

        heading.className = 'text-sm font-semibold text-cricket';

        heading.textContent = `Innings ${index + 1}`;

        // Batting team.
        const teamHeading = document.createElement('h3');

        teamHeading.className = 'mt-2 text-xl font-bold';

        teamHeading.textContent =
            inning.battingTeam?.name || 'Batting Team';

        // Statistics container.
        const statsContainer = document.createElement('div');

        statsContainer.className =
            'mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4';

        // Add innings statistics.
        const stats = [
            { label: 'Runs', value: inning.runs },
            { label: 'Wickets', value: inning.wickets },
            { label: 'Overs', value: inning.overs },
            { label: 'Extras', value: inning.extras }
        ];

        stats.forEach((stat) => {

            const statCard = document.createElement('div');

            statCard.className = 'rounded-xl bg-slate-800 p-4';

            const label = document.createElement('p');

            label.className = 'text-sm text-slate-400';

            label.textContent = stat.label;

            const value = document.createElement('p');

            value.className = 'mt-2 text-3xl font-bold';

            value.textContent =
                stat.value === undefined || stat.value === null
                    ? '0'
                    : stat.value;

            statCard.appendChild(label);

            statCard.appendChild(value);

            statsContainer.appendChild(statCard);

        });

        card.appendChild(heading);

        card.appendChild(teamHeading);

        card.appendChild(statsContainer);

        inningsContainer.appendChild(card);

    });

}


// Handle disconnection.
socket.on('disconnect', () => {

    connectionStatus.textContent = 'Disconnected. Reconnecting...';

});
