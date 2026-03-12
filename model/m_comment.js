const mysql = require('mysql2');
const db    = require('../config/database');

module.exports = {
    get_comments_by_post: function(post_id) {
        let sql = mysql.format(`
            SELECT c.*, u.username 
            FROM comments c
            JOIN users u ON c.user_id = u.user_id
            WHERE c.post_id = ? 
            ORDER BY c.created_at ASC
        `, [post_id]);
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    },

    insert_comment: function(post_id, user_id, content) {
        let sql = mysql.format(
            'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', 
            [post_id, user_id, content]
        );
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    }
}