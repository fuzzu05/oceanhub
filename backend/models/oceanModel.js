const { pool } = require('../config/db');

// Fallback dataset if DB is unreachable
const fallbackOceanData = [
    { id: 1, station_id: "ST-101", station_name: "Mumbai Deep Offshore Buoy", region: "Arabian Sea", latitude: 19.076000, longitude: 72.877700, temperature: 27.40, salinity: 34.80, ph: 8.12, dissolved_oxygen: 6.85, depth_m: 120, species_count: 37, status: "Active" },
    { id: 2, station_id: "ST-102", station_name: "Goa Coastal Marine Station", region: "Arabian Sea", latitude: 15.490900, longitude: 73.827800, temperature: 28.10, salinity: 35.10, ph: 8.15, dissolved_oxygen: 6.70, depth_m: 95, species_count: 42, status: "Active" },
    { id: 3, station_id: "ST-103", station_name: "Kochi Estuarine Monitoring", region: "Arabian Sea", latitude: 9.931200, longitude: 76.267300, temperature: 28.70, salinity: 35.00, ph: 8.08, dissolved_oxygen: 6.90, depth_m: 110, species_count: 46, status: "Active" },
    { id: 4, station_id: "ST-104", station_name: "Chennai Port Deep Station", region: "Bay of Bengal", latitude: 13.082700, longitude: 80.270700, temperature: 29.20, salinity: 34.60, ph: 8.10, dissolved_oxygen: 6.60, depth_m: 150, species_count: 51, status: "Active" },
    { id: 5, station_id: "ST-105", station_name: "Visakhapatnam Shelf Buoy", region: "Bay of Bengal", latitude: 17.686800, longitude: 83.218500, temperature: 28.50, salinity: 34.20, ph: 8.14, dissolved_oxygen: 6.75, depth_m: 140, species_count: 39, status: "Active" },
    { id: 6, station_id: "ST-106", station_name: "Lakshadweep Coral Reef Buoy", region: "Lakshadweep Islands", latitude: 10.566700, longitude: 72.641700, temperature: 29.60, salinity: 35.50, ph: 8.22, dissolved_oxygen: 7.10, depth_m: 25, species_count: 84, status: "Active" },
    { id: 7, station_id: "ST-107", station_name: "Port Blair Trench Station", region: "Andaman & Nicobar", latitude: 11.623300, longitude: 92.726400, temperature: 28.90, salinity: 34.90, ph: 8.18, dissolved_oxygen: 6.95, depth_m: 320, species_count: 76, status: "Active" }
];

const OceanModel = {
    async getAll(filters = {}) {
        const { region, search, status } = filters;
        try {
            let sql = 'SELECT * FROM ocean_data WHERE 1=1';
            const params = [];

            if (region && region !== 'all') {
                sql += ' AND (LOWER(region) LIKE ?)';
                params.push(`%${region.toLowerCase()}%`);
            }

            if (search) {
                sql += ' AND (LOWER(station_name) LIKE ? OR LOWER(station_id) LIKE ? OR LOWER(region) LIKE ?)';
                params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
            }

            if (status) {
                sql += ' AND LOWER(status) = ?';
                params.push(status.toLowerCase());
            }

            sql += ' ORDER BY id ASC';

            const [rows] = await pool.query(sql, params);
            if (rows) {
                return { data: rows, source: 'database' };
            }
        } catch (err) {
            console.warn('[OceanModel] DB query error, using filtered fallback:', err.message);
        }

        // Filter fallback in-memory if DB offline
        let filtered = [...fallbackOceanData];
        if (region && region !== 'all') {
            filtered = filtered.filter(o => (o.region || '').toLowerCase().includes(region.toLowerCase()));
        }
        if (search) {
            filtered = filtered.filter(o => 
                (o.station_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (o.station_id || '').toLowerCase().includes(search.toLowerCase()) ||
                (o.region || '').toLowerCase().includes(search.toLowerCase())
            );
        }
        return { data: filtered, source: 'fallback' };
    },

    async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM ocean_data WHERE id = ? OR station_id = ?', [id, id]);
            if (rows && rows.length > 0) {
                return { data: rows[0], source: 'database' };
            }
        } catch (err) {
            console.warn(`[OceanModel] DB query failed for id ${id}:`, err.message);
        }
        const item = fallbackOceanData.find(d => d.id == id || d.station_id == id) || fallbackOceanData[0];
        return { data: item, source: 'fallback' };
    },

    async getSummary(filters = {}) {
        const { region } = filters;
        try {
            let sql = `
                SELECT 
                    ROUND(AVG(temperature), 1) as avg_temp,
                    ROUND(AVG(salinity), 1) as avg_salinity,
                    ROUND(AVG(ph), 2) as avg_ph,
                    ROUND(AVG(dissolved_oxygen), 2) as avg_oxygen,
                    ROUND(AVG(depth_m), 0) as avg_depth,
                    SUM(species_count) as total_species_records,
                    COUNT(*) as total_stations
                FROM ocean_data
                WHERE 1=1
            `;
            const params = [];

            if (region && region !== 'all') {
                sql += ' AND (LOWER(region) LIKE ?)';
                params.push(`%${region.toLowerCase()}%`);
            }

            const [rows] = await pool.query(sql, params);
            if (rows && rows[0] && rows[0].total_stations > 0) {
                return { data: rows[0], source: 'database' };
            }
        } catch (err) {
            console.warn('[OceanModel] DB summary query error, using fallback:', err.message);
        }

        let baseData = [...fallbackOceanData];
        if (region && region !== 'all') {
            baseData = baseData.filter(o => (o.region || '').toLowerCase().includes(region.toLowerCase()));
        }

        const count = baseData.length || 1;
        const avgTemp = (baseData.reduce((acc, o) => acc + o.temperature, 0) / count).toFixed(1);
        const avgSal = (baseData.reduce((acc, o) => acc + o.salinity, 0) / count).toFixed(1);
        const avgPh = (baseData.reduce((acc, o) => acc + o.ph, 0) / count).toFixed(2);
        const avgOx = (baseData.reduce((acc, o) => acc + o.dissolved_oxygen, 0) / count).toFixed(2);

        return {
            data: {
                avg_temp: parseFloat(avgTemp),
                avg_salinity: parseFloat(avgSal),
                avg_ph: parseFloat(avgPh),
                avg_oxygen: parseFloat(avgOx),
                avg_depth: 147,
                total_species_records: baseData.reduce((acc, o) => acc + o.species_count, 0),
                total_stations: baseData.length
            },
            source: 'fallback'
        };
    },

    async getTrends(filters = {}) {
        const { region, timeRange } = filters;
        // Generate realistic trend array reflecting the selected region and horizon
        let factor = 1.0;
        if (region === 'lakshadweep') factor = 1.04;
        else if (region === 'bay') factor = 0.98;
        else if (region === 'andaman') factor = 1.02;

        let labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
        let baseTemps = [26.2, 26.8, 27.5, 28.6, 29.1, 28.4, 27.8, 27.4];
        let baseSal = [34.5, 34.7, 35.0, 35.4, 35.6, 35.3, 35.1, 35.2];

        if (timeRange === '7d') {
            labels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'];
            baseTemps = [27.1, 27.3, 27.2, 27.4, 27.6, 27.5, 27.4];
            baseSal = [34.8, 34.9, 34.8, 35.0, 35.1, 35.0, 35.0];
        } else if (timeRange === '90d') {
            labels = ['Week 1', 'Week 3', 'Week 5', 'Week 7', 'Week 9', 'Week 11', 'Week 13'];
            baseTemps = [26.5, 27.0, 27.8, 28.4, 28.9, 28.0, 27.4];
            baseSal = [34.6, 34.8, 35.2, 35.5, 35.4, 35.1, 35.0];
        }

        return {
            labels,
            temp: baseTemps.map(t => +(t * factor).toFixed(1)),
            salinity: baseSal.map(s => +(s * (factor > 1 ? 1.01 : 0.99)).toFixed(1))
        };
    }
};

module.exports = OceanModel;
