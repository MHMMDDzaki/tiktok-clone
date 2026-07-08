const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const session = require('express-session');

// Import Controllers & Middleware
const c_beranda = require('./controller/c_beranda');
const c_post    = require('./controller/c_post');
const c_interaction = require('./controller/c_interaction');
const c_auth    = require('./controller/c_auth');
const c_profile = require('./controller/c_profile');
const upload    = require('./middleware/upload');

app.use(session({
    secret: process.env.SESSION_SECRET || 'my_super_secret_key', // set SESSION_SECRET in prod
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // Session valid for 24 hours
}));

// Global Middleware to make session data accessible in EJS views
app.use((req, res, next) => {
    res.locals.activeUser = req.session.user || null;
    res.locals.base = process.env.BASE_PATH || ''; // '' = served at root; '/tiktok-clone' behind nginx
    next();
});

// Express Setup
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', './views');

// --- Routes ---
app.get('/', c_beranda.index);

// Auth Routes
app.get('/login', c_auth.form_login);
app.post('/auth/proses-login', c_auth.proses_login);
app.get('/register', c_auth.form_register);
app.post('/auth/proses-register', c_auth.proses_register);
app.get('/logout', c_auth.logout);

// Post / Video Feed Routes
app.get('/posts', c_post.index);

// Profile Route (NEW)
app.get('/profile/:username', c_profile.index);

// PROTECTED ROUTES: Only logged-in users can reach these
app.post('/post/create', c_auth.cek_login, upload.single('video'), c_post.create);
app.post('/post/delete/:id', c_auth.cek_login, c_post.delete);
app.post('/post/:id/like', c_auth.cek_login, c_interaction.toggle_like);
app.post('/post/:id/comment', c_auth.cek_login, c_interaction.add_comment);

app.post('/profile/:username/follow', c_auth.cek_login, c_interaction.toggle_follow);

// Catch multer errors (oversized file, non-video) with a readable message instead of a raw 500
app.use((err, req, res, next) => {
    console.log(err);
    res.status(400).send(err.message || 'Upload error');
});

// Start Server
app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
});