import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {derivePreviewContexts} from '../tooling/reference-preview-context.mjs';
import {compileSheet, compileStyle} from '../tooling/reference-sheets.mjs';
import {paletteContrast} from '../tooling/reference-palette.mjs';
import {parsePinnedAnalysis} from '../tooling/import-references.mjs';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('Notion dark-context wrappers preserve every original sample declaration and source citation', async () => {
  const study = JSON.parse(await read('collections/reference/notion/study.json'));
  const {evidence} = parsePinnedAnalysis(await read('collections/reference/notion/DESIGN.md'), 'notion');
  const config = JSON.parse(await read('tooling/reference-preview-contexts.json')).studies.notion;
  const baseline = compileSheet(study, evidence), corrected = compileSheet(study, evidence, undefined, undefined, undefined, config);
  assert.equal(corrected.report.sourceSha256, baseline.report.sourceSha256);
  assert.deepEqual(corrected.report.recipes.map(r => r.properties), baseline.report.recipes.map(r => r.properties));
  const contexts = corrected.report.recipes.filter(r => r.previewContext);
  assert.deepEqual(contexts.map(r => r.name), ['button-on-dark', 'button-secondary-on-dark']);
  for (const recipe of contexts) {
    assert.equal(recipe.previewContext.canvas.sourcePath, 'colors.brand-navy');
    assert.equal(recipe.previewContext.canvas.value, '#0a1530');
    assert.ok(recipe.previewContext.canvas.line > 0);
    assert.equal(recipe.previewContext.classification, 'authored-preview-context');
    const original = compileStyle(study.analysis.components[recipe.name], study.analysis);
    assert.ok(corrected.html.includes(original.style));
  }
  assert.equal(corrected.report.recipes.find(r => r.name === 'button-dark').previewContext, undefined);
  assert.ok(paletteContrast('#ffffff', '#0a1530') > 4.5);
  assert.equal((corrected.html.match(/data-preview-context="authored"/g) ?? []).length, 2);
  assert.match(corrected.html, /Authored dark preview stage/);
});

test('preview context fails closed on stale source, unknown recipes, unproven and unsafe colors', () => {
  const study = {id:'test', source:{sha256:'abc'}}, analysis = {colors:{dark:'#111111', light:'#ffffff'}, components:{'button-on-dark':{}}};
  const evidence = {'colors.dark':{line:1}, 'colors.light':{line:2}};
  const entry = {canvasSourcePath:'colors.dark', inkSourcePath:'colors.light', reviewedAt:'2026-11-08', reason:'Explicit context'};
  const config = {sourceSha256:'abc', recipes:{'button-on-dark':entry}};
  assert.equal(Object.keys(derivePreviewContexts(config, study, analysis, evidence)).length, 1);
  assert.deepEqual(derivePreviewContexts(undefined, study, analysis), {});
  assert.throws(() => derivePreviewContexts({...config, sourceSha256:'stale'}, study, analysis, evidence), /hash mismatch/);
  assert.throws(() => derivePreviewContexts({...config, recipes:{unknown:entry}}, study, analysis, evidence), /Unknown/);
  assert.throws(() => derivePreviewContexts(config, study, analysis, {}), /source evidence/);
  assert.throws(() => derivePreviewContexts(config, study, {...analysis, colors:{...analysis.colors, dark:'#111;position:fixed'}}, evidence), /Unsafe/);
  assert.throws(() => derivePreviewContexts({...config, recipes:{'button-on-dark':{...entry, canvasSourcePath:'colors.__proto__'}}}, study, analysis, evidence), /source path/);
  assert.throws(() => derivePreviewContexts(config, study, {...analysis, colors:{dark:'#fff', light:'#fff'}}, evidence), /contrast/);
});
