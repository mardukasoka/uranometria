// Optional browser regression suite. Uses an existing Playwright + Chromium, not a runtime dependency.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const base = '/uranometria';
const diagrams = base + '/web/cosmic-web/diagrams/';
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const server = createServer(async (req,res)=>{
  try{
    let name=new URL(req.url,'http://localhost').pathname;
    if(!name.startsWith(base+'/')) {res.writeHead(404).end();return;}
    name=name.slice(base.length);
    if(name.endsWith('/'))name+='index.html';
    const file=path.resolve(root,'.'+name);
    if(!file.startsWith(root+path.sep)) {res.writeHead(404).end();return;}
    const contents=await readFile(file);
    res.writeHead(200,{'Content-Type':MIME[path.extname(file)]??'application/octet-stream'}).end(contents);
  }catch{res.writeHead(404).end();}
});
async function checked(page, sel, pattern) { assert.match(await page.locator(sel).innerText(),pattern); }
async function verify(browser,width,height,mobile){
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const page=await context.newPage();
  const errors=[],external=[],failures=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>failures.push(r.url()));
  page.on('response',r=>{if(r.url().startsWith(origin+diagrams)&&!r.ok()) failures.push(r.status()+' '+r.url());});
  await context.route('**/*',route=>{
    if(route.request().url().startsWith(origin))return route.continue();
    external.push(route.request().url());return route.abort();
  });
  try {
    const response=await page.goto(origin+diagrams+'stellar-transitions.html');
    assert.equal(response.status(),200);
    await page.locator('#plot[viewBox]').waitFor();
    assert.ok(await page.locator('#pathway option').count()>=60);
    assert.equal(await page.locator('#plot').getAttribute('viewBox'),mobile?'0 0 430 470':'0 0 860 485');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
    assert.deepEqual(external,[],'companion has no runtime network dependency');
    assert.deepEqual(failures,[],'all companion resources loaded');

    await page.locator('#layer').selectOption({label:'Novae'});
    await page.locator('#pathway').selectOption('classical-nova');
    await checked(page,'#detail-title',/Classical nova/);
    assert.equal(await page.locator('[data-object]').count(),1);
    await page.locator('#progress').fill('40');
    await checked(page,'#progress-value',/40%/);
    assert.equal(await page.locator('[data-object="classical-nova"] path').count(),1);
    await page.locator('#replay').click();
    await page.waitForFunction(()=>document.querySelector('#progress').valueAsNumber===100);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#progress').fill('25');
    await page.locator('#replay').click();
    await checked(page,'#progress-value',/100%/);

    await page.locator('#layer').selectOption({label:'Compact objects'});
    await page.locator('#pathway').selectOption('black-hole');
    assert.equal(await page.locator('[data-object="black-hole"]').count(),0);
    assert.equal(await page.locator('#replay').isDisabled(),true);
    await checked(page,'#plot-note',/No defensible/);
    await page.locator('[data-view="structure"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#pathway').inputValue(),'black-hole');
    assert.equal(await page.locator('[data-object="black-hole"]').count(),1);
    assert.doesNotMatch(await page.locator('#readout').innerText(),/Mean density/);
    assert.equal(await page.locator('[data-guide="schwarzschild"]').count(),1);
    await page.locator('#guides').uncheck();
    assert.equal(await page.locator('[data-guide="schwarzschild"]').count(),0);
    await page.locator('#guides').check();
    await page.locator('#pathway').selectOption('j0740');
    await checked(page,'#readout',/12\.49/);
    await page.locator('#references').uncheck();
    assert.equal(await page.locator('#pathway option[value="j0740"]').count(),0);
    await page.locator('#references').check();
    assert.equal(await page.locator('#pathway option[value="j0740"]').count(),1);

    await page.locator('[data-view="accretion"]').click();
    await page.locator('#layer').selectOption({label:'Accretion & binaries'});
    await page.locator('#pathway').selectOption('microquasar');
    await checked(page,'#detail-title',/GRS 1915/);
    await page.locator('#acc-mass').fill('20');
    await page.locator('#acc-ratio').fill('0.5');
    await checked(page,'#eddington-result',/2\.520.*39.*1\.260.*39/);
    assert.equal(await page.locator('[data-calculator=true]').count(),1);
    await page.locator('#acc-mass').fill('0');
    await checked(page,'#eddington-result',/Enter a mass/);
    assert.equal(await page.locator('[data-calculator=true]').count(),0);
    await page.locator('#acc-mass').fill('20');
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#export').click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'stellar-atlas-accretion.svg');
    const exported=await readFile(await download.path(),'utf8');
    assert.match(exported,/<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(exported,/viewBox=/);
    assert.match(exported,/GRS 1915/);
    assert.match(exported,/data-calculator="true"/);
    const xml=await page.evaluate(s=>new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror')?.textContent || '',exported);
    assert.equal(xml,'');

    await page.locator('[data-view="hr"]').click();
    assert.equal(await page.locator('[data-object="microquasar"]').count(),0);
    await page.locator('#layer').selectOption({label:'Model tracks'});
    await page.locator('#pathway').selectOption('mist-v1-0-1');
    await checked(page,'#detail-title',/MIST v1.0/);
    await checked(page,'#detail-evidence',/Numerical model/i);
    await checked(page,'#readout',/Sampled age/);
    assert.equal(await page.locator('[data-object="mist-v1-0-1"]').count(),1);
    await page.locator('#pathway').selectOption('sonora-0-015');
    await checked(page,'#detail-title',/Sonora/);
    assert.ok(await page.locator('[data-object="sonora-0-015"]').count());

    await page.locator('#pathway').selectOption('stelum-1');
    await checked(page,'#detail-title',/STELUM white dwarf/);
    assert.equal(await page.locator('[data-object="stelum-1"]').count(),1);
    await page.getByRole('link',{name:/original H–R/}).click();
    await page.locator('[data-view="hr"]').click();
    await page.locator('#stellarControls').waitFor({state:'visible'});
    await page.locator('#trackMass').selectOption('8');
    await page.locator('#trackAge').fill('70');
    assert.equal(await page.locator('#trackMass').inputValue(),'8');
    await page.getByRole('link',{name:/Explore stellar transitions/}).click();
    await page.locator('#plot[viewBox]').waitFor();
    assert.deepEqual(errors,[], 'no JavaScript page errors');
    console.log('ok - Chromium '+width+'×'+height+' controls, replay/reduced motion, SVG download, responsive widths, network-free companion, original H–R navigation');
  }finally{await context.close();}
}
let origin;
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true});
    for(const [w,h,m] of [[1440,900,false],[390,844,true],[320,740,true]])await verify(browser,w,h,m);
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
