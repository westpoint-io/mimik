const { rmSync, readdirSync, rmdirSync } = require('node:fs');
const { join, dirname } = require('node:path');
const { Arch } = require('electron-builder');
const { classify, findForeignBinaries, walkFiles } = require('./foreign-binaries.cjs');
const flipFuses = require('./flip-fuses.cjs');

function resourcesDir({ appOutDir, electronPlatformName, packager }) {
  return electronPlatformName === 'darwin'
    ? join(appOutDir, `${packager.appInfo.productFilename}.app`, 'Contents', 'Resources')
    : join(appOutDir, 'resources');
}

function pruneEmptyParents(dir, stopAt) {
  let current = dir;
  while (current.startsWith(stopAt) && current !== stopAt) {
    try {
      if (readdirSync(current).length > 0) return;
      rmdirSync(current);
    } catch {
      return;
    }
    current = dirname(current);
  }
}

exports.default = async (context) => {
  const platform = context.electronPlatformName;
  const arch = Arch[context.arch];
  const unpacked = join(resourcesDir(context), 'app.asar.unpacked');

  const before = walkFiles(unpacked).filter((file) => classify(file) !== null).length;
  const foreign = findForeignBinaries(unpacked, platform, arch);
  for (const item of foreign) {
    rmSync(item.file, { force: true });
    pruneEmptyParents(dirname(item.file), unpacked);
  }

  const left = findForeignBinaries(unpacked, platform, arch);
  if (left.length > 0) {
    throw new Error(`Foreign binaries survived pruning: ${left.map((i) => i.relative).join(', ')}`);
  }

  const kept = before - foreign.length;
  if (before > 0 && kept === 0) {
    throw new Error(`Pruning left no native binaries at all for ${platform}-${arch}.`);
  }
  if (foreign.length > 0) {
    console.log(`  • removed ${foreign.length} binaries not for ${platform}-${arch}, kept ${kept}`);
  }

  await flipFuses.default(context);
};
