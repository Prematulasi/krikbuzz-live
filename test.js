// Contract smoke test. Start the server first, then: npm test   (BASE=https://your-app npm test)
import assert from 'assert';
import WebSocket from 'ws';
const B = process.env.BASE || 'http://localhost:3000', M = B + '/api/matches/demo';
const req = async (url, body, token) => {
  const r = await fetch(url, body && { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
  return [r.status, await r.json()];
};
assert.equal((await req(B + '/api/health'))[1].status, 'ok');
const [s, a] = await req(B + '/api/auth/signup', { email: `t${Date.now()}@x.com`, password: 'secret1', name: 'Test' });
assert.equal(s, 201);
const { open, score } = (await req(B + '/api/matches'))[1].matches[0];
if (score && open.innings === score.innings && open.game === score.game) assert.ok(open.over > score.over, 'a started over must be locked');
const p = { innings: open.innings, over: open.over, bucket: '6-10' };
assert.equal((await req(M + '/predictions', p, a.token))[0], 201);
assert.equal((await req(M + '/predictions', p, a.token))[0], 409);
assert.equal((await req(M + '/simulate', {}, a.token))[0], 403);
assert.equal((await req(M + '/chat', { text: 'you idiot' }, a.token))[0], 422);
const codes = [];
for (let i = 0; i < 5; i++) codes.push((await req(M + '/chat', { text: 'go india' }, a.token))[0]);
assert.equal(codes[4], 429);
assert.match((await req(M + '/ask', { question: 'who is the top scorer?' }, a.token))[1].answer, /top scorer/);
const seqs = await new Promise(done => {
  const got = [], ws = new WebSocket(B.replace('http', 'ws') + '/ws?matchId=demo&since=1');
  ws.on('message', d => { const m = JSON.parse(d); if (m.type === 'ball') got.push(m.seq); });
  setTimeout(() => { ws.close(); done(got); }, 3000);
});
assert.ok(seqs.length && seqs.every((n, i) => n === i + 2), 'replay must be gap-free and ordered');
console.log('All contract checks passed');
