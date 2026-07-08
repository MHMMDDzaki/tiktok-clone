const mysql = require('mysql2');
const db    = require('../config/database');

module.exports = {
    toggle_like: function(user_id, post_id) {
        return new Promise((resolve, reject) => {
            // Check if user already liked the post
            let checkSql = mysql.format('SELECT * FROM likes WHERE user_id = ? AND post_id = ?', [user_id, post_id]);
            
            db.query(checkSql, (err, result) => {
                if (err) return reject(err);
                
                if (result.length > 0) {
                    // If like exists, remove it (Unlike)
                    let deleteSql = mysql.format('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [user_id, post_id]);
                    db.query(deleteSql, (err2, res2) => {
                        if (err2) reject(err2); else resolve('unliked');
                    });
                } else {
                    // If no like exists, add it (Like)
                    let insertSql = mysql.format('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [user_id, post_id]);
                    db.query(insertSql, (err2, res2) => {
                        if (err2) reject(err2); else resolve('liked');
                    });
                }
            });
        });
    },

    count_by_post: function(post_id) {
        let sql = mysql.format('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?', [post_id]);
        return new Promise((resolve, reject) => {
            db.query(sql, (err, result) => {
                if (err) reject(err); else resolve(result[0].n);
            });
        });
    }
}