// Local test: node test.js  (starts the server with a test password)
const { spawn } = require('node:child_process');
const assert = require('node:assert');

const NAME = 'Cristian Khawam';
const url = 'http://localhost:3999/api/name';

async function post(body, raw) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw ?? JSON.stringify(body),
  });
  return { status: res.status, text: await res.text() };
}

async function run(env) {
  const server = spawn('node', ['index.js'], { env: { ...process.env, PORT: 3999, ...env } });
  await new Promise((r) => server.stdout.once('data', r));
  try {
    return {
      ok: await post({ instructor: 'Will', password: 'test123' }),
      badPass: await post({ instructor: 'Will', password: 'nope' }),
      badInstructor: await post({ instructor: 'Bob', password: 'test123' }),
      noPass: await post({ instructor: 'Will' }),
      noInstructor: await post({ password: 'test123' }),
      empty: await post({}),
      noBody: await post(null, ''),
      numberPass: await post({ instructor: 'Will', password: 123 }),
    };
  } finally {
    server.kill();
  }
}

(async () => {
  const r = await run({ ASSIGNMENT_PASSWORD: 'test123' });
  assert.deepStrictEqual(r.ok, { status: 200, text: NAME });
  for (const [k, v] of Object.entries(r)) {
    if (k !== 'ok') assert.ok(v.status === 401 && !v.text.includes(NAME), `${k} must not return the name`);
  }

  // With no env var set, nothing returns the name (not even a request with no password)
  const noEnv = await run({ ASSIGNMENT_PASSWORD: '' });
  for (const [k, v] of Object.entries(noEnv)) assert.ok(!v.text.includes(NAME), `no env var: ${k}`);

  console.log('All tests pass');
})();
