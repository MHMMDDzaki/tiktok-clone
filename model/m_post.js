const mysql = require('mysql2');
const db    = require('../config/database');

module.exports = {
    get_all_posts: function() {
        // Updated to include the total like count for each post
        let sql = `
            SELECT p.*, u.username,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.post_id) AS like_count 
            FROM posts p 
            JOIN users u ON p.user_id = u.user_id
            ORDER BY p.created_at DESC
        `;
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    },

    get_posts_by_username: function(username) {
        let sql = `
            SELECT p.*, u.username,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.post_id) AS like_count 
            FROM posts p 
            JOIN users u ON p.user_id = u.user_id
            WHERE u.username = ?
            ORDER BY p.created_at DESC
        `;
        return new Promise((resolve, reject) => {
            db.query(sql, [username], (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    },

    get_post_by_id: function(post_id) {
        let sql = mysql.format('SELECT * FROM posts WHERE post_id = ?', [post_id]);
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil[0]); 
            });
        });
    },

    insert_post: function(user_id, video_url, caption) {
        let sql = mysql.format(
            'INSERT INTO posts (user_id, video_url, caption) VALUES (?, ?, ?)', 
            [user_id, video_url, caption]
        );
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    },

    delete_post: function(post_id) {
        let sql = mysql.format('DELETE FROM posts WHERE post_id = ?', [post_id]);
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    }
}