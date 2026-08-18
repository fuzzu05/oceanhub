/**
 * Ocean Insight - Ecosystem Simulator Script
 * Smart India Hackathon Prototype
 */

function updateEcosystemSim() {
    const tempRise = parseFloat(document.getElementById('tempRiseSlider').value);
    const phDrop = parseFloat(document.getElementById('phDropSlider').value);

    document.getElementById('tempRiseVal').innerText = `+${tempRise.toFixed(1)} °C`;
    document.getElementById('phDropVal').innerText = `-${phDrop.toFixed(2)} pH`;

    // Bleaching calculation
    const bleaching = Math.min(100, Math.round((tempRise / 4.0) * 80 + (phDrop / 0.5) * 20));
    // Biomass decline calculation
    const biomass = Math.min(60, Math.round((tempRise / 4.0) * 35 + (phDrop / 0.5) * 25));

    document.getElementById('bleachingResult').innerText = `${bleaching} % Risk`;
    document.getElementById('biomassResult').innerText = `-${biomass} % Decline`;
}

document.addEventListener('DOMContentLoaded', () => {
    updateEcosystemSim();
});
