// Grivet creative-space save layer: localStorage first (save-on-leave),
// Cloudflare Worker second (so Pope/Ms GCP can see progress). Porsha pattern.
(function () {
  if (!document.querySelector('[data-pick],[data-answer]')) return; // nothing to save on this page
  var API = 'https://grivet-warehouse-api.uncommonpope.workers.dev';
  var vid = localStorage.getItem('grivet_visitor_id');
  if (!vid) {
    vid = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('grivet_visitor_id', vid);
  }
  var store = {};
  try { store = JSON.parse(localStorage.getItem('grivet_answers') || '{}'); } catch (e) { store = {}; }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function progress() {
    var groups = {};
    document.querySelectorAll('[data-pick]').forEach(function (el) { groups[el.getAttribute('data-pick')] = 1; });
    document.querySelectorAll('[data-answer]').forEach(function (el) { groups[el.getAttribute('data-answer')] = 1; });
    var keys = Object.keys(groups);
    if (!keys.length) return;
    var done = keys.filter(function (k) { return store[k] != null && String(store[k]).length > 0; }).length;
    var pct = Math.round((done / keys.length) * 100);
    var bar = document.getElementById('progress-bar');
    var label = document.getElementById('progress-label');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = pct + '% explored (' + done + ' of ' + keys.length + ') — your picks save as you go';
    var wrap = document.getElementById('progress-wrap');
    if (wrap) wrap.setAttribute('aria-valuenow', pct);
  }

  function save(key, type, value) {
    store[key] = value;
    localStorage.setItem('grivet_answers', JSON.stringify(store));
    progress();
    fetch(API + '/api/answers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitor_id: vid, question_key: key, answer_type: type, answer_text: String(value) })
    }).then(function (r) { return r.json(); })
      .then(function (d) { toast(d && d.ok ? 'Saved ✓' : 'Saved on this device ✓'); })
      .catch(function () { toast('Saved on this device ✓'); });
  }

  function apply() {
    document.querySelectorAll('[data-pick]').forEach(function (el) {
      var key = el.getAttribute('data-pick');
      var val = el.getAttribute('data-value');
      el.classList.toggle('picked', store[key] === val);
      el.setAttribute('aria-pressed', store[key] === val ? 'true' : 'false');
    });
    document.querySelectorAll('[data-answer]').forEach(function (el) {
      var key = el.getAttribute('data-answer');
      if (store[key] != null && el.value !== store[key]) el.value = store[key];
    });
    progress();
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-pick]') : null;
    if (!el) return;
    var key = el.getAttribute('data-pick'), val = el.getAttribute('data-value');
    save(key, 'pick', store[key] === val ? '' : val); // tap again to clear
    apply();
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.getAttribute || !el.getAttribute('data-answer')) return;
    clearTimeout(el._h);
    el._h = setTimeout(function () { save(el.getAttribute('data-answer'), 'text', el.value); }, 700);
  });

  // Resume from Worker (merges over local; local wins on conflict-free keys).
  fetch(API + '/api/answers?visitor_id=' + encodeURIComponent(vid))
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (d && d.ok && d.answers) {
        d.answers.forEach(function (a) {
          if (store[a.question_key] == null) store[a.question_key] = a.answer_text;
        });
        localStorage.setItem('grivet_answers', JSON.stringify(store));
      }
      apply();
    })
    .catch(apply);
  apply();
})();
