/**
 * OceanHub Centralized API Integration Service
 * Communicates with Node.js/Express Backend (http://localhost:5000/api)
 * Includes Resilient Error & Loading State Fallback for Local Development & Live Demo
 */

const API_BASE_URL = 'http://localhost:5000/api';

function buildQuery(params) {
    if (!params || typeof params !== 'object') return '';
    const keys = Object.keys(params).filter(k => params[k] !== undefined && params[k] !== null && params[k] !== '' && params[k] !== 'all');
    if (keys.length === 0) return '';
    const qs = keys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
    return `?${qs}`;
}

const OceanApi = {
    // Shared fetch handler with timeout and graceful fallback
    async fetchWithFallback(endpoint, fallbackData, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);

        try {
            const fetchOptions = {
                method: options.method || 'GET',
                signal: controller.signal,
                headers: { 
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    ...(options.headers || {})
                }
            };

            if (options.body) {
                fetchOptions.body = JSON.stringify(options.body);
            }

            const url = `${API_BASE_URL}${endpoint}`;
            const response = await fetch(url, fetchOptions);
            clearTimeout(timeoutId);

            if (response.ok) {
                const json = await response.json();
                if (json) {
                    if (json.data !== undefined) {
                        return { 
                            data: json.data, 
                            source: json.source || 'database',
                            isLive: json.source === 'database',
                            count: json.count
                        };
                    }
                    if (json.summary !== undefined) {
                        return { 
                            summary: json.summary, 
                            source: json.source || 'database',
                            isLive: json.source === 'database'
                        };
                    }
                    if (json.trends !== undefined) {
                        return {
                            trends: json.trends,
                            source: 'database',
                            isLive: true
                        };
                    }
                    if (json.response !== undefined || json.insights !== undefined) {
                        return json;
                    }
                    return json;
                }
            }
        } catch (error) {
            clearTimeout(timeoutId);
            console.warn(`[OceanApi Notice] Endpoint "${endpoint}" unreachable (${error.message}). Resilient fallback activated.`);
        }

        return { 
            data: fallbackData, 
            summary: fallbackData,
            source: 'fallback',
            isLive: false 
        };
    },

    // 1. Ocean Measurements, Summary & Trends
    async getOceanData(params = {}, fallback = []) {
        const qs = typeof params === 'object' && !Array.isArray(params) ? buildQuery(params) : '';
        const fb = Array.isArray(params) ? params : fallback;
        return this.fetchWithFallback(`/ocean${qs}`, fb);
    },

    async getOceanSummary(params = {}, fallback = null) {
        const qs = typeof params === 'object' && params !== null ? buildQuery(params) : '';
        const fb = params && !params.region && !params.timeRange ? params : fallback;
        return this.fetchWithFallback(`/ocean/summary${qs}`, fb);
    },

    async getOceanTrends(params = {}, fallback = null) {
        const qs = typeof params === 'object' ? buildQuery(params) : '';
        return this.fetchWithFallback(`/ocean/trends${qs}`, fallback);
    },

    async getOceanById(id, fallback = null) {
        return this.fetchWithFallback(`/ocean/${id}`, fallback);
    },

    // 2. Species Catalog
    async getSpecies(params = {}, fallback = []) {
        const qs = typeof params === 'object' && !Array.isArray(params) ? buildQuery(params) : '';
        const fb = Array.isArray(params) ? params : fallback;
        return this.fetchWithFallback(`/species${qs}`, fb);
    },

    async getSpeciesById(id, fallback = null) {
        return this.fetchWithFallback(`/species/${id}`, fallback);
    },

    // 3. Molecular Biodiversity & eDNA
    async getBiodiversity(params = {}, fallback = []) {
        const qs = typeof params === 'object' && !Array.isArray(params) ? buildQuery(params) : '';
        const fb = Array.isArray(params) ? params : fallback;
        return this.fetchWithFallback(`/biodiversity${qs}`, fb);
    },

    async getBiodiversityById(id, fallback = null) {
        return this.fetchWithFallback(`/biodiversity/${id}`, fallback);
    },

    // 4. Commercial Fisheries
    async getFisheries(params = {}, fallback = []) {
        const qs = typeof params === 'object' && !Array.isArray(params) ? buildQuery(params) : '';
        const fb = Array.isArray(params) ? params : fallback;
        return this.fetchWithFallback(`/fisheries${qs}`, fb);
    },

    async getFisheriesById(id, fallback = null) {
        return this.fetchWithFallback(`/fisheries/${id}`, fallback);
    },

    // 5. GIS Map Locations
    async getLocations(params = {}, fallback = []) {
        const qs = typeof params === 'object' && !Array.isArray(params) ? buildQuery(params) : '';
        const fb = Array.isArray(params) ? params : fallback;
        return this.fetchWithFallback(`/locations${qs}`, fb);
    },

    async getLocationById(id, fallback = null) {
        return this.fetchWithFallback(`/locations/${id}`, fallback);
    },

    // 6. AI Insights & Query Studio
    async queryAi(query, presetId = null) {
        try {
            const res = await fetch(`${API_BASE_URL}/ai/query`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ query, presetId })
            });
            if (res.ok) return await res.json();
        } catch (e) {
            console.warn('[OceanApi AI] Notice:', e.message);
        }
        return null;
    },

    async getAiInsights() {
        return this.fetchWithFallback('/ai/insights', null);
    },

    // 7. Health Check
    async checkHealth() {
        try {
            const res = await fetch(`${API_BASE_URL}/health`);
            if (res.ok) return await res.json();
        } catch (e) {
            return { status: 'offline', error: e.message };
        }
    }
};

window.OceanApi = OceanApi;
