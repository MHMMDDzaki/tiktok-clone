const m_post = require('../model/m_post');
const m_comment = require('../model/m_comment');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_PATH || '';

module.exports = {
    index: async (req, res) => {
        try {
            const viewerId = req.session.user ? req.session.user.user_id : null;
            const posts = await m_post.get_all_posts(viewerId);
            
            // Loop through each post and attach its comments
            for (let post of posts) {
                post.comments = await m_comment.get_comments_by_post(post.post_id);
            }

            res.render('post/index', { posts: posts });
        } catch (error) {
            console.log(error);
            res.send("Gagal memuat feed.");
        }
    },

    create: async (req, res) => {
        let user_id = req.session.user.user_id; 
        let caption = req.body.caption;

        if (!req.file) return res.send("Harap upload file video!");

        let video_url = '/uploads/videos/' + req.file.filename;

        try {
            await m_post.insert_post(user_id, video_url, caption);
            res.redirect(BASE + '/posts'); 
        } catch (error) {
            console.log(error);
            res.send("Gagal membuat postingan video.");
        }
    },

    delete: async (req, res) => {
        let post_id = req.params.id;

        try {
            const post = await m_post.get_post_by_id(post_id);

            if (post.user_id !== req.session.user.user_id) {
                return res.send("Anda tidak memiliki akses untuk menghapus post ini.");
            }

            await m_post.delete_post(post_id);

            if (post && post.video_url) {
                const filePath = path.join(__dirname, '../public', post.video_url); 
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath); 
                }
            }
            res.redirect(BASE + '/posts'); 
        } catch (error) {
            console.log(error);
            res.send("Gagal menghapus postingan.");
        }
    }
};