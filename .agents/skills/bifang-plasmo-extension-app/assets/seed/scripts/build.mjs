import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { parseEnv } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppConfig } from '../src/config/environment.schema.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(path.join(root, file), 'utf8');
const json = file => JSON.parse(read(file));
const [operation, requestedTarget, ...rest] = process.argv.slice(2);
const targets = json('extension-targets.json');
const supported = { 'chrome-mv3': 3, 'firefox-mv2': 2 };
if (!Array.isArray(targets) || !targets.length || targets.length !== new Set(targets).size ||
    targets.some(target => !Object.hasOwn(supported, target))) throw new Error('扩展目标配置无效');
const development = operation === 'dev';
const selection = requestedTarget ?? (development ? targets[0] : 'all');
if (rest.length || !['dev', 'build', 'package'].includes(operation) ||
    ((development || selection !== 'all') && !targets.includes(selection))) {
  throw new Error('用法：pnpm dev，或 pnpm run build/package [all|已启用的浏览器目标]');
}
const { version } = json('package.json');
if (typeof version !== 'string' || !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.test(version) ||
    version === '0.0.0' || version.split('.').some(part => Number(part) > 65535)) {
  throw new Error('扩展 package.json.version 须为 Chrome 兼容的三段版本');
}
const stage = development ? 'dev' : process.env.BIFANG_STAGE ?? 'release';
if (!development && !['test', 'beta', 'release'].includes(stage)) throw new Error('扩展构建的 BIFANG_STAGE 应为 test、beta 或 release');
const profile = '.env.' + stage;
const settings = parseEnv(read(profile));
if (settings.PLASMO_PUBLIC_APP_ENV !== stage) throw new Error(profile + ' 的 PLASMO_PUBLIC_APP_ENV 应为 ' + stage);
const { apiBaseUrl } = createAppConfig({ appEnv: settings.PLASMO_PUBLIC_APP_ENV, apiBaseUrl: settings.PLASMO_PUBLIC_API_BASE_URL,
  logLevel: settings.PLASMO_PUBLIC_LOG_LEVEL, requestTimeoutMs: settings.PLASMO_PUBLIC_REQUEST_TIMEOUT_MS });
const api = apiBaseUrl ? new URL(apiBaseUrl) : null;
if (api?.hostname.includes('*')) throw new Error('扩展服务地址须使用明确主机名');
const publicSettings = Object.fromEntries(Object.entries(settings).filter(([key]) => key.startsWith('PLASMO_PUBLIC_')));
const windows = process.platform === 'win32';
for (const target of selection === 'all' ? targets : [selection]) {
  const chrome = supported[target] === 3;
  // Firefox 的匹配规则不支持端口。应用客户端仍将请求限定在配置的完整 API 地址。
  const port = api && chrome ? ':' + (api.port || (api.protocol === 'https:' ? '443' : '80')) : '';
  const hostPermission = api ? api.protocol + '//' + api.hostname + port + '/*' : '';
  const args = ['exec', 'plasmo', development ? 'dev' : 'build', '--target=' + target, '--tag=' + stage,
    '--build-path=build', '--src-path=src', '--env=' + profile];
  if (operation === 'package') args.push('--zip');
  // All arguments come from validated stage and target names. Windows needs a shell for pnpm.cmd.
  const command = windows ? ['pnpm', ...args].join(' ') : 'pnpm';
  const result = spawnSync(command, windows ? [] : args, {
    cwd: root, stdio: 'inherit', shell: windows, env: { ...process.env, ...publicSettings, BIFANG_STAGE: stage,
      PLASMO_PUBLIC_BUILD_VERSION: version, BIFANG_EXTENSION_API_HOST_PERMISSION: hostPermission },
  });
  if (result.error || result.status !== 0) throw new Error('Plasmo 构建失败：' + target, { cause: result.error });
  if (development) continue;
  const prefix = 'build/' + target + '-' + stage;
  const built = json(prefix + '/manifest.json');
  const action = chrome ? 'action' : 'browser_action';
  if (built.manifest_version !== supported[target] || built.version !== version ||
      built[action]?.default_popup !== 'popup.html' || built.options_ui?.page !== 'options.html' ||
      (chrome ? 'browser_action' in built : 'action' in built || 'host_permissions' in built)) {
    throw new Error('扩展构建产物不符合入口或 manifest 合同：' + target);
  }
  if (hostPermission && !built[chrome ? 'host_permissions' : 'permissions']?.includes(hostPermission)) {
    throw new Error('扩展构建产物缺少本次 API 主机权限：' + target);
  }
  if (operation === 'package' && !statSync(path.join(root, prefix + '.zip')).size) {
    throw new Error('扩展 ZIP 为空：' + target);
  }
}
