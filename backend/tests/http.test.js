import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { closeRedis } from '../src/config/redis.js';
import { prisma } from '../src/config/prisma.js';

async function startTestServer(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await Promise.allSettled([prisma.$disconnect(), closeRedis()]);
  });
  return `http://127.0.0.1:${server.address().port}`;
}

test('health endpoint reports API and dependency state without exposing connection errors', async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/health`);
  const health = await response.json();

  assert.equal(health.server, 'ok');
  assert.equal(health.api, 'available');
  assert.equal(health.database.configured, Boolean(env.databaseUrl));
  assert.equal(typeof health.database.connected, 'boolean');
  assert.equal(typeof health.database.schemaReady, 'boolean');
  assert.equal(health.redis.configured, Boolean(env.redisUrl));
  assert.equal(typeof health.redis.connected, 'boolean');
  assert.equal(health.database.error, undefined);
  assert.equal(health.redis.error, undefined);
  assert.equal(response.status, health.success ? 200 : 503);
});

test('CORS allows the configured frontend with cookies and rejects other origins', async (t) => {
  const baseUrl = await startTestServer(t);
  const allowedOrigin = env.frontendUrl.split(',')[0].trim();
  const preflight = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'OPTIONS',
    headers: {
      Origin: allowedOrigin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  });

  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), allowedOrigin);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  assert.match(preflight.headers.get('access-control-allow-headers') || '', /content-type/i);

  const rejected = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://untrusted.example' },
  });
  const error = await rejected.json();
  assert.equal(rejected.status, 403);
  assert.equal(error.code, 'CORS_ORIGIN_DENIED');
  assert.equal(error.message, 'This frontend origin is not allowed to access the API.');
});

test('login never succeeds when the database is not configured', async (t) => {
  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'login-probe@example.invalid',
      password: 'not-a-real-password',
    }),
  });
  const result = await response.json();

  assert.notEqual(result.success, true);
  if (!env.databaseUrl) {
    assert.equal(response.status, 503);
    assert.equal(result.code, 'DATABASE_UNAVAILABLE');
    assert.equal(result.message.includes('DATABASE_URL'), false);
  }
});
