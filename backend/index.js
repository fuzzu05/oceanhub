const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { testConnection } = require('./config/db');

// Import Routes
const oceanRoutes = require('./routes/oceanRoutes');
const speciesRoutes = require('./routes/speciesRoutes');
const biodiversityRoutes = require('./routes/biodiversityRoutes');
const fisheriesRoutes = require('./routes/fisheriesRoutes');
const locationRoutes = require('./routes/locationRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// API Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        service: 'OceanHub REST API Service',
        timestamp: new Date().toISOString()
    });
});

// API Routes Mounting
app.use('/api/ocean', oceanRoutes);
app.use('/api/species', speciesRoutes);
app.use('/api/biodiversity', biodiversityRoutes);
app.use('/api/fisheries', fisheriesRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/ai', aiRoutes);

// Serve static frontend assets
app.use(express.static(path.join(__dirname, '../frontend')));

// Catch-all 404 Handler for undefined API routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Start Express Server
app.listen(PORT, async () => {
    console.log(`🌊 OceanHub Backend Server listening on http://localhost:${PORT}`);
    await testConnection();
});
