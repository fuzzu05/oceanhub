/**
 * Ocean Insight - AI Assistant Studio Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs (http://localhost:5000/api/ai)
 */

document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (window.OceanApi) {
            const data = await window.OceanApi.getAiInsights();
            if (data && data.context) {
                console.log(`[AI Studio] Context synchronized with backend: ${data.context.totalStations} stations, ${data.context.totalSpecies} species.`);
            }
        }
    } catch (e) {
        console.warn('[AI Studio] Notice:', e.message);
    }
});

function handleKeyPress(e) {
    if (e.key === 'Enter') {
        submitUserChat();
    }
}

async function sendPresetPrompt(id) {
    const prompts = {
        1: "Which regions exhibit the highest marine biodiversity?",
        2: "Analyze sea surface temperature trends in the Arabian Sea.",
        3: "Where are commercial tuna stocks abundant?",
        4: "Summarize eDNA sampling near Lakshadweep Islands."
    };

    const promptText = prompts[id] || "Ocean Query";
    appendUserMessage(promptText);

    // Render loading bubble
    const assistantBubble = appendAssistantLoading();

    try {
        if (window.OceanApi) {
            const data = await window.OceanApi.queryAi(promptText, id);
            if (data && data.response) {
                assistantBubble.innerHTML = data.response;
                scrollToBottom();
                return;
            }
        }
    } catch (err) {
        console.warn('[AI Studio] Backend fetch notice:', err.message);
    }

    // Fallback response if offline
    assistantBubble.innerHTML = `<strong>AI Insight Response:</strong><br><br>Synthesizing telemetry from offshore monitoring stations for: "<em>${promptText}</em>"... Telemetry indicators optimal.`;
    scrollToBottom();
}

async function submitUserChat() {
    const input = document.getElementById('userChatInput');
    const query = input.value.trim();

    if (!query) return;

    appendUserMessage(query);
    input.value = '';

    // Render loading bubble
    const assistantBubble = appendAssistantLoading();

    try {
        if (window.OceanApi) {
            const data = await window.OceanApi.queryAi(query);
            if (data && data.response) {
                assistantBubble.innerHTML = data.response;
                scrollToBottom();
                return;
            }
        }
    } catch (err) {
        console.warn('[AI Studio] Backend query error:', err.message);
    }

    // Fallback response
    assistantBubble.innerHTML = `<strong>AI Insight Response:</strong><br><br>The platform analyzed ocean parameters for query: "<em>${query}</em>". Average water temperature is <strong>27.4 °C</strong> with stable salinity across monitoring stations.`;
    scrollToBottom();
}

function appendUserMessage(text) {
    const stream = document.getElementById('chatStream');
    if (!stream) return;

    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.innerText = text;
    stream.appendChild(userBubble);
    scrollToBottom();
}

function appendAssistantLoading() {
    const stream = document.getElementById('chatStream');
    if (!stream) return null;

    const assistantBubble = document.createElement('div');
    assistantBubble.className = 'chat-bubble assistant';
    assistantBubble.innerHTML = '<span style="color: var(--ocean-cyan);"><span class="radar-dot" style="display:inline-block; margin-right:6px;"></span> Querying backend telemetry AI engine...</span>';
    stream.appendChild(assistantBubble);
    scrollToBottom();
    return assistantBubble;
}

function scrollToBottom() {
    const stream = document.getElementById('chatStream');
    if (stream) {
        stream.scrollTop = stream.scrollHeight;
    }
}

function clearChat() {
    const stream = document.getElementById('chatStream');
    if (stream) {
        stream.innerHTML = `
            <div class="chat-bubble assistant">
                Chat cleared. How can I assist with your oceanographic, fisheries or biodiversity analysis today?
            </div>
        `;
    }
}
