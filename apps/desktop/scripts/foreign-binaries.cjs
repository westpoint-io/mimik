const { openSync, readSync, closeSync, statSync, readdirSync } = require('node:fs');
const { join, relative } = require('node:path');

const MACHO_ARCH = { 0x01000007: 'x64', 0x0100000c: 'arm64', 7: 'ia32', 12: 'armv7l' };
const ELF_ARCH = { 0x3e: 'x64', 0xb7: 'arm64', 0x03: 'ia32', 0x28: 'armv7l' };
const PE_ARCH = { 0x8664: 'x64', 0xaa64: 'arm64', 0x014c: 'ia32', 0x01c0: 'armv7l' };
const FORMAT_FOR = { darwin: 'macho', win32: 'pe', linux: 'elf' };

function classify(file) {
  let fd;
  try {
    fd = openSync(file, 'r');
  } catch {
    return null;
  }
  try {
    const head = Buffer.alloc(64);
    if (readSync(fd, head, 0, 64, 0) < 20) return null;
    const magic = head.readUInt32BE(0);

    if (magic === 0xcafebabe || magic === 0xcafebabf) {
      const entry = magic === 0xcafebabf ? 32 : 20;
      const count = head.readUInt32BE(4);
      if (count === 0 || count > 32) return { format: 'macho', arch: 'universal', slices: null };
      const table = Buffer.alloc(count * entry);
      if (readSync(fd, table, 0, table.length, 8) < table.length) {
        return { format: 'macho', arch: 'universal', slices: null };
      }
      const slices = [];
      for (let i = 0; i < count; i += 1) {
        slices.push(MACHO_ARCH[table.readUInt32BE(i * entry)] ?? 'unknown');
      }
      return { format: 'macho', arch: 'universal', slices };
    }
    if (magic === 0xbebafeca) return { format: 'macho', arch: 'universal', slices: null };
    if (magic === 0xcffaedfe || magic === 0xcefaedfe) {
      return { format: 'macho', arch: MACHO_ARCH[head.readUInt32LE(4)] ?? 'unknown' };
    }
    if (magic === 0xfeedfacf || magic === 0xfeedface) {
      return { format: 'macho', arch: MACHO_ARCH[head.readUInt32BE(4)] ?? 'unknown' };
    }
    if (head.readUInt32BE(0) === 0x7f454c46) {
      return { format: 'elf', arch: ELF_ARCH[head.readUInt16LE(18)] ?? 'unknown' };
    }
    if (head.readUInt16BE(0) === 0x4d5a) {
      const peOffset = head.readUInt32LE(0x3c);
      const coff = Buffer.alloc(6);
      if (readSync(fd, coff, 0, 6, peOffset) < 6) return null;
      if (coff.readUInt32BE(0) !== 0x50450000) return null;
      return { format: 'pe', arch: PE_ARCH[coff.readUInt16LE(4)] ?? 'unknown' };
    }
    return null;
  } finally {
    closeSync(fd);
  }
}

function walk(dir, found) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) walk(full, found);
    else if (entry.isFile() && statSync(full).size >= 64) found.push(full);
  }
  return found;
}

function findForeignBinaries(root, platform, arch) {
  const wanted = FORMAT_FOR[platform];
  if (!wanted) throw new Error(`Unknown platform ${platform}.`);
  const foreign = [];
  for (const file of walk(root, [])) {
    const info = classify(file);
    if (!info) continue;
    const fits =
      info.arch === arch ||
      (info.arch === 'universal' && (info.slices === null || info.slices.includes(arch)));
    if (info.format === wanted && fits) continue;
    foreign.push({ file, relative: relative(root, file), ...info });
  }
  return foreign;
}

exports.classify = classify;
exports.findForeignBinaries = findForeignBinaries;
exports.walkFiles = (root) => walk(root, []);

if (require.main === module) {
  const [root, platform, arch] = process.argv.slice(2);
  if (!root || !platform || !arch) {
    console.error('usage: foreign-binaries.cjs <root> <platform> <arch>');
    process.exit(2);
  }
  const foreign = findForeignBinaries(root, platform, arch);
  for (const item of foreign) console.error(`${item.relative} is ${item.format} ${item.arch}`);
  console.log(`${foreign.length} foreign binaries under ${root} for ${platform}-${arch}`);
  process.exit(foreign.length === 0 ? 0 : 1);
}
