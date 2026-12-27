import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApiBaseUrl } from '../src/lib/api-url.ts';

test('uses the complete Supabase function URL without adding another /api', () => {
  assert.equal(
    resolveApiBaseUrl('https://example.supabase.co/functions/v1/api/', false),
    'https://example.supabase.co/functions/v1/api',
  );
});

test('allows the local NestJS root only in development', () => {
  assert.equal(resolveApiBaseUrl(undefined, true), 'http://localhost:3001/api');
  assert.equal(resolveApiBaseUrl('http://localhost:3001', true), 'http://localhost:3001/api');
  assert.throws(() => resolveApiBaseUrl(undefined, false), /must be set/);
  assert.throws(() => resolveApiBaseUrl('http://localhost:3001/api', false), /HTTPS/);
});

test('rejects a project origin, double /api, credentials and query strings', () => {
  for (const url of [
    'https://example.supabase.co',
    'https://example.supabase.co/functions/v1/api/api',
    'https://user:pass@example.com/api',
    'https://example.com/api?token=secret',
  ]) {
    assert.throws(() => resolveApiBaseUrl(url, false));
  }
});
