const { pool } = require('../config/db');

const fallbackFisheries = [
    { id: 1, region: "Arabian Sea Coast", species_name: "Yellowfin Tuna", scientific_name: "Thunnus albacares", depth_range: "20 - 250 m", catch_volume_tons: "4,850 Tons", status: "abundant", icon: "🐟" },
    { id: 2, region: "Arabian Sea Coast", species_name: "Indian Mackerel", scientific_name: "Rastrelliger kanagurta", depth_range: "10 - 80 m", catch_volume_tons: "3,420 Tons", status: "abundant", icon: "🐟" },
    { id: 3, region: "Bay of Bengal Shelf", species_name: "Skipjack Tuna", scientific_name: "Katsuwonus pelamis", depth_range: "0 - 200 m", catch_volume_tons: "2,980 Tons", status: "abundant", icon: "🐟" },
    { id: 4, region: "Bay of Bengal Shelf", species_name: "King Mackerel (Surmai)", scientific_name: "Scomberomorus commerson", depth_range: "15 - 120 m", catch_volume_tons: "1,450 Tons", status: "vulnerable", icon: "🐟" },
    { id: 5, region: "Lakshadweep Waters", species_name: "Giant Tiger Prawn", scientific_name: "Penaeus monodon", depth_range: "0 - 110 m", catch_volume_tons: "1,120 Tons", status: "abundant", icon: "🦐" },
    { id: 6, region: "Andaman Offshore", species_name: "Whale Shark", scientific_name: "Rhincodon typus", depth_range: "0 - 700 m", catch_volume_tons: "Protected (0 Tons)", status: "protected", icon: "🦈" }
];

const FisheriesModel = {
    async getAll(filters = {}) {
        const { search, status, region } = filters;
        try {
            let sql = 'SELECT * FROM fisheries WHERE 1=1';
            const params = [];

            if (search) {
                sql += ' AND (LOWER(species_name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(region) LIKE ?)';
                params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
            }

            if (status && status !== 'all') {
                sql += ' AND LOWER(status) = ?';
                params.push(status.toLowerCase());
            }

            if (region && region !== 'all') {
                sql += ' AND LOWER(region) LIKE ?';
                params.push(`%${region.toLowerCase()}%`);
            }

            sql += ' ORDER BY id ASC';

            const [rows] = await pool.query(sql, params);
            if (rows) {
                return { data: rows, source: 'database' };
            }
        } catch (err) {
            console.warn('[FisheriesModel] DB query failed, using fallback:', err.message);
        }

        let filtered = [...fallbackFisheries];
        if (search) {
            filtered = filtered.filter(f => 
                (f.species_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (f.scientific_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (f.region || '').toLowerCase().includes(search.toLowerCase())
            );
        }
        if (status && status !== 'all') {
            filtered = filtered.filter(f => (f.status || '').toLowerCase() === status.toLowerCase());
        }
        if (region && region !== 'all') {
            filtered = filtered.filter(f => (f.region || '').toLowerCase().includes(region.toLowerCase()));
        }

        return { data: filtered, source: 'fallback' };
    },

    async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM fisheries WHERE id = ?', [id]);
            if (rows && rows.length > 0) {
                return { data: rows[0], source: 'database' };
            }
        } catch (err) {
            console.warn(`[FisheriesModel] DB query failed for id ${id}:`, err.message);
        }
        const item = fallbackFisheries.find(f => f.id == id) || fallbackFisheries[0];
        return { data: item, source: 'fallback' };
    }
};

module.exports = FisheriesModel;
