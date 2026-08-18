const { pool } = require('../config/db');

const fallbackBiodiversity = [
    { id: 1, sample_id: "EDNA-8801", organism_name: "Hawksbill Sea Turtle", scientific_name: "Eretmochelys imbricata", location: "Lakshadweep Kavaratti Reef", depth: "15 m", confidence_match: "99.4 %", phylum_category: "Chordata" },
    { id: 2, sample_id: "EDNA-8802", organism_name: "Dugong (Sea Cow)", scientific_name: "Dugong dugon", location: "Gulf of Mannar Seagrass", depth: "8 m", confidence_match: "98.8 %", phylum_category: "Chordata" },
    { id: 3, sample_id: "EDNA-8803", organism_name: "Whale Shark", scientific_name: "Rhincodon typus", location: "Gujarat Coastal Waters", depth: "35 m", confidence_match: "99.1 %", phylum_category: "Chordata" },
    { id: 4, sample_id: "EDNA-8804", organism_name: "Staghorn Coral", scientific_name: "Acropora cervicornis", location: "Andaman Havelock Island", depth: "12 m", confidence_match: "99.7 %", phylum_category: "Cnidaria" },
    { id: 5, sample_id: "EDNA-8805", organism_name: "Giant Clam", scientific_name: "Tridacna gigas", location: "Minicoy Atoll", depth: "22 m", confidence_match: "97.9 %", phylum_category: "Mollusca" }
];

const BiodiversityModel = {
    async getAll(filters = {}) {
        const { search, location } = filters;
        try {
            let sql = 'SELECT * FROM biodiversity WHERE 1=1';
            const params = [];

            if (search) {
                sql += ' AND (LOWER(organism_name) LIKE ? OR LOWER(scientific_name) LIKE ? OR LOWER(location) LIKE ?)';
                params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
            }

            if (location) {
                sql += ' AND LOWER(location) LIKE ?';
                params.push(`%${location.toLowerCase()}%`);
            }

            sql += ' ORDER BY id ASC';

            const [rows] = await pool.query(sql, params);
            if (rows) {
                return { data: rows, source: 'database' };
            }
        } catch (err) {
            console.warn('[BiodiversityModel] DB query failed, using fallback:', err.message);
        }

        let filtered = [...fallbackBiodiversity];
        if (search) {
            filtered = filtered.filter(b => 
                (b.organism_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (b.scientific_name || '').toLowerCase().includes(search.toLowerCase()) ||
                (b.location || '').toLowerCase().includes(search.toLowerCase())
            );
        }
        if (location) {
            filtered = filtered.filter(b => (b.location || '').toLowerCase().includes(location.toLowerCase()));
        }

        return { data: filtered, source: 'fallback' };
    },

    async getById(id) {
        try {
            const [rows] = await pool.query('SELECT * FROM biodiversity WHERE id = ? OR sample_id = ?', [id, id]);
            if (rows && rows.length > 0) {
                return { data: rows[0], source: 'database' };
            }
        } catch (err) {
            console.warn(`[BiodiversityModel] DB query failed for id ${id}:`, err.message);
        }
        const item = fallbackBiodiversity.find(b => b.id == id || b.sample_id == id) || fallbackBiodiversity[0];
        return { data: item, source: 'fallback' };
    }
};

module.exports = BiodiversityModel;
