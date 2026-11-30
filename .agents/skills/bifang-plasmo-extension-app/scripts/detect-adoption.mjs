import path from 'node:path';

export function detect({ directory, manifest, dependencies, files }) {
  if (!dependencies?.has('plasmo')) return null;
  let targets = [];
  const targetsFile = path.posix.join(directory, 'extension-targets.json');
  if (files.mark(targetsFile)) {
    const registered = files.readJson(targetsFile);
    if (Array.isArray(registered)) targets = registered.filter(target => typeof target === 'string');
  } else {
    targets = [...new Set(Object.values(manifest?.scripts ?? {}).filter(command => typeof command === 'string')
      .flatMap(command => command.match(/\b(?:chrome-mv3|firefox-mv2)\b/gu) ?? []))];
  }
  for (const file of ['src/popup.tsx', 'src/options.tsx', 'locales/en/messages.json']) {
    files.mark(path.posix.join(directory, file));
  }
  return { selection: ['plasmo-extension.adapter'], targets };
}
