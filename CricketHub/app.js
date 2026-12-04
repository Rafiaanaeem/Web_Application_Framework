
require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const methodOverride = require('method-override');
const http = require('http');
const { Server } = require('socket.io');
const { connectDB } = require('./config/db');
const { attachUser } = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const playerRoutes = require('./routes/playerRoutes');
const teamRoutes = require('./routes/teamroutes');
const seriesRoutes = require('./routes/seriesRoutes');
const initializeSocket = require('./config/socket');
const matchRoutes = require('./routes/matchRoutes');
const aiRoutes = require('./routes/aiRoutes');
const homeController = require('./controllers/homeController');
const playerApiRoutes = require('./routes/playerApiRoutes');
const teamApiRoutes = require('./routes/teamApiRoutes');
const matchApiRoutes = require('./routes/matchApiRoutes');
const seriesApiRoutes = require('./routes/seriesApiRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('io', io);
initializeSocket(io);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    name: 'crickethub.sid',
    secret: process.env.SESSION_SECRET || 'development-only-change-this-secret-before-deployment',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_LOCAL_URI || process.env.MONGO_ATLAS_URI,
        collectionName: 'sessions',
        ttl: 24 * 60 * 60
    }),
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
}));

app.use(attachUser);

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/players', playerRoutes);
app.use('/teams', teamRoutes);
app.use('/series', seriesRoutes);
app.use('/matches', matchRoutes);
app.use('/api/players', playerApiRoutes);
app.use('/api/teams', teamApiRoutes);
app.use('/api/matches', matchApiRoutes);
app.use('/api/series', seriesApiRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', homeController.home);

app.use((req, res) => {
    res.status(404).render('404');
});

app.use((error, req, res, next) => {
    console.error('Unhandled application error:', error);
    if (res.headersSent) return next(error);
    res.status(500).send('An unexpected server error occurred.');
});

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log('===================================');
            console.log('CricketHub Server Started!');
            console.log(`Website: http://localhost:${PORT}`);
            console.log('Socket.IO is ready.');
            console.log('===================================');
        });
    } catch (error) {
        console.error('Application Startup Failed:', error);
        process.exit(1);
    }
}

startServer();
