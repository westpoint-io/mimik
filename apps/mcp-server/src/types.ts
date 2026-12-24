import type { BundleManifest } from '@mimik/core/transfer/schema';

export interface GuideEntry {
  id: string;
  file: string;
  manifest: BundleManifest;
  images: Map<string, Blob>;
}

export interface SkippedGuide {
  file: string;
  reason: string;
}

export interface LoadedGuides {
  dir: string;
  entries: GuideEntry[];
  skipped: SkippedGuide[];
}
