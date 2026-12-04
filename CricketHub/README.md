# CricketHub — Web Application Frameworks Assignment 1

CricketHub is an Express.js cricket dashboard using EJS, MongoDB/Mongoose, MVC, REST APIs, session authentication, role-based authorization, Socket.IO, and an optional Gemini AI match analyst.

## Requirements

- Node.js 18 or later
- npm
- MongoDB Community Server (local) and/or a MongoDB Atlas connection
- A Gemini API key for the AI match-summary feature (optional for the rest of the app)

## Setup

1. Extract the project ZIP and open a terminal in the `CricketHub` folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set the database URI and a long random session secret.

   **Local MongoDB example**
   ```env
   MONGO_LOCAL_URI=mongodb://127.0.0.1:27017/crickethub
   MONGO_ATLAS_URI=
   SESSION_SECRET=replace-with-a-long-random-secret
   GEMINI_API_KEY=
   ```

   **Atlas-only example**
   ```env
   MONGO_LOCAL_URI=
   MONGO_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
   SESSION_SECRET=replace-with-a-long-random-secret
   GEMINI_API_KEY=
   ```

   If both database URIs are configured, local MongoDB is the primary application database and Atlas is opened as a secondary connection. The seed script inserts the sample records into both. If only Atlas is configured, Atlas becomes the primary database.

4. Seed the database with the sample ICC Men's T20 World Cup final teams, players, series and match:

   ```bash
   npm run seed
   ```

   The seed operation is repeatable: it updates matching records instead of inserting duplicate copies.

5. Create the first administrator:

   ```bash
   npm run create-admin
   ```

   Follow the terminal prompts. Registration from the website creates a normal `user` account; only this setup script can create or promote an `admin`.

6. Start the application:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Optional configuration

- `GEMINI_API_KEY`: enables **Analyze Match** on a match scoreboard. The AI summary is based on the saved match scorecard. Without this key, the endpoint returns a clear configuration message.
- `PORT`: changes the HTTP port (default `3000`).
- `npm run css:build`: rebuilds `public/css/styles.css` from `resources/css/input.css` if you edit Tailwind source styles.

## Application pages

| Page | URL | Purpose |
|---|---|---|
| Homepage | `/` | Dashboard overview, recent match events, counts, top run scorers and player search |
| Scoreboard | `/matches` | Match list and status filters |
| Match details | `/matches/:id` | Detailed innings scorecard and live updates |
| Series info | `/series` | Series directory and status filter |
| Teams | `/teams` | Finalist teams and squad details |
| Player directory/search | `/players` or `/players/search?search=Name` | Search/filter/paginate players |
| Player profile | `/players/:id` | Individual player information |
| Register/login/logout | `/auth/register`, `/auth/login`, `POST /auth/logout` | Session-based authentication |
| Admin | `/admin` | Admin-only dashboard |

## REST API

All API responses are JSON. Read endpoints are public. Create, update and delete operations require a logged-in administrator.

| Resource | GET list/detail | POST create | PUT update | DELETE |
|---|---|---|---|---|
| Players | `/api/players`, `/api/players/:id` | `/api/players` | `/api/players/:id` | `/api/players/:id` |
| Teams | `/api/teams`, `/api/teams/:id` | `/api/teams` | `/api/teams/:id` | `/api/teams/:id` |
| Matches | `/api/matches`, `/api/matches/:id` | `/api/matches` | `/api/matches/:id` | `/api/matches/:id` |
| Series | `/api/series`, `/api/series/:id` | `/api/series` | `/api/series/:id` | `/api/series/:id` |

List endpoints support `page` and `limit` (maximum 50). Relevant filters include `search` for players and `status` for matches/series.

Additional player aggregation endpoint:

```http
GET /api/players/analytics/top-run-scorers?limit=5
```

AI endpoint:

```http
POST /api/ai/match-summary/:matchId
```

Example JSON body for creating a player (admin session required):

```json
{
  "name": "Example Player",
  "country": "Pakistan",
  "age": 24,
  "role": "Batter",
  "battingStyle": "Right-hand Bat",
  "stats": {
    "matches": 10,
    "runs": 250,
    "wickets": 0,
    "highestScore": 70,
    "battingAverage": 25,
    "strikeRate": 135
  }
}
```

## Live scoreboard workflow

1. Open a match detail page. Its browser connects to Socket.IO and joins that match's room.
2. An administrator updates the match through `PUT /api/matches/:id`, including the `innings` score fields.
3. The server emits a `scoreUpdate` event to the relevant match room.
4. The browser fetches the latest match JSON and updates the innings cards without reloading the page.

The live feature reflects updates written to this application's database. It is not an external live-score feed unless a cricket data provider integration is separately configured.

## Architecture

- `models/`: Mongoose schemas and references
- `views/`: EJS templates
- `controllers/`: page, authentication, admin, AI and API logic
- `routes/`: Express routers
- `middleware/`: authentication and admin authorization
- `config/`: MongoDB and Socket.IO setup
- `public/`: static CSS and browser-side JavaScript
- `scripts/`: repeatable data seeding and administrator setup

Mongoose schema indexes support common name, country, match-date, series-status and start-date lookups. References connect teams to players, matches to teams/series, and series to participating teams. The homepage and top-scorer endpoint use MongoDB aggregation for player statistics.

## Data and security notes

- The included player statistics are demonstration records and are not a complete official statistical archive. The two upcoming Sri Lanka tour series use the published 2026 India home-season dates; their participating-team references are left empty because the seed dataset is intentionally focused on the World Cup finalists.
- Keep `.env` private. Do not include database passwords, API keys or session secrets in a submitted ZIP or public repository.
- The project ZIP should not include `node_modules`; the instructor can recreate dependencies with `npm install`.
- Admin-only API operations must be tested while logged in with an administrator account.
