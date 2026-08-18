const path = require('path');
const fs = require('fs');

let mysql;
try {
    mysql = require('../backend/node_modules/mysql2/promise');
} catch (e) {
    try {
        mysql = require('mysql2/promise');
    } catch (e2) {
        console.error('mysql2 not found:', e2.message);
        process.exit(1);
    }
}

let dotenv;
try {
    dotenv = require('../backend/node_modules/dotenv');
} catch (e) {
    try {
        dotenv = require('dotenv');
    } catch (e2) {
        // ignore
    }
}

if (dotenv) {
    dotenv.config({ path: path.join(__dirname, '../backend/.env') });
}

async function initDatabase() {
    console.log('Testing MySQL Connection with config:', {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        database: process.env.DB_NAME || 'oceanhub'
    });

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        console.log('✅ Connected to MySQL server successfully.');

        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'oceanhub'}\`;`);
        await connection.query(`USE \`${process.env.DB_NAME || 'oceanhub'}\`;`);
        console.log('✅ Database created/selected.');

        const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        const schemaStatements = schemaSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
        for (const st of schemaStatements) {
            await connection.query(st);
        }
        console.log('✅ Schema tables verified/created.');

        const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
        const seedStatements = seedSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
        for (const st of seedStatements) {
            await connection.query(st);
        }
        console.log('✅ Seed data imported successfully.');

        await connection.end();
        console.log('🎉 MySQL setup completed.');
        return true;
    } catch (err) {
        console.warn('⚠️ MySQL notice:', err.message);
        console.log('Backend will continue serving fallback dataset mode automatically if MySQL service is not running.');
        return false;
    }
}

initDatabase();
