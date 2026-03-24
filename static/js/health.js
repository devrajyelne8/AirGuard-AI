// Health Impact Detector - Pulse detection using webcam PPG

let pulseStream = null;
let pulseAnalyzer = null;
let isAnalyzing = false;
let pulseRate = 0;
let beats = [];
let lastBeatTime = 0;

function startPulseDetection() {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        .then(stream => {
            const video = document.getElementById('pulseVideo');
            video.srcObject = stream;
            pulseStream = stream;
            
            document.getElementById('detection-area').classList.remove('hidden');
            startAnalysis();
            
            // Update AQI context
            updateAQIContext();
        })
        .catch(err => {
            alert('Camera access denied. Try manual input.');
            manualPulseInput();
        });
}

function startAnalysis() {
    const video = document.getElementById('pulseVideo');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 150;
    canvas.height = 150;
    
    const pulseCanvas = document.getElementById('pulse-canvas');
    const pulseCtx = pulseCanvas.getContext('2d');
    pulseCanvas.width = pulseCanvas.offsetWidth;
    pulseCanvas.height = 200;
    
    pulseAnalyzer = () => {
        if (!isAnalyzing) return;
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const avgRed = calculateAverageRed(imageData);
        
        // Simple PPG - detect pulse from red channel variation
        detectBeat(avgRed);
        drawPulseWave(pulseCtx, avgRed);
        
        requestAnimationFrame(pulseAnalyzer);
    };
    
    pulseAnalyzer();
}

function calculateAverageRed(imageData) {
    let sum = 0;
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        sum += data[i]; // Red channel
    }
    return sum / (data.length / 4);
}

function detectBeat(redValue) {
    const sensitivity = 2;
    const timeNow = Date.now();
    
    if (Math.abs(redValue - 200) > sensitivity && timeNow - lastBeatTime > 300) {
        beats.push(timeNow);
        
        // Keep last 10 beats for BPM calculation
        if (beats.length > 10) beats.shift();
        
        if (beats.length >= 2) {
            const bpm = (60 / ((beats[beats.length - 1] - beats[0]) / beats.length)) * 1000;
            pulseRate = Math.round(bpm);
            updatePulseDisplay();
        }
        
        lastBeatTime = timeNow;
    }
}

function drawPulseWave(ctx, redValue) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Waveform background
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    gradient.addColorStop(0, 'rgba(236, 72, 153, 0.3)');
    gradient.addColorStop(1, 'rgba(236, 72, 153, 0.05)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Draw waveform line
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    
    // Simple sine wave simulation + real data
    const time = Date.now() * 0.01;
    for (let x = 0; x < ctx.canvas.width; x += 2) {
        const y = ctx.canvas.height / 2 + Math.sin((x * 0.02) + time) * 30 * (pulseRate / 80);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function updatePulseDisplay() {
    document.getElementById('pulseRate').textContent = pulseRate || '--';
    const status = getPulseStatus(pulseRate);
    document.getElementById('pulseStatus').textContent = status.text;
    document.getElementById('pulseStatus').className = `text-xl mt-2 ${status.color}`;
}

function getPulseStatus(bpm) {
    if (bpm < 60) return { text: 'Low', color: 'text-blue-400' };
    if (bpm < 100) return { text: 'Normal', color: 'text-green-400' };
    if (bpm < 140) return { text: 'Elevated', color: 'text-orange-400' };
    return { text: 'High - Rest!', color: 'text-red-400' };
}

function updateAQIContext() {
    fetch('/api/airquality').then(res => res.json()).then(data => {
        document.querySelector('#aqi-context p').innerHTML = `AQI: <span class="font-bold text-2xl text-yellow-400">${data.aqi}</span>`;
        const risk = data.aqi > 150 ? 'High Risk' : data.aqi > 100 ? 'Moderate' : 'Low';
        document.getElementById('health-risk').textContent = risk;
        document.getElementById('assessment-score').textContent = Math.max(0, 100 - (data.aqi / 2) - (pulseRate > 100 ? 20 : 0));
        document.getElementById('risk-advice').textContent = data.aqi > 150 && pulseRate > 90 ? 'High strain detected - indoor recommended' : 'Good conditions';
        document.getElementById('results-section').classList.remove('hidden');
    });
}

function manualPulseInput() {
    document.getElementById('manual-modal').classList.remove('hidden');
}

function processManualPulse() {
    pulseRate = parseInt(document.getElementById('manual-pulse').value);
    if (pulseRate) {
        document.getElementById('detection-area').classList.remove('hidden');
        updatePulseDisplay();
        updateAQIContext();
        closeManualModal();
    }
}

function closeManualModal() {
    document.getElementById('manual-modal').classList.add('hidden');
}

function getAIHealthAdvice() {
    const context = `Pulse: ${pulseRate}bpm, AQI: current value`;
    fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: `Analyze health impact for ${pulseRate}bpm pulse with current air quality. Give recommendations.`})
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById('ai-advice-text').textContent = data.response;
        document.getElementById('ai-health-response').classList.remove('hidden');
    });
}

// Cleanup
window.addEventListener('beforeunload', () => {
    if (pulseStream) {
        pulseStream.getTracks().forEach(track => track.stop());
    }
});

