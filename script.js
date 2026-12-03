/* ============================================================
   OPHAZADE — Shared JavaScript
   Mobile menu · scroll reveal · hardened contact form
   ============================================================ */

/* ---------- Mobile navigation ---------- */
function toggleMenu() {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.toggle('active');
}

/* Close mobile menu when a link is tapped */
document.querySelectorAll('.nav-links a').forEach(function (link) {
  link.addEventListener('click', function () {
    var links = document.querySelector('.nav-links');
    if (links) links.classList.remove('active');
  });
});

/* ---------- Scroll reveal ---------- */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el) { observer.observe(el); });
})();

/* ---------- Contact form protection ---------- */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;

  var RATE_LIMIT_MS = 10000;   /* one submission per 10 seconds */
  var lastSubmit = 0;

  var aEl = document.getElementById('math-a');
  var bEl = document.getElementById('math-b');
  var answerEl = document.getElementById('math-answer');
  var userEl = document.getElementById('math-user');
  var btn = form.querySelector('.submit-btn');
  var successBox = document.getElementById('formSuccess');
  var errorBox = document.getElementById('formError');

  function newCaptcha() {
    var a = Math.floor(Math.random() * 9) + 2;   /* 2 – 10 */
    var b = Math.floor(Math.random() * 9) + 2;
    if (aEl) aEl.textContent = a;
    if (bEl) bEl.textContent = b;
    if (answerEl) answerEl.value = a + b;
    if (userEl) userEl.value = '';
  }

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.style.display = 'block';
    if (successBox) successBox.style.display = 'none';
  }

  newCaptcha();

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    /* 1. Honeypot — invisible field only bots fill */
    var honey = document.getElementById('hp-field');
    if (honey && honey.value !== '') {
      /* Silently pretend it worked; do not send anything */
      if (successBox) successBox.style.display = 'block';
      form.reset();
      newCaptcha();
      return;
    }

    /* 2. Rate limit — bluxe rapid-fire spam bursts */
    var now = Date.now();
    if (now - lastSubmit < RATE_LIMIT_MS) {
      showError('Please wait a few seconds before sending another message.');
      return;
    }

    /* 3. Maths check — lightweight human test */
    if (userEl && answerEl) {
      var given = parseInt(userEl.value, 10);
      var expected = parseInt(answerEl.value, 10);
      if (isNaN(given) || given !== expected) {
        showError('The human check was wrong. Please try again.');
        newCaptcha();
        return;
      }
    }

    /* 4. Send via Formspree (your email address stays hidden) */
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending…';
    }

    var data = new FormData(form);

    fetch(form.getAttribute('action'), {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (res.ok) {
        if (successBox) successBox.style.display = 'block';
        if (errorBox) errorBox.style.display = 'none';
        form.reset();
        newCaptcha();
      } else {
        showError('Something went wrong. Please try again or message us on WhatsApp.');
      }
    }).catch(function () {
      showError('No connection. Please message us on WhatsApp instead.');
    }).finally(function () {
      lastSubmit = Date.now();
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Send Message';
      }
    });
  });
})();
