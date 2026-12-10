import {paletteContrast} from './reference-palette.mjs';

/** Review-specific wrapper context, never a replacement for imported sample declarations. */
export function derivePreviewContexts(config, study, analysis, evidence = {}) {
  if (!config) return {};
  if (config.sourceSha256 !== study.source.sha256) throw new Error('Preview context source hash mismatch: ' + study.id);
  const contexts = {};
  const sourceColor = path => {
    if (typeof path !== 'string' || !/^colors\.[a-z][a-z0-9-]*$/i.test(path)) throw new Error('Invalid preview context source path');
    const key = path.slice(7);
    const value = Object.hasOwn(analysis.colors ?? {}, key) ? analysis.colors[key] : undefined;
    if (typeof value !== 'string' || !/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) throw new Error('Unsafe or missing preview context color');
    if (!Number.isInteger(evidence[path]?.line) || evidence[path].line < 1) throw new Error('Preview context requires source evidence');
    return {value, sourcePath: path, line: evidence[path].line};
  };
  for (const [name, entry] of Object.entries(config.recipes ?? {})) {
    if (!Object.hasOwn(analysis.components ?? {}, name)) throw new Error('Unknown preview context recipe: ' + name);
    if (!entry.reason || !/^\d{4}-\d{2}-\d{2}$/.test(entry.reviewedAt ?? '')) throw new Error('Preview context requires review date and reason');
    const canvas = sourceColor(entry.canvasSourcePath), ink = sourceColor(entry.inkSourcePath);
    if (paletteContrast(canvas.value, ink.value) < 4.5) throw new Error('Preview context labels require contrast');
    contexts[name] = {
      classification: 'authored-preview-context',
      reviewedAt: entry.reviewedAt,
      reason: entry.reason,
      canvas, ink,
      style: '--preview-canvas:' + canvas.value + ';--preview-ink:' + ink.value + ';--preview-focus:' + ink.value
    };
  }
  return contexts;
}
