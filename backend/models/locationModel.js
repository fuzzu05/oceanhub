const { pool } = require('../config/db');

const fallbackLocations = [
    { id: "ST-101", name: "Mumbai Ocean Station", type: "oceanic", lat: 19.0760, lng: 72.8777, temp: "27.4 °C", salinity: "34.8 PSU", depth: "120 m", species: 37, color: "#00B4D8" },
    { id: "ST-102", name: "Goa Coastal Marine Station", type: "oceanic", lat: 15.4909, lng: 73.8278, temp: "28.1 °C", salinity: "35.1 PSU", depth: "95 m", species: 42, color: "#00B4D8" },
    { id: "ST-103", name: "Kochi Marine & Estuary Station", type: "fisheries", lat: 9.9312, lng: 76.2673, temp: "28.7 °C", salinity: "35.0 PSU", depth: "110 m", species: 46, color: "#02C39A" },
    { id: "ST-104", name: "Chennai Port Deep Station", type: "oceanic", lat: 13.0827, lng: 80.2707, temp: "29.2 °C", salinity: "34.6 PSU", depth: "150 m", species: 51, color: "#00B4D8" },
    { id: "ST-105", name: "Visakhapatnam Shelf Buoy", type: "fisheries", lat: 17.6868, lng: 83.2185, temp: "28.5 °C", salinity: "34.2 PSU", depth: "140 m", species: 39, color: "#02C39A" },
    { id: "ST-106", name: "Lakshadweep Coral Sanctuary", type: "biodiversity", lat: 10.5667, lng: 72.6417, temp: "29.6 °C", salinity: "35.5 PSU", depth: "25 m", species: 84, color: "#7209B7" },
    { id: "ST-107", name: "Port Blair Trench Station", type: "biodiversity", lat: 11.6233, lng: 92.7264, temp: "28.9 °C", salinity: "34.9 PSU", depth: "320 m", species: 76, color: "#7209B7" }
];

const LocationModel = {
    async getAll(filters = {}) {
        const { type, search } = filters;
        try {
            let sql = 'SELECT * FROM ocean_locations WHERE 1=1';
            const params = [];

            if (type && type !== 'all') {
                sql += ' AND LOWER(type) = ?';
                params.push(type.toLowerCase());
            }

            if (search) {
                sql += ' AND (LOWER(name) LIKE ? OR LOWER(station_id) LIKE ?)';
                params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
            }

            sql += ' ORDER BY id ASC';

            const [rows] = await pool.query(sql, params);
            if (rows) {
                const mapped = rows.map(r => ({
                    id: r.station_id,
                    name: r.name,
                    type: r.type,
                    lat: parseFloat(r.latitude),
                    lng: parseFloat(r.longitude),
                    temp: `${r.temperature} °C`,
                    salinity: `${r.salinity} PSU`,
                    depth: r.depth,
                    species: r.species_count,
                    color: r.color
                }));
                return { data: mapped, source: 'database' };
            }
        } catch (err) {
            console.warn('[LocationModel] DB query failed, using fallback:', err.message);
        }

        let filtered = [...fallbackLocations];
        if (type && type !== 'all') {
            filtered = filtered.filter(l => (l.type || '').toLowerCase() === type.toLowerCase());
        }
        if (search) {
            filtered = filtered.filter(l => 
                (l.name || '').toLowerCase().includes(search.toLowerCase()) ||
                (l.id || '').toLowerCase().includes(search.toLowerCase())
            );
        }
        return { data: filtered, source: 'fallback' };
    },

    async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM ocean_locations WHERE id = ? OR station_id = ?', [id, id]);
            if (rows && rows.length > 0) {
                const r = rows[0];
                const mapped = {
                    id: r.station_id,
                    name: r.name,
                    type: r.type,
                    lat: parseFloat(r.latitude),
                    lng: parseFloat(r.longitude),
                    temp: `${r.temperature} °C`,
                    salinity: `${r.salinity} PSU`,
                    depth: r.depth,
                    species: r.species_count,
                    color: r.color
                };
                return { data: mapped, source: 'database' };
            }
        } catch (err) {
            console.warn(`[LocationModel] DB query failed for id ${id}:`, err.message);
        }
        const item = fallbackLocations.find(l => l.id === id || l.id === `ST-${id}`) || fallbackLocations[0];
        return { data: item, source: 'fallback' };
    }
};

module.exports = LocationModel;
