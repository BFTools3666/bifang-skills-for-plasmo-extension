import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const markers = ['package.json', 'src/popup.tsx', 'src/options.tsx', 'locales/en/messages.json'];
const supported = ['chrome-mv3', 'firefox-mv2'];

async function sharedFrontend(skillResource) {
  return import(skillResource('react.foundation', 'scripts/frontend.mjs').href);
}

function projectTargets(platforms) {
  if (platforms.includes('extension')) {
    if (platforms.length > 1) {
      throw new Error('Extension 选择 extension（双目标）时无需重复选择单个浏览器目标');
    }
    return supported;
  }
  const targets = supported.filter(target => platforms.includes(target));
  if (!targets.length) throw new Error('Extension 请选择 chrome-mv3、firefox-mv2 或 extension（双目标）');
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

export const validateBackendOptions = validateOptions;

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
  const scripts = { ...manifest.scripts, dev: dev(targets[0]) };
  if (targets.includes('firefox-mv2')) scripts['dev:firefox'] = dev('firefox-mv2');
  else delete scripts['dev:firefox'];
  writeJson(member, 'package.json', { ...manifest, scripts, name: id, displayName: brand.name, description: brand.description });
  writeJson(member, 'extension-targets.json', targets);
  return { member: id, targets, serverMode };
}

function locateExtension(root) {
  const nested = path.join(root, path.basename(root) + '_extension');
  const state = lstatSync(nested, { throwIfNoEntry: false });
  const member = state ? nested : root;
  if (state && !state.isDirectory()) throw new Error('extension 成员应为普通目录');
  for (const marker of markers) {
    let current = member;
    const parts = marker.split('/');
    for (const [index, part] of parts.entries()) {
      current = path.join(current, part);
      const entry = lstatSync(current, { throwIfNoEntry: false });
      if (!(index === parts.length - 1 ? entry?.isFile() : entry?.isDirectory())) {
        throw new Error('extension 成员缺少普通文件：' + marker);
      }
    }
  }
  return member;
}

function available(member) {
  const file = path.join(member, 'extension-targets.json');
  const targets = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : supported;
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
  const development = [{ id: targets[0], cwd, command: 'pnpm', args: ['run', 'dev'] }];
  if (targets.length > 1) development.push({ id: 'firefox-mv2', cwd, command: 'pnpm', args: ['run', 'dev:firefox'] });
  const hasScripts = development.every(route => {
    const script = manifest.scripts?.[route.args[1]];
    return typeof script === 'string' && script.trim();
  });
  return { member: cwd, host: 'plasmo', targets,
    ...(hasScripts ? { workspace: { technologies: ['Plasmo', 'React', 'TypeScript', 'WebExtension'], development } } : {}),
    unit: { cwd, command: 'pnpm', args: ['run', 'test', '--reporter=json'], reporter: 'vitest-json' },
  };
}

export async function version({ root, skillResource }) {
  const { locateMember, manifestVersion } = await sharedFrontend(skillResource);
  return manifestVersion(locateMember(root, 'extension', markers), true);
}

export function packageTargets({ root }) {
  return [...available(locateExtension(root)), 'all'];
}

export async function ship({ root, target, stage = 'release', skillResource }) {
  const { locateMember } = await sharedFrontend(skillResource);
  const cwd = locateMember(root, 'extension', markers);
  const targets = available(cwd);
  if (target !== 'all' && !targets.includes(target)) throw new Error('Extension 打包目标须已启用');
  const tag = existsSync(path.join(cwd, '.env.release')) ? stage : 'prod';
  const artifacts = (target === 'all' ? targets : [target])
    .map(browser => path.join(cwd, 'build', browser + '-' + tag + '.zip'));
  return { cwd, command: 'pnpm', args: ['run', 'package', target], artifacts };
}
