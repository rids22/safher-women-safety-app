document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('ride-container');
    if (!container) return;

    const rideId = container.dataset.rideId;
    const btnSos = document.getElementById('btn-sos');
    const btnDeviation = document.getElementById('btn-trigger-deviation');
    const progressBar = document.getElementById('ride-progress');
    const timeElapsed = document.getElementById('time-elapsed');
    const coordsDisplay = document.getElementById('coords-display');
    const statusBadge = document.getElementById('ride-status');
    const btnEndRide = document.getElementById('btn-end-ride');
    
    const btnFakeCall = document.getElementById('btn-fake-call');
    
    let currentLat = 0;
    let currentLng = 0;
    let trackingInterval;
    
    if (btnFakeCall) {
        btnFakeCall.addEventListener('click', () => {
            showToast('Fake call initiated...', 'success');
            setTimeout(() => {
                Swal.fire({
                    title: 'Incoming Call...',
                    text: 'Dad',
                    imageUrl: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
                    imageWidth: 80,
                    imageHeight: 80,
                    showCancelButton: true,
                    confirmButtonText: '<i class="fa-solid fa-phone"></i> Answer',
                    cancelButtonText: '<i class="fa-solid fa-phone-slash"></i> Decline',
                    confirmButtonColor: '#10b981',
                    cancelButtonColor: '#ef4444',
                    background: '#1e293b',
                    color: '#f8fafc',
                    timer: 15000,
                    timerProgressBar: true
                }).then((result) => {
                    if (result.isConfirmed) {
                        showToast('Call connected. (Play audio loop here)', 'success');
                    }
                });
            }, 3000); // Rings after 3 seconds
        });
    }
    
    // Initialize Leaflet Map
    let map;
    let marker;
    let isMapInitialized = false;

    function initMap(lat, lng) {
        map = L.map('tracking-map').setView([lat, lng], 14);
        
        // Use a dark theme map tileset suitable for the SafHer aesthetic
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors',
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(map);

        // Custom car/driver icon
        const driverIcon = L.divIcon({
            html: '<div style="background: var(--primary); width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(139, 92, 246, 0.8);"></div>',
            className: '',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        marker = L.marker([lat, lng], {icon: driverIcon}).addTo(map);
        isMapInitialized = true;
    }

    // Fetch location updates every 5 seconds
    const updateLocation = async () => {
        try {
            const res = await axios.get(`/api/ride/${rideId}/location`);
            const data = res.data;
            
            currentLat = data.lat;
            currentLng = data.lng;
            
            if (!isMapInitialized) {
                initMap(currentLat, currentLng);
            } else {
                marker.setLatLng([currentLat, currentLng]);
                map.panTo([currentLat, currentLng]);
            }

            coordsDisplay.textContent = `LAT: ${data.lat.toFixed(5)} | LNG: ${data.lng.toFixed(5)}`;
            progressBar.style.width = `${data.progress}%`;
            timeElapsed.textContent = data.elapsed;
            
            // Update status
            if (data.status === 'completed') {
                statusBadge.textContent = 'Completed';
                statusBadge.className = 'badge badge-success';
                clearInterval(trackingInterval);
                btnEndRide.style.display = 'block';
            } else if (data.status === 'ongoing') {
                statusBadge.textContent = 'Ongoing';
                statusBadge.className = 'badge badge-primary';
            }
            
            if (data.deviation) {
                document.getElementById('deviation-panel').style.borderLeftColor = 'var(--danger)';
            }
            
        } catch (err) {
            console.error("Failed to update location", err);
        }
    };

    // Initial call
    updateLocation();
    // Start polling
    trackingInterval = setInterval(updateLocation, 5000);

    // SOS Logic with SweetAlert2
    btnSos.addEventListener('click', async () => {
        const result = await Swal.fire({
            title: 'Trigger SOS?',
            text: "This will instantly alert all your emergency contacts with your live location.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#334155',
            confirmButtonText: 'Yes, trigger SOS!',
            background: '#1e293b',
            color: '#f8fafc'
        });

        if (!result.isConfirmed) return;
        
        btnSos.disabled = true;
        btnSos.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
        
        try {
            const res = await axios.post('/api/sos', {
                ride_id: rideId,
                lat: currentLat,
                lng: currentLng
            });
            
            if (res.data.success) {
                showToast(res.data.message, 'success');
                btnSos.innerHTML = '<i class="fa-solid fa-check"></i> SOS Sent';
                btnSos.classList.remove('pulse-animation');
            }
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: 'Failed to send SOS over network. Please call emergency services directly.',
                icon: 'error',
                background: '#1e293b',
                color: '#f8fafc'
            });
            btnSos.disabled = false;
            btnSos.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> SOS';
        }
    });

    // Test Deviation Logic
    if (btnDeviation) {
        btnDeviation.addEventListener('click', async () => {
            btnDeviation.disabled = true;
            try {
                const res = await axios.post(`/api/ride/${rideId}/deviation`);
                if (res.data.success) {
                    document.getElementById('deviation-msg').style.display = 'block';
                    showToast('Route Deviation Simulated', 'error');
                }
            } catch (err) {
                showToast('Error simulating deviation', 'error');
                btnDeviation.disabled = false;
            }
        });
    }
    
    // Complete Ride Logic
    if (btnEndRide) {
        btnEndRide.addEventListener('click', async () => {
            try {
                await axios.post(`/api/ride/${rideId}/complete`);
                showToast('Ride Completed', 'success');
                setTimeout(() => window.location.href = '/dashboard', 1000);
            } catch (err) {
                showToast('Error completing ride', 'error');
            }
        });
    }
});
