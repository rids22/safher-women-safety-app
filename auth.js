/* SafHer — auth.js */

// ─── Password Strength ────────────────────────────────────
const passInput = document.getElementById('password');
if (passInput) {
  passInput.addEventListener('input', () => {
    const v = passInput.value;
    const fill = document.getElementById('strengthFill');
    if (!fill) return;
    let score = 0;
    if (v.length >= 6)  score++;
    if (v.length >= 10) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const pcts  = [0, 20, 40, 65, 85, 100];
    const colors= ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];
    fill.style.width      = pcts[score] + '%';
    fill.style.background = colors[score];
  });
}

// ─── Login Form ───────────────────────────────────────────
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn    = document.getElementById('submitBtn');
    const errDiv = document.getElementById('formError');
    const email  = document.getElementById('email').value.trim();
    const pass   = document.getElementById('password').value;

    // Basic validation
    clearErrors();
    let valid = true;
    if (!email) { showFieldError('emailError', 'Email is required.'); valid = false; }
    else if (!/\S+@\S+\.\S+/.test(email)) { showFieldError('emailError', 'Enter a valid email.'); valid = false; }
    if (!pass)  { showFieldError('passwordError', 'Password is required.'); valid = false; }
    if (!valid) return;

    setLoading(btn, true);
    try {
      const res  = await fetch('/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password: pass })
      });
      const data = await res.json();
      if (data.success) {
        showAlert(errDiv, '', false);
        window.location.href = data.redirect;
      } else {
        showAlert(errDiv, data.message, true);
        setLoading(btn, false);
      }
    } catch {
      showAlert(errDiv, 'Network error. Please try again.', true);
      setLoading(btn, false);
    }
  });
}

// ─── Register Form ────────────────────────────────────────
const regForm = document.getElementById('registerForm');
if (regForm) {
  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn      = document.getElementById('submitBtn');
    const errDiv   = document.getElementById('formError');
    const succDiv  = document.getElementById('formSuccess');
    const name     = document.getElementById('name').value.trim();
    const phone    = document.getElementById('phone').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    clearErrors();
    let valid = true;
    if (!name)    { showFieldError('nameError', 'Name is required.'); valid = false; }
    if (!phone || !/^\d{10}$/.test(phone)) { showFieldError('phoneError', 'Enter valid 10-digit phone.'); valid = false; }
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showFieldError('emailError', 'Enter a valid email.'); valid = false; }
    if (!password || password.length < 6) { showFieldError('passwordError', 'Password must be at least 6 characters.'); valid = false; }
    if (!valid) return;

    setLoading(btn, true);
    try {
      const res  = await fetch('/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name, phone, email, password })
      });
      const data = await res.json();
      if (data.success) {
        showAlert(succDiv, data.message + ' Redirecting…', false);
        setTimeout(() => window.location.href = '/login', 1800);
      } else {
        showAlert(errDiv, data.message, true);
        setLoading(btn, false);
      }
    } catch {
      showAlert(errDiv, 'Network error. Please try again.', true);
      setLoading(btn, false);
    }
  });
}

// ─── Helpers ──────────────────────────────────────────────
function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearErrors() {
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  document.querySelectorAll('.form-alert').forEach(el => el.classList.add('hidden'));
}
function showAlert(el, msg, isError) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  if (isError) { el.classList.add('form-alert--error'); el.classList.remove('form-alert--success'); }
  else         { el.classList.add('form-alert--success'); el.classList.remove('form-alert--error'); }
}
function setLoading(btn, loading) {
  btn.querySelector('.btn-text').classList.toggle('hidden', loading);
  btn.querySelector('.btn-loader').classList.toggle('hidden', !loading);
  btn.disabled = loading;
}

// ─── Seed Demo ────────────────────────────────────────────
async function seedDemo(e) {
  e.preventDefault();
  const res = await fetch('/seed-demo');
  const data = await res.json();
  alert(data.message);
}