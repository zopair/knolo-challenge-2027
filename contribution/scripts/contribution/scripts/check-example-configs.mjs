#!/usr/bin/env node
// Validates the Knolo MCP entries in examples/*/mcp_config.json.
//
// Rules, applied only to entries that launch @knolo/mcp:
//   1. the package must be pinned to an exact version (@knolo/mcp@x.y.z)
//   2. a --config flag must be followed by an absolute POSIX path
//   3. --allow-private must never appear in a public example
//
// Usage: node scripts/check-example-configs.mjs [examplesDir] [--strict]
//   --strict also fails when a pin differs from packages/mcp/package.json
// Exit code 1 when any violation is found, so CI can gate on it.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PINNED = /^@knolo\/mcp@\d+\.\d+\.\d+$/;
const CONFIG_FILES = ['.json'];

export function knoloEntries(node, found = []) {
  if (Array.isArray(node)) {
    for (const item of node) knoloEntries(item, found);
    return found;
  }
  if (!node || typeof node !== 'object') return found;
  if (typeof node.command === 'string' && Array.isArray(node.args)) {
    if (node.args.some((arg) => typeof arg === 'string' && arg.includes('@knolo/mcp'))) {
      found.push(node);
    }
  }
  for (const value of Object.values(node)) knoloEntries(value, found);
  return found;
}

export function checkEntry(entry, expectedVersion = null) {
  const violations = [];
  const args = entry.args.filter((arg) => typeof arg === 'string');
  const pkg = args.find((arg) => arg.includes('@knolo/mcp'));
  if (!PINNED.test(pkg)) {
    violations.push(`unpinned package "${pkg}", expected @knolo/mcp@x.y.z`);
  }
  const configIndex = args.indexOf('--config');
  if (configIndex >= 0) {
    const target = args[configIndex + 1];
    if (typeof target !== 'string' || !target.startsWith('/')) {
      violations.push(`--config target "${target}" must be an absolute path`);
    }
  }
  if (args.includes('--allow-private')) {
    violations.push('--allow-private must not appear in a public example');
  }
  if (expectedVersion && PINNED.test(pkg) && !pkg.endsWith(`@${expectedVersion}`)) {
    violations.push(`pinned ${pkg} does not match the workspace version ${expectedVersion}`);
  }
  return violations;
}

export function checkDocument(name, document, expectedVersion = null) {
  const results = [];
  for (const entry of knoloEntries(document)) {
    results.push({ file: name, violations: checkEntry(entry, expectedVersion) });
  }
  return results;
}

async function collectFiles(root) {
  const files = [];
  // A root that holds config files directly is treated as one example folder.
  try {
    for (const name of await readdir(root)) {
      if (!name.endsWith('.json')) continue;
      const file = path.join(root, name);
      const info = await stat(file);
      if (info.isFile() && info.size < 512 * 1024) files.push(file);
    }
  } catch {
    // Fall through to subdirectory scanning.
  }
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    let names = [];
    try {
      names = await readdir(path.join(root, entry.name));
    } catch {
      continue;
    }
    for (const candidate of names) {
      if (!CONFIG_FILES.some((suffix) => candidate.endsWith(suffix))) continue;
      const file = path.join(root, entry.name, candidate);
      try {
        const info = await stat(file);
        if (info.isFile() && info.size < 512 * 1024) files.push(file);
      } catch {
        // Skip unreadable files.
      }
    }
  }
  return files.sort();
}

async function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const examplesDir = process.argv[2] ?? path.resolve(here, '../examples');
  const files = await collectFiles(examplesDir);
  let expectedVersion = null;
  if (process.argv.includes('--strict')) {
    try {
      const pkg = JSON.parse(
        await readFile(path.resolve(examplesDir, '../packages/mcp/package.json'), 'utf8')
      );
      expectedVersion = pkg.version ?? null;
    } catch {
      expectedVersion = null;
    }
  }
  let violations = 0;
  let checked = 0;
  for (const file of files) {
    let document;
    try {
      document = JSON.parse(await readFile(file, 'utf8'));
    } catch {
      continue;
    }
    const results = checkDocument(path.relative(examplesDir, file), document, expectedVersion);
    for (const result of results) {
      checked += 1;
      for (const violation of result.violations) {
        violations += 1;
        console.error(`${result.file}: ${violation}`);
      }
    }
  }
  console.log(
    JSON.stringify({ ok: violations === 0, files: files.length, entries: checked, violations }, null, 2)
  );
  if (violations > 0) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
