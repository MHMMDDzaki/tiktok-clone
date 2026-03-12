const mysql = require('mysql2');
const db    = require('../config/database');

module.exports = {
    // Check if user A is following user B
    check_is_following: function(follower_id, followed_id) {
        let sql = mysql.format('SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?', [follower_id, followed_id]);
        return new Promise((resolve, reject) => {
            db.query(sql, (err, result) => {
                if (err) reject(err); 
                else resolve(result.length > 0); // Returns true if they are following
            });
        });
    },

    // Toggle follow/unfollow
    toggle_follow: function(follower_id, followed_id) {
        return new Promise((resolve, reject) => {
            let checkSql = mysql.format('SELECT * FROM follows WHERE follower_id = ? AND followed_id = ?', [follower_id, followed_id]);
            
            db.query(checkSql, (err, result) => {
                if (err) return reject(err);
                
                if (result.length > 0) {
                    // Already following -> Unfollow
                    let deleteSql = mysql.format('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?', [follower_id, followed_id]);
                    db.query(deleteSql, (err2) => { if (err2) reject(err2); else resolve('unfollowed'); });
                } else {
                    // Not following -> Follow
                    let insertSql = mysql.format('INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)', [follower_id, followed_id]);
                    db.query(insertSql, (err2) => { if (err2) reject(err2); else resolve('followed'); });
                }
            });
        });
    },

    // Get total followers and following count for a user
    get_follow_counts: function(user_id) {
        let sql = mysql.format(`
            SELECT 
                (SELECT COUNT(*) FROM follows WHERE followed_id = ?) AS followers,
                (SELECT COUNT(*) FROM follows WHERE follower_id = ?) AS following
        `, [user_id, user_id]);
        
        return new Promise((resolve, reject) => {
            db.query(sql, (err, result) => {
                if (err) reject(err); 
                else resolve(result[0]); // Returns an object { followers: X, following: Y }
            });
        });
    }
}