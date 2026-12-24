import { resolve } from 'node:path';

export function guidesDirFromArgs(args: string[], envDir: string | undefined, cwd: string): string {
  const flagIndex = args.indexOf('--dir');
  const flagged = flagIndex >= 0 ? args[flagIndex + 1] : undefined;
  const inline = args.find((arg) => arg.startsWith('--dir='));
  const positional = args.find((arg) => !arg.startsWith('-'));
  const chosen = flagged ?? inline?.slice('--dir='.length) ?? positional ?? envDir ?? cwd;
  return resolve(cwd, chosen);
}
