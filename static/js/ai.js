// AI Chat - Gemini integration

let geminiApiKey = '';
let conversationHistory = [];

function setupGemini() {
    geminiApiKey = document.getElementById('geminiApiKey').value.trim();
    if (!geminiApiKey) {
        alert('Please enter Gemini API Key');
        return;
    }
    document.getElementById('chat-container').classList.remove('opacity-50');
    addMessage('AI connected! Ask away about air quality.', 'ai');
    loadCurrentContext();
}

function sendMessage() {
    const input = document.getElementById('message-input');
    const message = input.value.trim();
    if (!message || !geminiApiKey) return;

    addMessage(message, 'user');
    input.value = '';
    showTyping();

    // Send to backend /api/chat
    fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
    })
    .then(response => response.json())
    .then(data => {
        hideTyping();
        if (data.error) {
            addMessage('Error: ' + data.error, 'error');
        } else {
            addMessage(data.response, 'ai');
        }
    })
    .catch(error => {
        hideTyping();
        addMessage('Connection error. Check API key.', 'error');
    });
}

function quickQuestion(question) {
    document.getElementById('message-input').value = question;
    sendMessage();
}

function addMessage(text, type) {
    const messages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `p-6 rounded-3xl shadow-lg max-w-3xl ${getMessageClass(type)} animate-fade-in-up chat-message`;
    
    if (type === 'user') {
        messageDiv.innerHTML = `<div class="flex justify-end"><div class="bg-gradient-to-r from-blue-500 to-indigo-500 max-w-2xl">${text}</div></div>`;
    } else if (type === 'ai') {
        messageDiv.innerHTML = `<div class="flex"><div class="bg-gradient-to-r from-purple-500 to-pink-500 max-w-2xl"><i class="fas fa-robot mr-3 ml-2"></i>${text}</div></div>`;
    } else {
        messageDiv.innerHTML = `<div class="bg-red-500/20 border border-red-400/50 flex items-center"><i class="fas fa-exclamation-triangle mr-3 text-red-400"></i>${text}</div>`;
    }
    
    messages.appendChild(messageDiv);
    messages.scrollTop = messages.scrollHeight;
    conversationHistory.push({ role: type, content: text });
}

function getMessageClass(type) {
    const classes = {
        user: 'bg-blue-500/20 border border-blue-400/30 ml-auto',
        ai: 'bg-purple-500/20 border border-purple-400/30 mr-auto',
        error: 'bg-red-500/20 border border-red-400/30 mx-auto'
    };
    return classes[type] || '';
}

function showTyping() {
    const messages = document.getElementById('chat-messages');
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.className = 'flex items-center p-6 bg-purple-500/10 border border-purple-400/30 rounded-3xl mr-auto max-w-2xl';
    typingDiv.innerHTML = '<i class="fas fa-robot mr-3 text-purple-400"></i><div class="flex space-x-1"><div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div><div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div><div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div></div>';
    messages.appendChild(typingDiv);
    messages.scrollTop = messages.scrollHeight;
}

function hideTyping() {
    const typing = document.getElementById('typing-indicator');
    if (typing) typing.remove();
}

function loadCurrentContext() {
    fetch('/api/airquality')
    .then(res => res.json())
    .then(data => {
        document.querySelector('#context-info p').innerHTML = `AQI: <span class="font-bold text-2xl text-green-400">${data.aqi}</span>`;
        const risks = ['Low', 'Moderate', 'High', 'Critical'];
        document.getElementById('risk-level').textContent = risks[Math.floor(data.aqi / 75)] || 'Unknown';
    });
}

// Enter to send
document.getElementById('message-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') sendMessage();
});

