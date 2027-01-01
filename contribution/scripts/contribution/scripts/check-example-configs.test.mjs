// Tests for scripts/check-example-configs.mjs
// Run: node --test scripts/check-example-configs.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkDocument, checkEntry, knoloEntries } from './check-example-configs.mjs';

const pinned = (extra = {}) => ({
  command: 'npx',
  args: ['-y', '@knolo/mcp@0.2.7', '--config', '/etc/knolo-mcp.json'],
  ...extra,
});

test('accepts an mcpServers shape with a pinned package', () => {
  const doc = { mcpServers: { knolo: pinned() } };
  assert.deepEqual(checkDocument('a.json', doc)[0].violations, []);
});

test('accepts the Crush mcp shape', () => {
  const doc = { mcp: { knolo: { type: 'stdio', ...pinned(), timeout: 30 } } };
  assert.deepEqual(checkDocument('crush/mcp_config.json', doc)[0].violations, []);
});

test('rejects an unpinned package', () => {
  const doc = { mcpServers: { knolo: { command: 'npx', args: ['-y', '@knolo/mcp', '--config', '/x.json'] } } };
  const [result] = checkDocument('b.json', doc);
  assert.equal(result.violations.length, 1);
  assert.match(result.violations[0], /unpinned/);
});

test('rejects a relative --config target', () => {
  const doc = { mcpServers: { knolo: { command: 'npx', args: ['-y', '@knolo/mcp@0.2.7', '--config', 'knolo-mcp.json'] } } };
  const [result] = checkDocument('c.json', doc);
  assert.match(result.violations[0], /absolute path/);
});

test('rejects --allow-private', () => {
  const doc = { mcpServers: { knolo: { command: 'npx', args: ['-y', '@knolo/mcp@0.2.7', '--config', '/x.json', '--allow-private'] } } };
  const [result] = checkDocument('d.json', doc);
  assert.match(result.violations[0], /allow-private/);
});

test('ignores entries that are not Knolo', () => {
  const doc = { mcpServers: { other: { command: 'uvx', args: ['some-server'] } } };
  assert.deepEqual(knoloEntries(doc), []);
  assert.deepEqual(checkDocument('e.json', doc), []);
});

test('strict mode flags a pin that differs from the workspace version', () => {
  const doc = { mcpServers: { knolo: pinned() } };
  const [result] = checkDocument('f.json', doc, '0.2.8');
  assert.match(result.violations[0], /does not match the workspace version 0.2.8/);
});

test('strict mode accepts a matching pin', () => {
  const doc = { mcpServers: { knolo: pinned() } };
  assert.deepEqual(checkDocument('g.json', doc, '0.2.7')[0].violations, []);
});

test('checkEntry reports every violation at once', () => {
  const violations = checkEntry({ command: 'npx', args: ['-y', '@knolo/mcp', '--config', 'rel.json', '--allow-private'] });
  assert.equal(violations.length, 3);
});
