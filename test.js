// Prueba local: node test.js  (arranca el servidor con una contraseña de prueba)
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
    if (k !== 'ok') assert.ok(v.status === 401 && !v.text.includes(NAME), `${k} no debe devolver el nombre`);
  }

  // Sin la variable configurada, nada devuelve el nombre (ni siquiera sin contraseña)
  const noEnv = await run({ ASSIGNMENT_PASSWORD: '' });
  for (const [k, v] of Object.entries(noEnv)) assert.ok(!v.text.includes(NAME), `sin variable: ${k}`);

  console.log('Todas las pruebas pasan');
})();
