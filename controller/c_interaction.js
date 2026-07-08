const m_like = require('../model/m_like');
const m_comment = require('../model/m_comment');
const m_follow = require('../model/m_follow'); // NEW
const m_user = require('../model/m_user');

// True when the request came from fetch() (Accept: application/json), not a plain form post
const wantsJSON = (req) => (req.headers.accept || '').includes('application/json');

const BASE = process.env.BASE_PATH || '';

module.exports = {
    toggle_like: async (req, res) => {
        let user_id = req.session.user.user_id;
        let post_id = req.params.id;

        try {
            const status = await m_like.toggle_like(user_id, post_id);
            if (wantsJSON(req)) {
                const like_count = await m_like.count_by_post(post_id);
                return res.json({ liked: status === 'liked', like_count });
            }
            res.redirect(BASE + '/posts');
        } catch (error) {
            console.log(error);
            res.status(500).send("Gagal memproses like.");
        }
    },

    add_comment: async (req, res) => {
        let user_id = req.session.user.user_id;
        let post_id = req.params.id;
        let content = (req.body && req.body.content) || req.query.content;

        try {
            const result = await m_comment.insert_comment(post_id, user_id, content);
            if (wantsJSON(req)) {
                return res.json({
                    comment_id: result.insertId,
                    username: req.session.user.username,
                    content,
                    created_at: new Date()
                });
            }
            res.redirect(BASE + '/posts');
        } catch (error) {
            console.log(error);
            res.status(500).send("Gagal menambah komentar.");
        }
    },

    toggle_follow: async (req, res) => {
        let follower_id = req.session.user.user_id;
        let targetUsername = req.params.username;

        try {
            // First, get the ID of the user we want to follow
            const targetUser = await m_user.get_user_by_username(targetUsername);
            if (!targetUser) return res.send("User tidak ditemukan.");

            // Prevent following yourself
            if (follower_id === targetUser.user_id) {
                return res.send("Anda tidak bisa mem-follow diri sendiri.");
            }

            // Toggle follow status in database
            const status = await m_follow.toggle_follow(follower_id, targetUser.user_id);

            if (wantsJSON(req)) {
                const counts = await m_follow.get_follow_counts(targetUser.user_id);
                return res.json({ following: status === 'followed', followers: counts.followers });
            }
            // Redirect back to their profile
            res.redirect(BASE + '/profile/' + targetUsername);
        } catch (error) {
            console.log(error);
            res.send("Gagal memproses follow.");
        }
    }
};