import mysql from 'mysql2/promise';

// Use environment variables for production
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'gym_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;
