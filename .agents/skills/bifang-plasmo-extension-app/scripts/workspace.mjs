import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { open } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const markers = ['package.json', 'src/popup.tsx', 'src/options.tsx', 'locales/en/messages.json'];
const supported = ['chrome-mv3', 'firefox-mv2'];

async function sharedFrontend(skillResource) {
  return import(skillResource('react.foundation', 'scripts/frontend.mjs').href);
}

function projectTargets(platforms) {
  const targets = supported.filter(target => platforms.includes(target));
  if (!targets.length) throw new Error('Extension 请选择 chrome-mv3、firefox-mv2 中的一个或两个');
  return targets;
}

function localizedMessage(text) {
  return { message: text.replaceAll('$', () => '$$') };
}

function assertLocaleLimits(identity, description, descriptionZh) {
  for (const [locale, name, desc] of [
    ['en', identity.nameEn, description],
    ['zh_CN', identity.nameZh, descriptionZh],
  ]) {
    if (Array.from(name).length > 75 || Array.from(desc).length > 132) {
      throw new Error('扩展名称最多 75 个字符，描述最多 132 个字符：' + locale);
    }
  }
}

export async function validateOptions(context) {
  const { validateFrontendOptions } = await sharedFrontend(context.skillResource);
  const targets = projectTargets(context.identity.targetPlatforms);
  const validated = validateFrontendOptions(context);
  assertLocaleLimits(context.identity, validated.description, validated.descriptionZh);
  return { ...validated, targets };
}

export async function inspectBackend({ root, skillResource }) {
  const { inspectFrontendBackend } = await sharedFrontend(skillResource);
  return inspectFrontendBackend(root, 'extension', 'PLASMO_PUBLIC', markers);
}

export async function renderBackend({ root, baseUrls, skillResource }) {
  const { renderFrontendBackend } = await sharedFrontend(skillResource);
  return renderFrontendBackend(root, 'extension', 'PLASMO_PUBLIC', markers, baseUrls);
}

export async function initialize(context) {
  const { initializeFrontend, writeJson } = await sharedFrontend(context.skillResource);
  const targets = projectTargets(context.identity.targetPlatforms);
  const { member, id, brand, manifest, serverMode } = initializeFrontend(context, 'extension', 'PLASMO_PUBLIC', assets);
  assertLocaleLimits(context.identity, brand.identity.en.projectDescription, brand.identity.zh.projectDescription);
  const iconDir = path.join(member, 'assets');
  mkdirSync(iconDir, { recursive: true });
  writeFileSync(path.join(iconDir, 'icon.png'), context.scaffoldIcon('icon.png'), { flag: 'wx' });
  for (const [locale, names] of [['en', brand.identity.en], ['zh_CN', brand.identity.zh]]) {
    const localized = { projectName: localizedMessage(names.projectName), projectDescription: localizedMessage(names.projectDescription) };
    const bytes = JSON.stringify(localized, null, 2).replaceAll('$', '\\u0024') + '\n';
    writeFileSync(path.join(member, 'locales', locale, 'messages.json'), bytes);
  }
  const dev = target => 'node scripts/build.mjs dev ' + target;
  const scriptFor = target => target === 'firefox-mv2' ? 'dev:firefox' : 'dev:chrome';
  const scripts = { ...manifest.scripts, dev: dev(targets[0]) };
  delete scripts['dev:firefox'];
  delete scripts['dev:chrome'];
  for (const extra of targets.slice(1)) scripts[scriptFor(extra)] = dev(extra);
  writeJson(member, 'package.json', { ...manifest, scripts, name: id, displayName: brand.name, description: brand.description });
  writeJson(member, 'extension-targets.json', targets);
  return { member: id, targets, serverMode };
}

function available(member) {
  const file = path.join(member, 'extension-targets.json');
  if (!existsSync(file)) throw new Error('Extension 成员缺少 extension-targets.json，请登记浏览器目标');
  const targets = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(targets) || !targets.length || targets.length !== new Set(targets).size ||
      targets.some(target => !supported.includes(target))) throw new Error('扩展目标配置无效');
  return targets;
}

export async function check({ root, skillResource }) {
  const { locateMember, manifestVersion, readJson } = await sharedFrontend(skillResource);
  const member = locateMember(root, 'extension', markers);
  const manifest = readJson(member, 'package.json');
  if (!manifest.devDependencies?.plasmo || !manifest.manifest || Object.hasOwn(manifest.manifest, 'manifest_version')) {
    throw new Error('需要按目标生成 manifest 的 Plasmo Extension 成员');
  }
  manifestVersion(member, true);
  const cwd = path.relative(root, member).split(path.sep).join('/') || '.';
  const targets = available(member);
  const scriptFor = target => target === 'firefox-mv2' ? 'dev:firefox' : 'dev:chrome';
  const development = targets.map((target, index) => ({
    id: target, cwd, command: 'pnpm', args: ['run', index === 0 ? 'dev' : scriptFor(target)],
  }));
  const hasScripts = development.every(route => {
    const script = manifest.scripts?.[route.args[1]];
    return typeof script === 'string' && script.trim();
  });
  return { member: cwd, host: 'plasmo', packageManager: 'pnpm', targets,
    ...(hasScripts ? { workspace: { technologies: ['Plasmo', 'React', 'TypeScript', 'WebExtension'], development } } : {}),
    unit: { cwd, command: 'pnpm', args: ['run', 'test', '--reporter=json'], reporter: 'vitest-json' },
    ...(typeof manifest.scripts?.package === 'string' && manifest.scripts.package.trim() ? {} : { ready: { package: false } }),
  };
}

export async function renderVersion({ root, skillResource, expectedVersion, editJsonVersion }) {
  const { locateMember, validateManifestVersion } = await sharedFrontend(skillResource);
  validateManifestVersion(expectedVersion, true);
  const member = locateMember(root, 'extension', markers);
  editJsonVersion(path.relative(root, path.join(member, 'package.json')));
}

export async function version({ root, skillResource }) {
  const { locateMember, manifestVersion } = await sharedFrontend(skillResource);
  return manifestVersion(locateMember(root, 'extension', markers), true);
}

export async function packageTargets({ root, skillResource }) {
  const { locateMember } = await sharedFrontend(skillResource);
  return available(locateMember(root, 'extension', markers));
}

export async function ship({ root, target, stage = 'release', skillResource }) {
  const { locateMember } = await sharedFrontend(skillResource);
  const cwd = locateMember(root, 'extension', markers);
  const targets = available(cwd);
  if (!targets.includes(target)) throw new Error('Extension 打包目标须已启用');
  if (stage === 'test' && !existsSync(path.join(cwd, '.env.test'))) throw new Error('扩展 test 打包需要 .env.test');
  const tag = stage === 'test' || existsSync(path.join(cwd, '.env.release')) ? stage : 'prod';
  const artifacts = [path.join(cwd, 'build', target + '-' + tag + '.zip')];
  return { cwd, command: 'pnpm', args: ['run', 'package', target], artifacts };
}

export async function collectArtifacts({ route }) {
  const [zip] = route.artifacts;
  const info = lstatSync(zip, { throwIfNoEntry: false });
  if (!info?.isFile() || info.size < 22) throw new Error('扩展 ZIP 缺失或不完整：' + zip);
  const file = await open(zip, 'r');
  try {
    const header = Buffer.alloc(4);
    await file.read(header, 0, 4, 0);
    // The ZIP end record is 22 bytes followed by an optional 16-bit-length comment.
    const tail = Buffer.alloc(Math.min(info.size, 22 + 65535));
    await file.read(tail, 0, tail.length, info.size - tail.length);
    if (header.readUInt32LE() === 0x04034b50) {
      for (let i = tail.length - 22; i >= 0; i--) {
        if (tail.readUInt32LE(i) === 0x06054b50 && tail.readUInt16LE(i + 10) > 0 &&
            i + 22 + tail.readUInt16LE(i + 20) === tail.length) return [zip];
      }
    }
    throw new Error('扩展 ZIP 文件头或目录结束记录无效：' + zip);
  } finally {
    await file.close();
  }
}
