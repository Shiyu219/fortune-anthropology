import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

test('required project scripts are defined', async () => {
  const pkg = await readJson(new URL('../package.json', import.meta.url));

  for (const script of ['dev', 'server', 'start', 'test', 'build']) {
    assert.equal(typeof pkg.scripts?.[script], 'string', `missing npm script: ${script}`);
  }
});

test('public repository documentation is present', async () => {
  const files = ['../README.md', '../CONTRIBUTING.md', '../LICENSE', '../.env.example'];

  for (const file of files) {
    const content = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.ok(content.trim().length > 0, `${file} must not be empty`);
  }
});

test('example environment file never contains a real API key', async () => {
  const env = await readFile(new URL('../.env.example', import.meta.url), 'utf8');
  assert.doesNotMatch(env, /sk-[A-Za-z0-9_-]{16,}/, 'possible API key found in .env.example');
});
