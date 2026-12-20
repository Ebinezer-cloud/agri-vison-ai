const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};
let lang = store.get('lang', 'en') === 'ta' ? 'ta' : 'en';
let image = '';
const t = k => TEXT[lang][k] || TEXT.en[k] || k;

// Build elements with textContent only, so server data is never run as HTML.
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  Object.assign(n, props);
  n.append(...kids.filter(k => k !== null && k !== undefined && k !== ''));
  return n;
}
const show = (target, ...nodes) => $(target).replaceChildren(...nodes);
const note = (text, cls = '') => el('div', { className: `note ${cls}` }, text);
const errorBox = e => note(TEXT.en[`e_${e.message}`] ? t(`e_${e.message}`) : t('e_other'), 'error');
const loading = () => el('div', { className: 'card spinner' }, t('working'));
const table = (head, rows) => el('div', { className: 'scroll' }, el('table', {},
  el('thead', {}, el('tr', {}, ...head.map(h => el('th', {}, h)))),
  el('tbody', {}, ...rows.map(r => el('tr', {}, ...r.map(c => el('td', {}, String(c))))))));

async function api(url, body) {
  let res;
  try {
    res = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  } catch { throw new Error('network'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'other');
  return data;
}

async function run(target, button, work) {
  if (button) button.disabled = true;
  show(target, loading());
  try { await work(); } catch (e) { show(target, errorBox(e)); }
  if (button) button.disabled = false;
}

function fillSelects() {
  const fill = (id, items) => {
    const s = $(id), old = s.value;
    s.replaceChildren(...items.map(([value, label]) => el('option', { value }, label)));
    if (old) s.value = old;
  };
  fill('#fertCrop', CROPS.map(c => [c.id, c[lang]]));
  fill('#state', STATES.map(s => [s, s]));
  fill('#commodity', COMMODITIES.map(([en, ta]) => [en, lang === 'ta' ? ta : en]));
}

function applyLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(n => { n.textContent = t(n.dataset.t); });
  $('#lang').textContent = lang === 'en' ? 'தமிழ்' : 'English';
  fillSelects();
  for (const id of ['#result', '#fertResult', '#answer', '#forecast', '#priceResult']) show(id);
  renderHistory();
}

$('#lang').onclick = () => { lang = lang === 'en' ? 'ta' : 'en'; store.set('lang', lang); applyLanguage(); };

document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('active', x === b));
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== b.dataset.view; });
  scrollTo(0, 0);
});

// ---- crop scan ----
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = el('canvas', { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad_image')); };
    img.src = url;
  });
}

$('#photo').onchange = async e => {
  image = ''; $('#diagnose').disabled = true; $('#preview').hidden = true; show('#result');
  const file = e.target.files[0];
  if (!file) return;
  try {
    image = await shrink(file);
    $('#preview').src = image; $('#preview').hidden = false; $('#diagnose').disabled = false;
  } catch (err) { show('#result', errorBox(err)); }
};

const bullets = (title, items) => items.length ? el('div', {}, el('h3', {}, title), el('ul', {}, ...items.map(i => el('li', {}, i)))) : null;

$('#diagnose').onclick = () => run('#result', $('#diagnose'), async () => {
  const r = await api('/api/diagnose', { image, crop: $('#cropName').value, lang });
  if (!r.is_plant) return show('#result', note(t('notPlant')));
  if (!r.photo_ok) return show('#result', note(t('badPhoto')));
  const title = r.healthy ? t('healthy') : r.condition;
  show('#result', el('div', { className: 'card' },
    el('h2', {}, [r.crop, title].filter(Boolean).join(': ')),
    el('span', { className: `badge ${r.confidence}` }, t(`conf_${r.confidence}`)),
    r.warning ? note(r.warning) : null,
    bullets(t('symptoms'), r.symptoms), bullets(t('actions'), r.actions), bullets(t('prevention'), r.prevention),
    note(t('disclaimer'))));
  store.set('history', [{ date: new Date().toLocaleDateString('en-IN'), crop: r.crop, title, confidence: r.confidence }, ...store.get('history', [])].slice(0, 5));
  renderHistory();
});

function renderHistory() {
  const items = store.get('history', []);
  if (!items.length) return show('#history');
  const clear = el('button', { type: 'button', onclick: () => { store.set('history', []); renderHistory(); } }, t('clear'));
  show('#history', el('div', { className: 'card' }, el('h2', {}, t('recent')),
    el('ul', {}, ...items.map(i => el('li', {}, `${i.date}: ${[i.crop, i.title].filter(Boolean).join(', ')} (${t(`conf_${i.confidence}`)})`))), clear));
}

// ---- fertilizer and questions ----
function fertiliser(npk, acres) {
  const [n, p, k] = npk.map(v => v * acres / 2.4711);
  const dap = p / 0.46;
  return { urea: Math.max(0, n - dap * 0.18) / 0.46, dap, mop: k / 0.6 };
}

$('#fertForm').onsubmit = e => {
  e.preventDefault();
  const crop = CROPS.find(c => c.id === $('#fertCrop').value);
  const f = fertiliser(crop.npk, Number($('#area').value));
  show('#fertResult', el('div', { className: 'card' }, el('h2', {}, crop[lang]),
    table([t('fertiliser'), t('quantity')], ['urea', 'dap', 'mop'].map(k => [t(k), f[k].toFixed(1)])),
    el('p', {}, t(crop.tip)), note(t('soil'))));
};

$('#askForm').onsubmit = e => {
  e.preventDefault();
  run('#answer', e.submitter, async () => {
    const r = await api('/api/ask', { question: $('#question').value, lang });
    show('#answer', el('div', { className: 'card' }, el('div', { className: 'answer' }, r.answer), note(t('aiNote'))));
  });
};

// ---- weather ----
function loadWeather(lat, lon, name) {
  run('#forecast', null, async () => {
    const w = await api(`/api/weather?lat=${lat}&lon=${lon}`);
    store.set('place', { lat, lon, name });
    show('#forecast', el('div', { className: 'card' },
      el('h2', {}, name || t('myLocation')),
      el('p', {}, `${t('now')}: ${w.current.temp}°C · ${t('humidity')} ${w.current.humidity}% · ${t('wind')} ${w.current.wind} km/h`),
      ...w.tips.map(k => note(t(k))),
      table([t('day'), t('temp'), t('rain'), t('chance')], w.days.map(d => [
        new Date(`${d.date}T12:00`).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'short', day: 'numeric' }),
        `${Math.round(d.min)}–${Math.round(d.max)}`, d.rain ?? '–', d.chance == null ? '–' : `${d.chance}%`])),
      el('p', { className: 'muted' }, `${t('weatherSource')}: ${w.current.time.replace('T', ' ')}`)));
  });
}

$('#placeForm').onsubmit = e => {
  e.preventDefault();
  run('#placeList', e.submitter, async () => {
    const found = await api(`/api/places?q=${encodeURIComponent($('#town').value)}`);
    if (!found.length) return show('#placeList', note(t('noPlace')));
    show('#placeList', el('div', { className: 'places' }, ...found.map(p =>
      el('button', { type: 'button', onclick: () => { show('#placeList'); loadWeather(p.lat, p.lon, p.name); } }, p.name))));
  });
};

$('#gps').onclick = () => {
  if (!navigator.geolocation) return show('#forecast', errorBox(new Error('location')));
  navigator.geolocation.getCurrentPosition(
    p => loadWeather(p.coords.latitude, p.coords.longitude, ''),
    () => show('#forecast', errorBox(new Error('location'))), { timeout: 10000 });
};

// ---- prices ----
$('#priceForm').onsubmit = e => {
  e.preventDefault();
  run('#priceResult', e.submitter, async () => {
    const { rows } = await api(`/api/prices?state=${encodeURIComponent($('#state').value)}&commodity=${encodeURIComponent($('#commodity').value)}`);
    if (!rows.length) return show('#priceResult', note(t('noPrices')));
    show('#priceResult', el('div', { className: 'card' },
      table([t('market'), t('modal'), t('range'), t('date')],
        rows.map(r => [`${r.market}, ${r.district} (${r.variety})`, r.modal, `${r.min}–${r.max}`, r.date])),
      el('p', { className: 'muted' }, t('perQuintal'))));
  });
};

applyLanguage();
const last = store.get('place', null);
if (last) loadWeather(last.lat, last.lon, last.name);
