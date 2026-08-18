const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'oceanhub',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create MySQL Connection Pool
const pool = mysql.createPool(dbConfig);

// Helper function to test DB connectivity
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Connected to MySQL database:', dbConfig.database);
        connection.release();
        return true;
    } catch (err) {
        console.warn('⚠️ MySQL Connection Notice:', err.message);
        console.warn('Backend running with active fallback response mode.');
        return false;
    }
}

module.exports = {
    pool,
    testConnection
};
