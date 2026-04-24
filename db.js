const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'hassas@2006',   
  database: 'museum_db'
});

module.exports = db;
