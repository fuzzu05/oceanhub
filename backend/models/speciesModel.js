const { pool } = require('../config/db');

const fallbackSpecies = [
    { id: 1, common_name: "Yellowfin Tuna", scientific_name: "Thunnus albacares", phylum: "Chordata", habitat_depth: "0 - 250 m", catch_volume_tons: "4,850 Tons", status: "abundant", red_list_status: "LC (Least Concern)", icon: "🐟" },
    { id: 2, common_name: "Hawksbill Sea Turtle", scientific_name: "Eretmochelys imbricata", phylum: "Chordata", habitat_depth: "0 - 50 m", catch_volume_tons: "Protected (0 Tons)", status: "protected", red_list_status: "CR (Critically Endangered)", icon: "🐢" },
    { id: 3, common_name: "Giant Squid", scientific_name: "Architeuthis dux", phylum: "Mollusca", habitat_depth: "300 - 1000 m", catch_volume_tons: "N/A", status: "vulnerable", red_list_status: "LC (Least Concern)", icon: "🦑" },
    { id: 4, common_name: "Staghorn Coral", scientific_name: "Acropora cervicornis", phylum: "Cnidaria", habitat_depth: "0 - 30 m", catch_volume_tons: "Protected (0 Tons)", status: "protected", red_list_status: "CR (Critically Endangered)", icon: "🪸" },
    { id: 5, common_name: "Whale Shark", scientific_name: "Rhincodon typus", phylum: "Chordata", habitat_depth: "0 - 700 m", catch_volume_tons: "Protected (0 Tons)", status: "protected", red_list_status: "EN (Endangered)", icon: "🦈" },
    { id: 6, common_name: "Indian Mackerel", scientific_name: "Rastrelliger kanagurta", phylum: "Chordata", habitat_depth: "10 - 80 m", catch_volume_tons: "3,420 Tons", status: "abundant", red_list_status: "LC (Least Concern)", icon: "🐟" }
];

const SpeciesModel = {
    async getAll(filters = {}) {
        const { search, phylum, status } = filters;
        try {
            let sql = 'SELECT * FROM species WHERE 1=1';
            const params = [];

            if (search) {
                sql += ' AND (LOWER(common_name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(phylum) LIKE ?)';
                params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
            }

            if (phylum && phylum !== 'all') {
                sql += ' AND LOWER(phylum) = ?';
                params.push(phylum.toLowerCase());
            }

            if (status && status !== 'all') {
                sql += ' AND LOWER(status) = ?';
                params.push(status.toLowerCase());
            }

            sql += ' ORDER BY id ASC';

            const [rows] = await pool.query(sql, params);
            if (rows) {
                return { data: rows, source: 'database' };
            }
        } catch (err) {
            console.warn('[SpeciesModel] DB query failed, using fallback:', err.message);
        }

        let filtered = [...fallbackSpecies];
        if (search) {
            filtered = filtered.filter(s => 
                (s.common_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (s.scientific_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (s.phylum || '').toLowerCase().includes(search.toLowerCase())
            );
        }
        if (phylum && phylum !== 'all') {
            filtered = filtered.filter(s => (s.phylum || '').toLowerCase() === phylum.toLowerCase());
        }
        if (status && status !== 'all') {
            filtered = filtered.filter(s => (s.status || '').toLowerCase() === status.toLowerCase());
        }

        return { data: filtered, source: 'fallback' };
    },

    async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM species WHERE id = ?', [id]);
            if (rows && rows.length > 0) {
                return { data: rows[0], source: 'database' };
            }
        } catch (err) {
            console.warn(`[SpeciesModel] DB query failed for id ${id}:`, err.message);
        }
        const item = fallbackSpecies.find(s => s.id == id) || fallbackSpecies[0];
        return { data: item, source: 'fallback' };
    }
};

module.exports = SpeciesModel;
