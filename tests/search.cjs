const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
const ctx=await b.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 TuanGlass/2.0',isMobile:true,hasTouch:true,viewport:{width:360,height:720}});
const p=await ctx.newPage();p.setDefaultTimeout(5000);let errs=[],bodies=[],code=200;
p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
if(!process.argv[2])await ctx.route('https://local.test/**',r=>r.fulfill({path:'docs/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await ctx.route('https://www.google.com/**',r=>r.fulfill({body:'OK'}));
await p.goto(process.argv[2]||'https://local.test/');
const tap=s=>p.locator(s).tap();
await p.evaluate(()=>tuanAction('voice'));assert.match(await p.innerText('#note'),/micro/);
await p.evaluate(()=>tuanAction('translate'));assert(await p.isVisible('#tr'));await p.evaluate(()=>tuanBack());
await p.evaluate(()=>tuanDictate('giá vàng & USD?'));let popup=ctx.waitForEvent('page');await tap('#google');let win=await popup;await win.waitForLoadState();assert.equal(new URL(win.url()).searchParams.get('q'),'giá vàng & USD?');await win.close();
await tap('#openInfo');await tap('#jumpUpdate');await p.waitForFunction(()=>document.getElementById('release').textContent.includes('2.2'));await tap('.settingsTop .ib');
await p.fill('#q','Xin chào');await tap('#send');await p.waitForSelector('#msgs .acts');
await tap('#openHs');await p.fill('#sr','xin chao');assert.equal(await p.locator('.hi').count(),1);await tap('#hback');
await tap('#openInfo');await tap('#dataPrefs summary');await tap('#clear');await tap('#openHs');assert.equal(await p.locator('.hi').count(),0);
assert.deepEqual(errs,[]);console.log('OK Android routes, Google, inline response, history, delete');
}finally{await b.close()}})()
