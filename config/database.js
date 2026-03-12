const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Leave blank if using default XAMPP
    database: 'simple_social' 
});

db.connect((err) => {
    if (err) throw err;
    console.log('✅ Connected to MySQL database.');
});

module.exports = db;