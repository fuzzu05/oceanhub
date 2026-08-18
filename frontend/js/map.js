/**
 * Ocean Insight - Interactive GIS Leaflet Map Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

let map;
let markerLayerGroup;
let currentLoadedStations = [];
let mapSearchTimeout;

document.addEventListener('DOMContentLoaded', () => {
    initOceanMap();
});

async function initOceanMap() {
    const mapElement = document.getElementById('oceanMap');
    if (!mapElement) return;

    // Center map around Indian Ocean (15.5937, 78.9629)
    map = L.map('oceanMap', {
        center: [15.5937, 78.9629],
        zoom: 5,
        zoomControl: true
    });

    // Clean Dark/Voyager styled OpenStreetMap tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    markerLayerGroup = L.layerGroup().addTo(map);

    await fetchAndRenderMapStations();
}

async function fetchAndRenderMapStations(params = {}) {
    if (!window.OceanApi) return;

    const { data: stations, source } = await window.OceanApi.getLocations(params);
    currentLoadedStations = stations || [];
    console.log(`[GIS Map Engine] Loaded ${currentLoadedStations.length} GIS station locations from source: ${source} (params: ${JSON.stringify(params)})`);
    renderMapMarkers(currentLoadedStations);
}

function renderMapMarkers(stations) {
    if (!markerLayerGroup) return;
    markerLayerGroup.clearLayers();

    stations.forEach(st => {
        const lat = parseFloat(st.lat || st.latitude);
        const lng = parseFloat(st.lng || st.longitude);
        if (isNaN(lat) || isNaN(lng)) return;

        const color = st.color || '#00B4D8';
        const type = (st.type || 'oceanic').toUpperCase();
        const id = st.id || st.station_id || 'ST';
        const name = st.name || st.station_name || 'Station';
        const temp = st.temp || (st.temperature ? `${st.temperature} °C` : '27.4 °C');
        const salinity = st.salinity || (st.salinity ? `${st.salinity} PSU` : '35.0 PSU');
        const depth = st.depth || (st.depth_m ? `${st.depth_m} m` : '100 m');
        const species = st.species || st.species_count || 40;

        // Circle Marker
        const marker = L.circleMarker([lat, lng], {
            radius: 9,
            fillColor: color,
            color: '#FFFFFF',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.85
        });

        // Rich Tooltip Popup Content
        const popupContent = `
            <div style="padding: 6px; font-family: 'Inter', sans-serif;">
                <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--ocean-cyan, #00B4D8); font-weight: 700; margin-bottom: 3px;">${id} • ${type}</div>
                <h4 style="font-size: 1.05rem; margin-bottom: 8px; color: #061E29;">${name}</h4>
                <div style="font-size: 0.86rem; display: flex; flex-direction: column; gap: 4px; color: #334E68;">
                    <div>🌡️ <strong>Temp:</strong> ${temp}</div>
                    <div>🧂 <strong>Salinity:</strong> ${salinity}</div>
                    <div>🌊 <strong>Depth:</strong> ${depth}</div>
                    <div>🐟 <strong>Species Count:</strong> ${species} recorded</div>
                </div>
                <div style="margin-top: 10px; text-align: right;">
                    <a href="dashboard.html" style="font-size: 0.82rem; font-weight: 600; color: #0077B6;">Inspect Telemetry →</a>
                </div>
            </div>
        `;

        marker.bindPopup(popupContent);
        markerLayerGroup.addLayer(marker);
    });
}

// Live Filter Request to Backend
async function applyMapFilters() {
    const typeFilter = document.getElementById('mapDataType')?.value || 'all';
    const paramFilter = document.getElementById('mapParameter')?.value || 'all';
    const searchInput = document.getElementById('mapSearchInput')?.value.trim() || '';

    await fetchAndRenderMapStations({
        type: typeFilter,
        param: paramFilter,
        search: searchInput
    });
}

// Live Search Request to Backend
function searchMapLocation() {
    clearTimeout(mapSearchTimeout);
    mapSearchTimeout = setTimeout(async () => {
        const typeFilter = document.getElementById('mapDataType')?.value || 'all';
        const query = document.getElementById('mapSearchInput')?.value.trim() || '';

        await fetchAndRenderMapStations({
            type: typeFilter,
            search: query
        });

        if (currentLoadedStations.length === 1 && map) {
            const lat = parseFloat(currentLoadedStations[0].lat || currentLoadedStations[0].latitude);
            const lng = parseFloat(currentLoadedStations[0].lng || currentLoadedStations[0].longitude);
            if (!isNaN(lat) && !isNaN(lng)) {
                map.setView([lat, lng], 8);
            }
        }
    }, 250);
}

async function resetMapZoom() {
    if (map) {
        map.setView([15.5937, 78.9629], 5);
        const searchInput = document.getElementById('mapSearchInput');
        const typeSelect = document.getElementById('mapDataType');
        const paramSelect = document.getElementById('mapParameter');
        if (searchInput) searchInput.value = '';
        if (typeSelect) typeSelect.value = 'all';
        if (paramSelect) paramSelect.value = 'all';
        await fetchAndRenderMapStations({});
    }
}