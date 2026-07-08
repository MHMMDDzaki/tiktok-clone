const m_user = require('../model/m_user');
const bcrypt = require('bcrypt');
const crypto = require('crypto'); // Built-in Node module to generate UUIDs

const BASE = process.env.BASE_PATH || '';

module.exports = {
    // --- LOGIN ---
    form_login: (req, res) => {
        // If already logged in, send them to the feed
        if (req.session.user) return res.redirect(BASE + '/posts');
        res.render('auth/login', { error: null });
    },
    
    proses_login: async (req, res) => {
        let { username, password } = req.body;

        try {
            const user = await m_user.get_user_by_username(username);
            
            if (user) {
                // Compare the plain text password with the hashed password in the DB
                const match = await bcrypt.compare(password, user.password_hash);
                if (match) {
                    // Save user data in session
                    req.session.user = {
                        user_id: user.user_id,
                        username: user.username
                    };
                    return res.redirect(BASE + '/posts');
                }
            }
            
            // If user not found or password doesn't match
            res.render('auth/login', { error: 'Username atau password salah!' });
        } catch (error) {
            console.log(error);
            res.send('Terjadi kesalahan saat login.');
        }
    },

    // --- REGISTER ---
    form_register: (req, res) => {
        if (req.session.user) return res.redirect(BASE + '/posts');
        res.render('auth/register', { error: null });
    },

    proses_register: async (req, res) => {
        let { username, email, password } = req.body;

        try {
            // Check if username already exists
            const existingUser = await m_user.get_user_by_username(username);
            if (existingUser) {
                return res.render('auth/register', { error: 'Username sudah terpakai!' });
            }

            // Generate UUID and Hash Password
            const user_id = crypto.randomUUID(); 
            const saltRounds = 10;
            const password_hash = await bcrypt.hash(password, saltRounds);

            // Save to database
            await m_user.insert_user(user_id, username, email, password_hash);
            
            // Redirect to login after successful registration
            res.redirect(BASE + '/login');
        } catch (error) {
            console.log(error);
            res.send('Terjadi kesalahan saat mendaftar.');
        }
    },

    // --- LOGOUT ---
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) console.log(err);
            res.redirect(BASE + '/login');
        });
    },

    // --- MIDDLEWARE ---
    cek_login: (req, res, next) => {
        // Protect routes! If no user session, kick them back to login
        if (!req.session.user) {
            return res.redirect(BASE + '/login');
        }
        next(); 
    }
};