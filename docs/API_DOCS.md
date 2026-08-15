# OceanHub Backend API Documentation

Welcome to the OceanHub API! This API serves real-time oceanographic data, biodiversity metrics, fisheries history, and AI-driven ecological insights based on a 125km global PostGIS grid.

## Base URL
**Local Development**: `http://localhost:5000`
**Production**: `[YOUR_RENDER_URL_HERE]`

---

## 1. Get Location Data
Fetches the unified ocean data and Gemini AI insights for the grid sector closest to the provided coordinates.

### Endpoint
`GET /api/location-data`

### Query Parameters
| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `lat` | Float | **Yes** | Latitude of the clicked map location (e.g., `18.9`). |
| `lng` | Float | **Yes** | Longitude of the clicked map location (e.g., `72.8`). |

### Example Request
```http
GET http://localhost:5000/api/location-data?lat=-10.5&lng=65.2
```

### Example Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "id": 4502,
    "region_name": "Ocean Sector -11.25,65.25",
    "center_lat": -11.25,
    "center_lng": 65.25,
    "radius_km": 125,
    "water_temp_celsius": 28.47,
    "wave_height_meters": 1.6,
    "salinity_ppt": 35,
    "marine_species": [
      {
        "count": 45,
        "common_name": "Yellowfin Tuna",
        "species_name": "Thunnus albacares"
      }
    ],
    "fisheries_data": [
      {
        "year": 2023,
        "total_catch_tons": 1000
      }
    ],
    "edna_samples": [],
    "last_updated": "2026-08-15T18:35:00.000Z",
    "ai_insights": "The warm water temperature of 28.47°C in this Indian Ocean sector provides an ideal habitat for the prevalent Yellowfin Tuna population. However, consistent monitoring is required as anomalous temperature spikes could alter their migration patterns."
  }
}
```

### Example Error Responses
**400 Bad Request** (Missing Parameters)
```json
{
  "error": "Latitude and longitude are required"
}
```

**404 Not Found** (No ocean data in radius, e.g., clicked deep inland)
```json
{
  "message": "No ocean data available."
}
```
