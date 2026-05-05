/* SafHer — book_ride.js */

let currentRideId = null;

// ─── Map Preview (Canvas) ─────────────────────────────────
const canvas = document.getElementById('mapCanvas');
const ctx    = canvas && canvas.getContext('2d');

function drawMap(pickup, dropoff) {
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background grid
  ctx.strokeStyle = '#1e2235';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Road network simulation
  ctx.strokeStyle = '#2a2f45';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  const roads = [
    [[0,80],[W,80]], [[0,160],[W,160]], [[0,H-60],[W,H-60]],
    [[80,0],[80,H]], [[200,0],[200,H]], [[320,0],[320,H]]
  ];
  roads.forEach(([s,e]) => {
    ctx.beginPath(); ctx.moveTo(...s); ctx.lineTo(...e); ctx.stroke();
  });

  // Route line
  const px = 60, py = 40, dx = W - 60, dy = H - 40;
  const cpx = W/2, cpy = 20;
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.shadowColor = 'rgba(99,102,241,0.6)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo(cpx, cpy, dx, dy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // Pickup dot
  ctx.fillStyle = '#22c55e';
  ctx.shadowColor = 'rgba(34,197,94,0.6)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Dropoff dot
  ctx.fillStyle = '#f43f5e';
  ctx.shadowColor = 'rgba(244,63,94,0.6)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(dx, dy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Labels
  ctx.fillStyle = '#9ca3b8';
  ctx.font = '12px DM Sans, sans-serif';
  ctx.fillText(pickup  ? pickup.split(',')[0].slice(0,18)  : 'Pickup',  px - 20, py - 14);
  ctx.fillText(dropoff ? dropoff.split(',')[0].slice(0,18) : 'Drop', dx - 20, dy + 20);
}

// Initial empty map
drawMap('', '');

// ─── Input Listeners ──────────────────────────────────────
['pickup','dropoff'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => updatePreview());
});

function updatePreview() {
  const p = document.getElementById('pickup').value;
  const d = document.getElementById('dropoff').value;
  drawMap(p, d);
  if (p && d && p !== d) showFareEstimate();
  else document.getElementById('fareEstimate').classList.add('hidden');
}

function showFareEstimate() {
  const dur  = Math.floor(Math.random() * 30) + 10;
  const fare = Math.floor(Math.random() * 270) + 80;
  document.getElementById('fareTime').textContent = `${dur}–${dur+8} min`;
  document.getElementById('fareCost').textContent = `₹${fare}–₹${fare+50}`;
  document.getElementById('fareEstimate').classList.remove('hidden');
}

// ─── Swap ──────────────────────────────────────────────────
function swapLocations() {
  const p = document.getElementById('pickup');
  const d = document.getElementById('dropoff');
  [p.value, d.value] = [d.value, p.value];
  updatePreview();
}

// ─── Current Location ─────────────────────────────────────
function useCurrentLocation(field) {
  const locations = [
    'Andheri Station','Bandra Kurla Complex','Dadar Station',
    'Juhu Beach','Powai Lake','Hiranandani Gardens'
  ];
  const loc = locations[Math.floor(Math.random() * locations.length)];
  document.getElementById(field).value = loc;
  updatePreview();
  showToast('Location set to ' + loc, 'info');
}

// ─── Book Ride ────────────────────────────────────────────
async function bookRide() {
  const pickup  = document.getElementById('pickup').value.trim();
  const dropoff = document.getElementById('dropoff').value.trim();

  if (!pickup || !dropoff) { showToast('Please enter pickup and drop locations.', 'warning'); return; }
  if (pickup === dropoff)  { showToast('Pickup and drop cannot be same.', 'warning'); return; }

  const btn = document.getElementById('bookBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Finding driver…';

  try {
    const res  = await fetch('/api/book-ride', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ pickup, dropoff })
    });
    const data = await res.json();

    if (data.success) {
      currentRideId = data.ride_id;
      populateModal(data);
      document.getElementById('confirmModal').classList.remove('hidden');
    } else {
      showToast(data.message || 'Booking failed.', 'error');
    }
  } catch {
    showToast('Network error. Please try again.', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-shield-heart"></i> <span>Book Safe Ride</span>';
  }
}

function populateModal(data) {
  const d = data.driver;
  document.getElementById('driverInitial').textContent = d.name[0];
  document.getElementById('driverName').textContent    = d.name;
  document.getElementById('driverVehicle').textContent = d.vehicle;
  document.getElementById('driverPlate').textContent   = d.plate;
  document.getElementById('driverRatingVal').textContent = d.rating;
  document.getElementById('confirmDuration').textContent = `${data.duration} min`;
  document.getElementById('confirmFare').textContent     = `₹${data.fare.toFixed(0)}`;

  // Stars
  const stars = Math.round(d.rating);
  document.getElementById('driverRatingStars').textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);

  document.getElementById('startTrackingBtn').onclick = () => {
    window.location.href = `/ride/${data.ride_id}`;
  };
}

function closeModal() {
  document.getElementById('confirmModal').classList.add('hidden');
}