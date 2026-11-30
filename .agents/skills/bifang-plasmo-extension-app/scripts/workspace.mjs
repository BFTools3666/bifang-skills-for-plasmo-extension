import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { initializeFrontend, locateMember, manifestVersion, readJson, writeJson } from './frontend.mjs';

const markers = ['package.json', 'src/popup.tsx', 'src/options.tsx', 'locales/en/messages.json'];
const supported = ['chrome-mv3', 'firefox-mv2'];

function projectTargets(platforms) {
  if (platforms.includes('extension')) return supported;
  const targets = supported.filter(target => platforms.includes(target));
  if (!targets.length) throw new Error('Extension 请选择 chrome-mv3、firefox-mv2 或 extension（双目标）');
  return targets;
}

function localizedMessage(text) {
  return { message: text.replaceAll('$', () => '$$') };
}

export function initialize(context) {
  const targets = projectTargets(context.identity.targetPlatforms);
  const { member, id, brand, manifest, serverMode } = initializeFrontend(context, 'extension', 'PLASMO_PUBLIC');
  const assets = path.join(member, 'assets');
  mkdirSync(assets, { recursive: true });
  writeFileSync(path.join(assets, 'icon.png'), context.scaffoldIcon('icon.png'), { flag: 'wx' });
  for (const [locale, names] of [['en', brand.identity.en], ['zh_CN', brand.identity.zh]]) {
    if (Array.from(names.projectName).length > 75 || Array.from(names.projectDescription).length > 132) {
      throw new Error('扩展名称最多 75 个字符，描述最多 132 个字符：' + locale);
    }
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

function available(member) {
  const targets = existsSync(path.join(member, 'extension-targets.json')) ? readJson(member, 'extension-targets.json') : supported;
  if (!Array.isArray(targets) || !targets.length || targets.length !== new Set(targets).size ||
      targets.some(target => !supported.includes(target))) throw new Error('扩展目标配置无效');
  return targets;
}

export function check({ root }) {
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

export function version({ root }) {
  return manifestVersion(locateMember(root, 'extension', markers), true);
}

export function packageTargets({ root }) {
  return [...available(locateMember(root, 'extension', markers)), 'all'];
}

export function ship({ root, target, stage = 'release' }) {
  const cwd = locateMember(root, 'extension', markers);
  const targets = available(cwd);
  if (target !== 'all' && !targets.includes(target)) throw new Error('Extension 打包目标须已启用');
  const tag = existsSync(path.join(cwd, '.env.release')) ? stage : 'prod';
  const artifacts = (target === 'all' ? targets : [target])
    .map(browser => path.join(cwd, 'build', browser + '-' + tag + '.zip'));
  return { cwd, command: 'pnpm', args: ['run', 'package', target], artifacts };
}
