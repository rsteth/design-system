/** Local renderer regression only. Never visits the original brand sites. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdir, writeFile, realpath} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {paletteContrast} from '../../tooling/reference-palette.mjs';

const root=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const out=resolve(root,'review/notion-preview-context');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const baseline=execFileSync('git',['show','5947e0a3163cb440dfd19d46e541bbe0c5d4223b:collections/reference-sheets/notion/index.html'],{cwd:root,encoding:'utf8'});
const server=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname.split('/').some(p=>p.startsWith('.')||p==='node_modules'))throw new Error('Private path');
  if(pathname==='/collections/reference-sheets/notion/before.html'){res.setHeader('Content-Type','text/html');res.end(baseline);return;}
  const file=await realpath(resolve(root,'.'+pathname));
  if(!file.startsWith(root+sep))throw new Error('Traversal');
  res.setHeader('Content-Type',({'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.json':'application/json'})[extname(file)]??'text/plain');
  res.end(await readFile(file));
 }catch{res.writeHead(404).end('Not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port, errors=[], external=[], runs=[], captures=[];
const hex=rgb=>'#'+rgb.match(/\d+/g).slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('');
let browser;
try{
 await mkdir(out,{recursive:true});
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await context.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin===base||['data:','blob:'].includes(url.protocol))return route.continue();
  external.push(url.origin+url.pathname);return route.abort();
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const capture=async(name,target,viewport)=>{
  const path=resolve(out,name+'.png');await target.screenshot({path});
  captures.push({file:name+'.png',viewport,sha256:createHash('sha256').update(await readFile(path)).digest('hex')});
 };
 for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const phase of ['before','after']){
   await page.goto(base+'/collections/reference-sheets/notion/'+(phase==='before'?'before.html':'index.html'));
   await page.locator('html[data-workbench-ready=true]').waitFor();
   await page.getByLabel('Find a recipe').fill('on-dark');
   assert.equal(await page.locator('.recipe:not([hidden])').count(),3);
   const secondary=page.locator('[data-name="button-secondary-on-dark"]');
   const properties=await secondary.evaluate(card=>{
    const stage=getComputedStyle(card.querySelector('.preview')),sample=getComputedStyle(card.querySelector('.sample'));
    return {canvas:stage.backgroundColor,text:sample.color,background:sample.backgroundColor};
   });
   assert.equal(properties.text,'rgb(255, 255, 255)');
   assert.equal(properties.background,'rgba(0, 0, 0, 0)');
   if(phase==='before')assert.equal(paletteContrast(hex(properties.text),hex(properties.canvas)),1);
   else{
    assert.equal(properties.canvas,'rgb(10, 21, 48)');
    assert.ok(paletteContrast(hex(properties.text),hex(properties.canvas))>=4.5);
    assert.equal(await page.locator('[data-name="button-dark"] .preview').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
    const whiteButton=page.locator('[data-name="button-on-dark"] .sample');
    assert.equal(await whiteButton.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
    assert.ok(paletteContrast('#ffffff',hex(properties.canvas))>=3);
    const button=secondary.locator('.sample');
    await button.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
    assert.equal(await button.evaluate(e=>e.matches(':focus-visible')),true);
    assert.equal(await button.evaluate(e=>getComputedStyle(e).outlineColor),'rgb(255, 255, 255)');
    await page.keyboard.press('Space');
    assert.match(await secondary.locator('.local-status').innerText(),/Nothing sent or saved/);
    assert.equal(await page.locator('.snapshot-notice a').getAttribute('href'),'#supplements');
    assert.match(await page.locator('#supplements').innerText(),/Exact colors/);
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await capture('notion-'+phase+'-'+viewport.width,page.locator('#recipes .recipes'),viewport);
   runs.push({phase,viewport,...properties});
  }
  await page.goto(base+'/collections/reference-sheets/cursor/index.html');
  await page.locator('html[data-workbench-ready=true]').waitFor();
  assert.match(await page.locator('.snapshot-notice').innerText(),/off-white download actions/);
  assert.match(await page.locator('#supplements').innerText(),/active preference was not measured/);
  assert.equal(await page.locator('.supplement-sample').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 // Confirm the source-derived stage still works inside the real opaque workbench iframe.
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(base+'/apps/studio/index.html?library=references&collection=reference-notion&section=components');
 await page.getByLabel('Collection',{exact:true}).waitFor();
 await page.getByLabel('Collection',{exact:true}).selectOption('reference-notion');
 const frame=page.frameLocator('iframe');await frame.locator('html[data-workbench-ready=true]').waitFor();
 await frame.getByLabel('Find a recipe').fill('on-dark');
 assert.equal(await frame.locator('[data-name="button-secondary-on-dark"] .preview').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(10, 21, 48)');
 assert.equal(await page.locator('iframe').getAttribute('sandbox'),'allow-scripts');
 await frame.locator('#recipes').evaluate(e=>e.scrollIntoView());
 await capture('notion-workbench-desktop',page,{width:1440,height:1000});
 await page.getByLabel('Viewport',{exact:true}).selectOption('mobile');
 await frame.locator('html[data-workbench-ready=true]').waitFor();
 await frame.getByLabel('Find a recipe').fill('on-dark');
 await frame.locator('#recipes').evaluate(e=>e.scrollIntoView());
 assert.equal(await frame.locator('[data-name="button-secondary-on-dark"] .preview').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(10, 21, 48)');
 await capture('notion-workbench-mobile',page,{workbench:'mobile',outerWidth:1440,outerHeight:1000});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile(resolve(out,'results.json'),JSON.stringify({timestamp:new Date().toISOString(),scope:'Local authored renderer QA; not current brand-site measurements',sourceSnapshot:'5947e0a3163cb440dfd19d46e541bbe0c5d4223b',runs,captures,errors,externalRequests:external},null,2)+'\n');
 console.log('PASS: before/after desktop/mobile context contrast; unchanged sample colors; focus and local feedback; dated notices; real workbench iframe; no external requests, overflow or page errors.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
