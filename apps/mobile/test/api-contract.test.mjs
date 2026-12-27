import assert from 'node:assert/strict';
import test from 'node:test';
import { collectPages } from '../src/lib/services/paged-core.ts';

test('reads production list arrays across pages without a data envelope', async () => {
  const firstPage = Array.from({ length: 200 }, (_, i) => ({ id: `invoice-${i}` }));
  const calls = [];
  const rows = await collectPages(async (page, limit) => {
    calls.push([page, limit]);
    return page === 1 ? firstPage : [{ id: 'invoice-200' }];
  });
  assert.equal(rows.length, 201);
  assert.deepEqual(calls, [[1, 200], [2, 200]]);
});

test('rejects the old wrapped list response', async () => {
  await assert.rejects(collectPages(async () => ({ data: [] })), /تعذر قراءة القائمة/);
});

test('does not silently truncate a list after the safety limit', async () => {
  await assert.rejects(collectPages(async () => Array(200).fill({ id: 'row' })), /كبيرة جدًا/);
});
