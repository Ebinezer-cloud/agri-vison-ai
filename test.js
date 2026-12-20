const test = require('node:test');
const assert = require('node:assert');
const { server, irrigationTips } = require('./server');
const { TEXT } = require('./public/data.js');

test('rain means hold irrigation', () => {
  const tips = irrigationTips({ humidity: 90, wind: 5 }, [{ rain: 8, max: 30, chance: 80 }, { rain: 5 }]);
  assert.deepStrictEqual(tips, ['skip_irrigation', 'no_spray', 'fungal_risk']);
});
test('English and Tamil have the same labels', () => {
  assert.deepStrictEqual(Object.keys(TEXT.ta).sort(), Object.keys(TEXT.en).sort());
});
test('pages load and private files stay private', async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.strictEqual((await fetch(base + '/')).status, 200);
  for (const p of ['/.env', '/server.js', '/%2e%2e%2fserver.js']) assert.strictEqual((await fetch(base + p)).status, 404, p);
  server.close();
});
