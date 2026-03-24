// AirGuard AI Main JavaScript
// Common utilities and initialization

document.addEventListener('DOMContentLoaded', function() {
    // Common initializations
    initTooltips();
    initTheme();
});

// Initialize dashboard charts and data fetching
async function initDashboard() {
    // Load air quality data
    try {
        const response = await fetch('/api/airquality');
        const data = await response.json();
        updateDashboardData(data);
        initCharts(data);
    } catch (error) {
        console.error('Failed to load air quality data:', error);
        // Use mock data
        initCharts(window.data || {});
    }
}

function updateDashboardData(data) {
    // Update UI with real data
    document.querySelectorAll('[data-aqi]').forEach(el => {
        el.textContent = data.aqi || '--';
    });
}

function initTooltips() {
    // Simple tooltip functionality
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(tooltip => {
        tooltip.addEventListener('mouseenter', function() {
            // Create tooltip element
            const tip = document.createElement('div');
            tip.className = 'absolute bg-black/90 text-white px-3 py-2 rounded-lg text-sm shadow-lg z-50 whitespace-nowrap';
            tip.textContent = this.dataset.tooltip;
            tip.style.left = '50%';
            tip.style.transform = 'translateX(-50%) translateY(-100%)';
            this.parentNode.appendChild(tip);
            
            // Position adjustment
            const rect = tip.getBoundingClientRect();
            if (rect.bottom < 0) {
                tip.style.transform = 'translateX(-50%) translateY(100%)';
            }
        });
        
        tooltip.addEventListener('mouseleave', function() {
            const tip = this.parentNode.querySelector('.absolute');
            if (tip) tip.remove();
        });
    });
}

function initTheme() {
    // Dark theme preferences
    if (localStorage.theme === 'light' || (!localStorage.theme && window.matchMedia('(prefers-color-scheme: light)').matches)) {
        document.documentElement.classList.remove('dark');
    } else {
        document.documentElement.classList.add('dark');
    }
}

function getLocation() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                pos => resolve({lat: pos.coords.latitude, lng: pos.coords.longitude}),
                () => reject('Location access denied')
            );
        } else {
            reject('Geolocation not supported');
        }
    });
}

// Loading animation utility
function showLoading(element) {
    element.innerHTML = '<div class="loading mx-auto"></div>';
}

function hideLoading(element, content) {
    element.innerHTML = content;
}

// API helper
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(endpoint, {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options
        });
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        return { error: true, message: error.message };
    }
}

