const mysql = require('mysql2');
const db    = require('../config/database');

module.exports = {
    get_user_by_username: function(username) {
        let sql = mysql.format('SELECT * FROM users WHERE username = ?', [username]);
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil[0]); // Return the single user object if found
            });
        });
    },

    insert_user: function(user_id, username, email, password_hash) {
        let sql = mysql.format(
            'INSERT INTO users (user_id, username, email, password_hash) VALUES (?, ?, ?, ?)', 
            [user_id, username, email, password_hash]
        );
        return new Promise((resolve, reject) => {
            db.query(sql, (errorSql, hasil) => {
                if (errorSql) reject(errorSql);
                else resolve(hasil);
            });
        });
    }
}