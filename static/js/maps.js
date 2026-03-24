// Maps.js - Google Maps / Leaflet integration

let map, heatmap;

function initMap() {
    const apiKey = document.getElementById('mapsApiKey').value;
    if (!apiKey) {
        alert('Please enter Google Maps API Key');
        return;
    }

    // Try Google Maps first
    try {
        initGoogleMap(apiKey);
    } catch (e) {
        console.log('Google Maps failed, trying Leaflet');
        initLeafletMap();
    }
}

function initGoogleMap(apiKey) {
    const myLatlng = {lat: 37.7749, lng: -122.4194}; // Default SF
    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 12,
        center: myLatlng,
        mapTypeId: 'hybrid',
        styles: [
            {
                featureType: "all",
                elementType: "geometry",
                stylers: [{ lightness: -30 }]
            },
            {
                featureType: "road",
                elementType: "geometry",
                stylers: [{ hue: "#00ffe6" }, { saturation: -50 }]
            }
        ]
    });

    // Add heatmap
    const heatmapData = generateHeatmapData();
    heatmap = new google.maps.visualization.HeatmapLayer({
        data: heatmapData,
        dissipating: true,
        map: map,
        radius: 25,
        opacity: 0.6,
        gradient: [
            'rgba(0, 255, 0, 0)',    // green
            'rgba(0, 255, 0, 1)',
            'rgba(255, 255, 0, 1)',  // yellow
            'rgba(255, 0, 0, 1)',    // red
            'rgba(200, 0, 0, 1)'     // dark red
        ]
    });

    // Add markers
    addPollutionMarkers();
    
    // Get user location
    getLocation().then(pos => {
        new google.maps.Marker({
            position: {lat: pos.lat, lng: pos.lng},
            map: map,
            icon: {
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                    <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="15" cy="15" r="12" fill="#3b82f6" stroke="#ffffff" stroke-width="3"/>
                        <circle cx="15" cy="15" r="6" fill="#ffffff"/>
                    </svg>
                `),
                scaledSize: new google.maps.Size(30, 30)
            },
            title: 'Your Location'
        });
        map.setCenter({lat: pos.lat, lng: pos.lng});
    }).catch(() => {});
}

function generateHeatmapData() {
    const data = [];
    for (let i = 0; i < 100; i++) {
        data.push({
            location: new google.maps.LatLng(
                37.7749 + (Math.random() - 0.5) * 0.05,
                -122.4194 + (Math.random() - 0.5) * 0.05
            ),
            weight: Math.random() * 100 + 50
        });
    }
    return data;
}

function addPollutionMarkers() {
    const hotspots = [
        {lat: 37.7749, lng: -122.4194, name: 'Downtown', aqi: 180, color: 'red'},
        {lat: 37.7850, lng: -122.4050, name: 'Mission', aqi: 145, color: 'orange'},
        {lat: 37.7600, lng: -122.4300, name: 'Sunset', aqi: 92, color: 'yellow'}
    ];

    hotspots.forEach(hotspot => {
        new google.maps.Marker({
            position: {lat: hotspot.lat, lng: hotspot.lng},
            map: map,
            icon: getMarkerIcon(hotspot.color),
            title: `${hotspot.name}: AQI ${hotspot.aqi}`
        });
    });
}

function getMarkerIcon(color) {
    const colors = {
        red: '#ef4444',
        orange: '#f97316',
        yellow: '#eab308'
    };
    return {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="18" fill="${colors[color] || '#10b981'}" stroke="#ffffff" stroke-width="4"/>
                <text x="20" y="25" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${color === 'red' ? '!' : '?'}</text>
            </svg>
        `)}`,
        scaledSize: new google.maps.Size(40, 40)
    };
}

function initLeafletMap() {
    // Fallback Leaflet map
    map = L.map('map').setView([37.7749, -122.4194], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    
    // Add heatmap plugin if available
    // Note: Would need leaflet.heat plugin CDN for production
}

