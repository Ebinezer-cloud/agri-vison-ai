// AgriVision AI server. No npm packages needed: Node.js 18 or newer.
const http = require('http');
const fs = require('fs');
const path = require('path');

// ---- load .env ----
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* .env is optional */ }

const env = k => process.env[k] || '';
const PORT = Number(env('PORT') || 3000);
const HOST = env('HOST') || '127.0.0.1';
const GROQ_MODEL = env('GROQ_MODEL') || 'qwen/qwen3.8-27b';
const GROQ_URL = env('GROQ_URL') || 'https://api.groq.com/openai/v1/chat/completions';
const MANDI_RESOURCE = env('MANDI_RESOURCE_ID') || '9ef84268-d588-465a-a308-a864a43d0070';

class AppError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status; }
}

async function getJson(url, options = {}, ms = 30000) {
  let res;
  try { res = await fetch(url, { ...options, signal: AbortSignal.timeout(ms) }); }
  catch { throw new AppError('network', 502); }
  if (!res.ok) {
    console.error('Upstream error', res.status, new URL(url).hostname);
    if (res.status === 429) throw new AppError('quota', 429);
    if ([400, 401, 403].includes(res.status)) throw new AppError('bad_key', 502);
    throw new AppError('upstream', 502);
  }
  try { return await res.json(); } catch { throw new AppError('upstream', 502); }
}

// content is a string, or an array of text and image parts
async function groq(content) {
  if (!env('GROQ_API_KEY')) throw new AppError('no_ai_key', 503);
  const data = await getJson(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('GROQ_API_KEY')}` },
    body: JSON.stringify({
      model: GROQ_MODEL, messages: [{ role: 'user', content }],
      response_format: { type: 'json_object' }, reasoning_effort: 'none',
      temperature: 0.2, max_completion_tokens: 2000
    })
  }, 60000);
  const text = data.choices?.[0]?.message?.content || '';
  try {
    const out = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    if (out && typeof out === 'object') return out;
  } catch { /* fall through */ }
  throw new AppError('bad_ai_reply', 502);
}

const str = (v, max = 600) => (typeof v === 'string' ? v.slice(0, max) : '');
const list = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 6).map(x => x.slice(0, 400)) : []);
const langName = l => (l === 'ta' ? 'simple Tamil' : 'simple English');

async function diagnose(body) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.image || '');
  if (!m) throw new AppError('bad_image');
  const prompt = `You are a careful plant pathologist helping a farmer in India. Look at the photo.
Crop named by the farmer (may be empty): ${JSON.stringify(str(body.crop, 40))}.
Reply with JSON only:
{"is_plant":boolean,"photo_ok":boolean,"crop":string,"condition":string,"healthy":boolean,
"confidence":"high"|"medium"|"low","symptoms":[string],"actions":[string],"prevention":[string],"warning":string}
Rules: If the photo is not a plant, set is_plant false. If it is too blurry, dark or far to judge, set photo_ok false.
Never guess confidently: use "low" when unsure and name other possibilities in "warning".
"actions" are safe cultural or organic steps. If a pesticide may be needed, name only the general type, give NO dose,
and tell the farmer to confirm with a local agriculture officer and follow the product label. Never suggest banned pesticides.
Write all text values in ${langName(body.lang)}.`;
  const r = await groq([{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: body.image } }]);
  return {
    is_plant: r.is_plant === true, photo_ok: r.photo_ok === true, healthy: r.healthy === true,
    crop: str(r.crop, 80), condition: str(r.condition, 160),
    confidence: ['high', 'medium', 'low'].includes(r.confidence) ? r.confidence : 'low',
    symptoms: list(r.symptoms), actions: list(r.actions), prevention: list(r.prevention), warning: str(r.warning)
  };
}

async function ask(body) {
  const q = str(body.question, 500).trim();
  if (!q) throw new AppError('empty');
  const r = await groq(`You advise small farmers in India. Answer this farming question in ${langName(body.lang)}, practically and briefly.
Do not give pesticide doses; direct the farmer to the local agriculture officer and product label for those. If unsure, say so.
If it is not about farming, say you only help with farming. Reply with JSON only: {"answer":string}
Question: ${JSON.stringify(q)}`);
  return { answer: str(r.answer, 2500) };
}

// ---- weather (Open-Meteo, no key) ----
async function places(q) {
  if (q.length < 2) throw new AppError('empty');
  const d = await getJson(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=${encodeURIComponent(q)}`);
  return (d.results || []).map(p => ({ name: [p.name, p.admin1, p.country].filter(Boolean).join(', '), lat: p.latitude, lon: p.longitude }));
}

function irrigationTips(current, days) {
  const tips = [];
  const rain2 = days.slice(0, 2).reduce((s, d) => s + (d.rain || 0), 0);
  const chance = days[0]?.chance || 0;
  if (rain2 >= 10) tips.push('skip_irrigation');
  else if (rain2 < 2 && (days[0]?.max || 0) >= 35) tips.push('hot_irrigate');
  else tips.push('check_soil');
  tips.push(chance >= 50 || current.wind > 15 ? 'no_spray' : 'spray_ok');
  if (current.humidity >= 85) tips.push('fungal_risk');
  if (days.some(d => (d.rain || 0) >= 50)) tips.push('heavy_rain');
  return tips;
}

async function weather(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new AppError('bad_location');
  const d = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=7`);
  if (!d.current || !d.daily?.time) throw new AppError('upstream', 502);
  const current = { temp: d.current.temperature_2m, humidity: d.current.relative_humidity_2m, wind: d.current.wind_speed_10m, time: d.current.time };
  const days = d.daily.time.map((date, i) => ({
    date, max: d.daily.temperature_2m_max[i], min: d.daily.temperature_2m_min[i],
    rain: d.daily.precipitation_sum[i], chance: d.daily.precipitation_probability_max[i]
  }));
  return { current, days, tips: irrigationTips(current, days) };
}

// ---- mandi prices (data.gov.in / Agmarknet) ----
const priceCache = new Map();
async function prices(state, commodity) {
  if (!env('DATA_GOV_API_KEY')) throw new AppError('no_price_key', 503);
  if (!state || !commodity) throw new AppError('empty');
  const key = `${state}|${commodity}`;
  const hit = priceCache.get(key);
  if (hit && Date.now() - hit.at < 30 * 60 * 1000) return hit.value;
  const p = new URLSearchParams({ 'api-key': env('DATA_GOV_API_KEY'), format: 'json', limit: '100',
    'filters[state.keyword]': state, 'filters[commodity]': commodity });
  const d = await getJson(`https://api.data.gov.in/resource/${MANDI_RESOURCE}?${p}`);
  const rows = (d.records || []).map(r => ({
    market: str(r.market, 80), district: str(r.district, 80), variety: str(r.variety, 80), date: str(r.arrival_date, 20),
    min: Number(r.min_price) || 0, max: Number(r.max_price) || 0, modal: Number(r.modal_price) || 0
  })).filter(r => r.modal > 0).sort((a, b) => b.modal - a.modal);
  const value = { rows };
  if (priceCache.size > 200) priceCache.clear();
  priceCache.set(key, { at: Date.now(), value });
  return value;
}

// ---- http ----
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'"
};
const hits = new Map();
function rateLimit(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 15) throw new AppError('slow_down', 429);
  recent.push(now); hits.set(ip, recent);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 6e6) { reject(new AppError('too_large', 413)); req.resume(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const v = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        v && typeof v === 'object' ? resolve(v) : reject(new AppError('bad_request'));
      } catch { reject(new AppError('bad_request')); }
    });
    req.on('error', reject);
  });
}

function send(res, status, data) {
  res.writeHead(status, { ...HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const q = k => (url.searchParams.get(k) || '').trim().slice(0, 80);
    if (req.method === 'POST' && ['/api/diagnose', '/api/ask'].includes(url.pathname)) {
      if (!String(req.headers['content-type']).startsWith('application/json')) throw new AppError('bad_request', 415);
      rateLimit(req.socket.remoteAddress);
      const body = await readBody(req);
      return send(res, 200, await (url.pathname === '/api/diagnose' ? diagnose(body) : ask(body)));
    }
    if (req.method !== 'GET') throw new AppError('not_found', 404);
    if (url.pathname === '/api/status') return send(res, 200, { ai: !!env('GROQ_API_KEY'), prices: !!env('DATA_GOV_API_KEY') });
    if (url.pathname === '/api/places') return send(res, 200, await places(q('q')));
    if (url.pathname === '/api/weather') return send(res, 200, await weather(parseFloat(q('lat')), parseFloat(q('lon'))));
    if (url.pathname === '/api/prices') return send(res, 200, await prices(q('state'), q('commodity')));

    const root = path.join(__dirname, 'public');
    const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!file.startsWith(root + path.sep) || !TYPES[path.extname(file)]) throw new AppError('not_found', 404);
    fs.readFile(file, (err, data) => {
      if (err) return send(res, 404, { error: 'not_found' });
      res.writeHead(200, { ...HEADERS, 'Content-Type': `${TYPES[path.extname(file)]}; charset=utf-8` });
      res.end(data);
    });
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    send(res, e.status || 500, { error: e.code && e instanceof AppError ? e.code : 'server' });
  }
});

if (require.main === module) {
  server.on('error', e => {
    console.error(e.code === 'EADDRINUSE'
      ? `Port ${PORT} is busy: an older AgriVision window is probably still running. Close it, then start again.`
      : e.message);
    process.exit(1);
  });
  server.listen(PORT, HOST, () => console.log(`AgriVision AI (Groq version) running at http://localhost:${PORT}\nGroq key: ${env('GROQ_API_KEY') ? 'found' : 'MISSING - add GROQ_API_KEY to .env'}`));
}
module.exports = { server, irrigationTips };
