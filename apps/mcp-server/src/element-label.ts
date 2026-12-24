import type { ElementMeta } from '@mimik/core/guides/types';

export function elementLabel(meta: ElementMeta): string {
  const named = meta.ariaLabel ?? meta.label ?? meta.textContent ?? meta.placeholder ?? meta.altText ?? meta.name;
  const parts = [named, meta.tag ? `<${meta.tag}>` : undefined, meta.cssSelector].filter((part): part is string =>
    Boolean(part),
  );
  return parts.join(' · ');
}
