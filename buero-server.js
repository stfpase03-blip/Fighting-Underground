const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

let keys = { gemini: '', groq: '', openrouter: '', mistral: '' };
if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split('\n').forEach(l => {
    const [k, v] = l.split('=');
    if (k && v) {
      if (k.trim() === 'GEMINI_API_KEY') keys.gemini = v.trim();
      if (k.trim() === 'GROQ_API_KEY') keys.groq = v.trim();
      if (k.trim() === 'OPENROUTER_API_KEY') keys.openrouter = v.trim();
      if (k.trim() === 'MISTRAL_API_KEY' ) keys.mistral = v.trim();
    }
  });
}

const today = () => new Date().toISOString().slice(0, 10);
let stats = { date: today(), gemini: { used: 0, limit: 250, status: 'bereit' }, groq: { used: 0, limit: 1000, status: 'bereit' }, openrouter: { used: 0, limit: 200, status: 'bereit' }, mistral: { used: 0, limit: 500, status: 'bereit' } };
if (fs.existsSync('.buero-stats.json')) {
  try {
    const saved = JSON.parse(fs.readFileSync('.buero-stats.json', 'utf8'));
    if (saved.date === today()) stats = saved;
  } catch (e) {}
}
function saveStats() {
  stats.date = today();
  fs.writeFileSync('.buero-stats.json', JSON.stringify(stats, null, 2));
}
function saveEnv() {
  fs.writeFileSync('.env', `GEMINI_API_KEY=${keys.gemini}\nGROQ_API_KEY=${keys.groq}\nOPENROUTER_API_KEY=${keys.openrouter}\nMISTRAL_API_KEY=${keys.mistral}\n`);
}

async function callProvider(provider, prompt) {
  if (stats.date !== today()) {
    ['gemini','groq','openrouter','mistral'].forEach(p => { stats[p].used = 0; stats[p].status = 'bereit'; });
    saveStats();
  }
  if (provider === 'gemini' && keys.gemini) {
    const u = ['https://','generativelanguage','.googleapis.com','/v1beta/models/gemini-3.5-flash-lite:generateContent'].join('');
    const r = await fetch(u, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': keys.gemini },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const d = await r.json();
    if (d.error) {
      if (r.status === 429) stats.gemini.status = 'limit';
      saveStats();
      throw new Error('Gemini: ' + d.error.message);
    }
    stats.gemini.used++; stats.gemini.status = 'aktiv'; saveStats();
    return { text: d.candidates[0].content.parts[0].text, used: 'Google Gemini' };
  }
  const openaiMap = {
    groq: { url: ['https://','https://groq.com','/openai/v1/chat/completions'].join(''), key: keys.groq, model: 'llama-3.3-70b-versatile', label: 'Groq Llama-3.3' },
    openrouter: { url: ['https://','openrouter.ai','/api/v1/chat/completions'].join(''), key: keys.openrouter, model: 'openrouter/free', label: 'OpenRouter Free' },
    mistral: { url: ['https://','api.mistral.ai','/v1/chat/completions'].join(''), key: keys.mistral, model: 'mistral-small-latest', label: 'Mistral AI' }
  };
  const cfg = openaiMap[provider];
  if (cfg && cfg.key) {
    const r = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
      body: JSON.stringify({ model: cfg.model, messages: [{ role: 'user', content: prompt }] })
    });
    const d = await r.json();
    if (d.error) {
      if (r.status === 429) stats[provider].status = 'limit';
      saveStats();
      throw new Error(cfg.label + ': ' + (d.error.message || JSON.stringify(d.error)));
    }
    stats[provider].used++; stats[provider].status = 'aktiv'; saveStats();
    return { text: d.choices[0].message.content, used: cfg.label };
  }
  return null;
}

async function askBestAI(preferredOrder, prompt) {
  let lastErr = 'Kein API-Key hinterlegt!';
  for (const p of preferredOrder) {
    try {
      const res = await callProvider(p, prompt);
      if (res) return res;
    } catch (e) { lastErr = e.message; }
  }
  throw new Error(lastErr);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      keys: { gemini: !!keys.gemini, groq: !!keys.groq, openrouter: !!keys.openrouter, mistral: !!keys.mistral },
      stats
    }));
    return;
  }
  if (req.method === 'POST' && req.url === '/api/keys') {
    let b = ''; req.on('data', c => b += c);
    req.on('end', () => {
      const data = JSON.parse(b);
      ['gemini','groq','openrouter','mistral'].forEach(k => { if (data[k] !== undefined && data[k] !== '') keys[k] = data[k].trim(); });
      saveEnv();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }
  if (req.method === 'POST' && req.url === '/api/auftrag') {
    let b = ''; req.on('data', c => b += c);
    req.on('end', async () => {
      try {
        const { auftrag } = JSON.parse(b);
        const claudeMd = fs.existsSync('CLAUDE.md') ? fs.readFileSync('CLAUDE.md', 'utf8') : '';
        const jsFiles = fs.readdirSync("js").filter(f => f.endsWith(".js"));
let gitInfo = "";
try { gitInfo = require("child_process").execSync("git log -n 5 --stat && git status -s && git diff").toString().slice(0, 6000); } catch(e) {}

        const planPrompt = `Du bist der Studio-CEO von Fighting Underground.\nProjekt-Doku:\n${claudeMd}\nDateien in js/: ${jsFiles.join(', ')}\nLetzte Git-Aenderungen (woran zuletzt gearbeitet wurde):\n${gitInfo}\nAuftrag: "${auftrag}"\nAntworte NUR als reines JSON ohne Markdown: {"antwort":"Kurze Antwort vom CEO auf Deutsch","mitarbeiter":"kampf|figur|waffen|ui|sound|qa","datei":"exakter Dateiname aus js/","anweisung":"Was genau geaendert werden soll"}`;
        const ceoRes = await askBestAI(['gemini', 'groq', 'openrouter', 'mistral'], planPrompt);
        const plan = JSON.parse(ceoRes.text.replace(/```json|```/g, '').trim());

        const roleOrder = {
          kampf: ['groq', 'openrouter', 'gemini', 'mistral'],
          figur: ['gemini', 'openrouter', 'groq', 'mistral'],
          waffen: ['openrouter', 'groq', 'gemini', 'mistral'],
          ui: ['gemini', 'mistral', 'groq', 'openrouter'],
          sound: ['mistral', 'gemini', 'groq', 'openrouter'],
          qa: ['mistral', 'groq', 'gemini', 'openrouter']
        };

        const filePath = path.join('js', path.basename(plan.datei));
        if (!fs.existsSync(filePath)) throw new Error('Datei nicht gefunden: ' + filePath);
        const oldCode = fs.readFileSync(filePath, 'utf8');

        const codePrompt = `Du bist Spezialist fuer ${plan.mitarbeiter} in Fighting Underground.\nAufgabe: ${plan.anweisung}\nWunsch: ${auftrag}\nAktueller Code von ${filePath}:\n${oldCode}\nGib NUR den vollstaendigen aktualisierten JavaScript-Code zurueck, ohne Markdown oder Text!`;
        const devRes = await askBestAI(roleOrder[plan.mitarbeiter] || ['gemini', 'groq', 'openrouter', 'mistral'], codePrompt);
        const newCode = devRes.text.replace(/^```[a-z]*\n?/i, '').replace(/```$/i, '').trim() + '\n';

        fs.writeFileSync(filePath, newCode, 'utf8');
        try { execSync('git add . && git commit -m "Studio: ' + auftrag.replace(/"/g, '') + '"'); } catch (e) {}

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, plan, ceoAI: ceoRes.used, devAI: devRes.used, stats }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message, stats }));
      }
    });
    return;
  }

  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const fullPath = path.join(__dirname, reqPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fullPath)] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404); res.end('Nicht gefunden');
  }
}).listen(3000, () => console.log('PIXEL_BUERO_MIT_LIMIT_AKTIV'));
