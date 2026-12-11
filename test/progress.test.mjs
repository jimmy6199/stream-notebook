import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progressResponse } from '../lib/progress.mjs';

test('frames progress in order and sends exactly one completion', async () => {
  const response = progressResponse(new Request('http://localhost/api/progress'), 1);
  assert.match(response.headers.get('content-type'), /^text\/event-stream/);
  const lines = (await response.text()).trim().split('\n\n');
  assert.deepEqual(lines.map((line) => line.split('\n')[0]), [
    'event: progress', 'event: progress', 'event: progress', 'event: complete',
  ]);
  assert.deepEqual(lines.slice(0, 3).map((line) => JSON.parse(line.split('data: ')[1]).step), [1, 2, 3]);
});

test('aborted requests close promptly without waiting for the next step', async () => {
  const controller = new AbortController();
  const reader = progressResponse(new Request('http://localhost/api/progress', { signal: controller.signal }), 10000).body.getReader();
  const first = await reader.read();
  assert.match(new TextDecoder().decode(first.value), /event: progress/);
  controller.abort();
  assert.deepEqual(await reader.read(), { value: undefined, done: true });
});
