import type { PresetKey } from './patterns';
import type { BlurRule } from './rules';

export interface BlurDetector {
  start(presets: PresetKey[], rules?: BlurRule[]): void;
  updatePresets(presets: PresetKey[]): void;
  updateRules?(rules: BlurRule[]): void;
  unblurAll(): void;
  detach(): void;
  stop(): void;
}
