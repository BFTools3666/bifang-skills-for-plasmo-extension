import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { check, collectArtifacts, initialize, packageTargets, ship, validateOptions, version } from '../.agents/skills/bifang-plasmo-extension-app/scripts/workspace.mjs';
import { detect } from '../.agents/skills/bifang-plasmo-extension-app/scripts/detect-adoption.mjs';

const reactFrontend = new URL('../../bifang-skills-for-react/.agents/skills/bifang-react-foundation/scripts/frontend.mjs', import.meta.url);
const skillResource = (id, relative) => {
  assert.equal(id, 'react.foundation');
  assert.equal(relative, 'scripts/frontend.mjs');
  return reactFrontend;
};

test('plasmo-extension validateOptions, detect, packageTargets, check, version and ship', async t => {
  const plan = { steps: [] };
  const backend = { serverMode: 'none', baseUrls: {} };
  const identity = { projectId: 'ext', nameZh: '扩展', nameEn: 'Extension', targetPlatforms: ['extension'] };
  await assert.rejects(validateOptions({ options: {}, backend, plan, identity, skillResource }), /chrome-mv3、firefox-mv2/u);
  await assert.rejects(validateOptions({
    options: {}, backend, plan, identity: { ...identity, targetPlatforms: ['chrome-mv3'], nameEn: 'E'.repeat(76) }, skillResource,
  }), /最多 75 个字符/u);
  const ok = await validateOptions({
    options: {}, backend, plan, identity: { ...identity, targetPlatforms: ['chrome-mv3', 'firefox-mv2'] }, skillResource,
  });
  assert.deepEqual(ok.targets, ['chrome-mv3', 'firefox-mv2']);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bifang-plasmo-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'locales/en'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
    name: 'ext', version: '1.2.0',
    scripts: { dev: 'node scripts/build.mjs dev chrome-mv3', test: 'vitest run' },
    devDependencies: { plasmo: '^0.90.0' },
    manifest: { name: '__MSG_projectName__' },
  }));
  fs.writeFileSync(path.join(dir, 'src/popup.tsx'), 'export {};\n');
  fs.writeFileSync(path.join(dir, 'src/options.tsx'), 'export {};\n');
  fs.writeFileSync(path.join(dir, 'locales/en/messages.json'), '{}');
  fs.writeFileSync(path.join(dir, 'extension-targets.json'), JSON.stringify(['chrome-mv3']));
  fs.writeFileSync(path.join(dir, '.env.release'), 'PLASMO_PUBLIC_API_BASE_URL=\n');

  const detected = detect({
    directory: '.', dependencies: new Set(['plasmo']),
    files: {
      mark: file => fs.existsSync(path.join(dir, file)),
      readJson: file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')),
    },
  });
  assert.deepEqual(detected, { selection: ['plasmo-extension.adapter'], targets: ['chrome-mv3'] });

  assert.deepEqual(await packageTargets({ root: dir, skillResource }), ['chrome-mv3']);
  const checked = await check({ root: dir, skillResource });
  assert.deepEqual(checked.ready, { package: false });
  assert.equal(checked.host, 'plasmo');
  assert.deepEqual(checked.targets, ['chrome-mv3']);
  assert.equal(await version({ root: dir, skillResource }), '1.2.0');

  await assert.rejects(ship({ root: dir, target: 'chrome-mv3', stage: 'test', skillResource }), /需要 .env.test/u);
  fs.writeFileSync(path.join(dir, '.env.test'), 'PLASMO_PUBLIC_APP_ENV=test\n');
  const testPackage = await ship({ root: dir, target: 'chrome-mv3', stage: 'test', skillResource });
  assert.deepEqual(testPackage.artifacts, [path.join(dir, 'build', 'chrome-mv3-test.zip')]);
  const shipped = await ship({ root: dir, target: 'chrome-mv3', stage: 'beta', skillResource });
  assert.deepEqual(shipped.artifacts, [path.join(dir, 'build', 'chrome-mv3-beta.zip')]);
  await assert.rejects(collectArtifacts({ route: shipped }), /ZIP 缺失/u);
  fs.mkdirSync(path.join(dir, 'build'));
  const [zip] = shipped.artifacts;
  // A ZIP containing a stored manifest.json.
  const archive = Buffer.from('UEsDBBQAAAAAAAAAIQAXYjYlFgAAABYAAAANAAAAbWFuaWZlc3QuanNvbnsibWFuaWZlc3RfdmVyc2lvbiI6M31QSwECFAMUAAAAAAAAACEAF2I2JRYAAAAWAAAADQAAAAAAAAAAAAAAgAEAAAAAbWFuaWZlc3QuanNvblBLBQYAAAAAAQABADsAAABBAAAAAAA=', 'base64');
  fs.writeFileSync(zip, archive.subarray(0, -1));
  await assert.rejects(collectArtifacts({ route: shipped }), /目录结束记录无效/u);
  fs.writeFileSync(zip, archive);
  assert.deepEqual(await collectArtifacts({ route: shipped }), [zip]);
  fs.rmSync(path.join(dir, '.env.release'));
  fs.writeFileSync(path.join(dir, 'extension-targets.json'), JSON.stringify(['firefox-mv2']));
  const legacy = await ship({ root: dir, target: 'firefox-mv2', stage: 'release', skillResource });
  assert.deepEqual(legacy.artifacts, [path.join(dir, 'build', 'firefox-mv2-prod.zip')]);
});

test('seed uses the shared React version line and toolchain ranges', () => {
  const read = url => JSON.parse(fs.readFileSync(url, 'utf8'));
  const catalog = read(new URL('../../bifang-skills-for-react/.agents/skills/bifang-react-foundation/references/registry-candidates.json', import.meta.url));
  const seed = read(new URL('../.agents/skills/bifang-plasmo-extension-app/assets/seed/package.json', import.meta.url));
  const declared = { ...seed.dependencies, ...seed.devDependencies };
  const candidates = { ...catalog.npm, ...catalog.templateOverrides };
  assert.ok(Object.keys(declared).length >= 15);
  for (const [name, version] of Object.entries(declared)) assert.equal(version, candidates[name]?.version, name);
  assert.equal(declared.typescript, catalog.templateOverrides.typescript.version);
  assert.equal(declared['typescript-eslint'], undefined);
  assert.deepEqual(seed.engines, catalog.constraints);
  assert.equal(seed.packageManager, seed.engines.pnpm.replace(/^>=/u, 'pnpm@'));
});

test('generated extension uses prebuilt watcher and image binaries in each service mode', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bifang-plasmo-install-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const serverMode of ['none', 'existing', 'create']) {
    const { member } = await initialize({
      root, skillResource, scaffoldIcon: () => Buffer.alloc(1),
      identity: { projectId: serverMode, nameZh: '扩展', nameEn: 'Extension', targetPlatforms: ['chrome-mv3'] },
      backend: { serverMode, baseUrls: serverMode === 'none' ? {} : { dev: 'https://api.example.test' } },
    });
    const config = fs.readFileSync(path.join(root, member, 'pnpm-workspace.yaml'), 'utf8');
    const allowBuilds = /^allowBuilds:\r?\n((?:[ \t].*(?:\r?\n|$))*)/mu.exec(config)?.[1] ?? '';
    assert.match(allowBuilds, /^ +"@parcel\/watcher": false$/mu, serverMode);
    assert.match(allowBuilds, /^ +sharp: false$/mu, serverMode);
  }
});
