(() => {
const el = (tag, text, parent) => { const e = document.createElement(tag); e.textContent = text; parent?.append(e); return e; };
const col = document.querySelectorAll('.col')[0];
const feed = document.getElementById('feed').closest('section');
const bar = el('div', ''); bar.className = 'tabs'; col.insertBefore(bar, feed);
const card = el('section', '', col), sum = el('section', '', col);
el('p', 'The summary appears when an innings ends.', sum);
const panels = [feed, card, sum];
const show = i => panels.forEach((p, j) => { p.hidden = i !== j; bar.children[j].setAttribute('aria-pressed', i === j); });
['Live', 'Scorecard', 'Summary'].forEach((name, i) => { const b = el('button', name, bar); b.type = 'button'; b.onclick = () => show(i); });
show(0);
el('style', `.tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:4px}
.tabs button{background:none;border:0;color:var(--mute)}.tabs button[aria-pressed=true]{background:var(--field);color:#fff}
section h3{margin:14px 0 6px}table{font-variant-numeric:tabular-nums}th{color:var(--mute);font-weight:600}
header button{float:right;margin-top:-44px;padding:6px 12px;border-color:#ffffff66}`, document.head);
const table = (head, rows) => {
  const t = el('table', '', card);
  [head, ...rows].forEach((r, i) => { const tr = el('tr', '', t); r.forEach(c => el(i ? 'td' : 'th', c, tr)); });
};
async function load() {
  try {
    const d = await (await fetch('/api/matches/demo/scorecard')).json();
    card.replaceChildren(); el('h2', 'Scorecard', card);
    if (!d.innings.length) el('p', 'No balls bowled yet', card);
    for (const i of d.innings) {
      el('h3', `${i.team} ${i.runs}/${i.wickets} (${i.overs})`, card);
      table(['Batter', 'R', 'B', '4s', '6s'], i.batters.map(p => [p.name + (p.out ? ' (out)' : ''), p.runs, p.balls, p.fours, p.sixes]));
      table(['Bowler', 'O', 'R', 'W'], i.bowlers.map(p => [p.name, `${Math.floor(p.balls / 6)}.${p.balls % 6}`, p.runs, p.wickets]));
    }
    const s = d.summaries.at(-1);
    if (s) { sum.replaceChildren(); el('h2', 'Innings summary', sum); el('p', s.intro, sum); s.highlights.forEach(x => el('p', '• ' + x, sum)); }
  } catch { if (!card.children.length) el('p', 'Scorecard unavailable. Retrying…', card); }
}
load(); setInterval(load, 5000);

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Speech) {
  const mic = el('button', '🎤 Speak', document.getElementById('af'));
  mic.type = 'button';
  mic.onclick = () => {
    const r = new Speech(); r.lang = 'en-IN';
    r.onresult = e => { document.getElementById('aq').value = e.results[0][0].transcript; document.getElementById('af').requestSubmit(); };
    r.onerror = () => say('Could not hear you. Please try again.');
    r.start();
  };
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  const bell = el('button', 'Wicket alerts', document.querySelector('header'));
  bell.onclick = async () => {
    if (!token) return say('Please log in');
    try {
      const reg = await navigator.serviceWorker.ready;
      const { key } = await (await fetch('/api/push/key')).json();
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      if (await call('/api/push/subscribe', s.toJSON())) say('Wicket alerts are on');
    } catch { say('Alerts were not allowed in this browser'); }
  };
}
})();