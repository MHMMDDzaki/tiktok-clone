const m_user = require('../model/m_user');
const m_post = require('../model/m_post');
const m_comment = require('../model/m_comment');
const m_follow = require('../model/m_follow');

module.exports = {
    index: async (req, res) => {
        // Grab the username from the URL (e.g., /profile/BujangSerem)
        let targetUsername = req.params.username; 

        try {
            // 1. Get the user's basic info
            const profileUser = await m_user.get_user_by_username(targetUsername);
            
            if (!profileUser) {
                return res.send("User tidak ditemukan.");
            }

            // 2. Get only this user's posts
            const viewerId = req.session.user ? req.session.user.user_id : null;
            const posts = await m_post.get_posts_by_username(targetUsername, viewerId);
            
            // 3. Attach comments to their posts just like on the main feed
            for (let post of posts) {
                post.comments = await m_comment.get_comments_by_post(post.post_id);
            }

            const followCounts = await m_follow.get_follow_counts(profileUser.user_id);

            // NEW: Check if the logged-in user is following this profile
            let isFollowing = false;

            if (req.session.user && req.session.user.user_id !== profileUser.user_id) {
                isFollowing = await m_follow.check_is_following(req.session.user.user_id, profileUser.user_id);
            }

            res.render('profile/index', { 
                profileUser: profileUser, 
                posts: posts,
                followCounts: followCounts, // Pass counts to view
                isFollowing: isFollowing    // Pass follow status to view
            });
        } catch (error) {
            console.log(error);
            res.send("Gagal memuat profil.");
        }
    }
};