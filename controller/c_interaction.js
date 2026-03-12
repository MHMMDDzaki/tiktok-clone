const m_like = require('../model/m_like');
const m_comment = require('../model/m_comment');
const m_follow = require('../model/m_follow'); // NEW
const m_user = require('../model/m_user');

module.exports = {
    toggle_like: async (req, res) => {
        let user_id = req.session.user.user_id;
        let post_id = req.params.id;

        try {
            await m_like.toggle_like(user_id, post_id);
            res.redirect('/posts');
        } catch (error) {
            console.log(error);
            res.send("Gagal memproses like.");
        }
    },

    add_comment: async (req, res) => {
        let user_id = req.session.user.user_id;
        let post_id = req.params.id;
        let content = req.body.content;

        try {
            await m_comment.insert_comment(post_id, user_id, content);
            res.redirect('/posts');
        } catch (error) {
            console.log(error);
            res.send("Gagal menambah komentar.");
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
            await m_follow.toggle_follow(follower_id, targetUser.user_id);
            
            // Redirect back to their profile
            res.redirect('/profile/' + targetUsername);
        } catch (error) {
            console.log(error);
            res.send("Gagal memproses follow.");
        }
    }
};