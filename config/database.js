const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // Leave blank if using default XAMPP
    database: process.env.DB_NAME || 'simple_social'
});

db.connect((err) => {
    if (err) throw err;
    console.log('✅ Connected to MySQL database.');
});

module.exports = db;