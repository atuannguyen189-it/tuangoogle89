const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
const ctx=await b.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 TuanGlass/2.0',isMobile:true,hasTouch:true,viewport:{width:360,height:720}});
const p=await ctx.newPage();p.setDefaultTimeout(5000);let errs=[],bodies=[],code=200;
p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
if(!process.argv[2])await ctx.route('https://local.test/**',r=>r.fulfill({path:'docs/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await ctx.route('https://www.google.com/**',r=>r.fulfill({body:'OK'}));
await ctx.route('https://generativelanguage.googleapis.com/**',r=>{
 bodies.push(r.request().postDataJSON());
 return r.fulfill({status:code,contentType:'text/event-stream',body:code!==200?'{}':'data: '+JSON.stringify({candidates:[{content:{parts:[{text:'[vi-VN]\nKết quả thử\nKEY: NONE'}]},groundingMetadata:{groundingChunks:[{web:{uri:'https://example.com/',title:'Nguồn thử'}}]}}]})+'\n\n'});
});
await p.goto(process.argv[2]||'https://local.test/');
const tap=s=>p.locator(s).tap();
await p.evaluate(()=>tuanAction('voice'));assert.match(await p.innerText('#note'),/micro/);
await p.evaluate(()=>tuanAction('translate'));assert(await p.isVisible('#tr'));await p.evaluate(()=>tuanBack());
await p.evaluate(()=>tuanDictate('giá vàng & USD?'));let popup=ctx.waitForEvent('page');await tap('#google');let win=await popup;await win.waitForLoadState();assert.equal(new URL(win.url()).searchParams.get('q'),'giá vàng & USD?');await win.close();
await tap('#openInfo');await tap('#jumpUpdate');await p.waitForFunction(()=>document.getElementById('release').textContent.includes('2.2'));await tap('#connect');await p.fill('#key','dummy-key-12345678901234');await tap('#keys button:first-child');
const cases=[['giá vàng hôm nay','search'],['gia vang hom nay','search'],['chỉ đường Hà Nội','maps'],['nha thuoc gan toi','maps'],['trí tuệ nhân tạo','search'],['H2O','search'],['weather today','search'],['近くの天気','search'],['附近的餐馆','maps'],['soan email',''],['giải thích định luật Newton',''],['520 * 12',''],['tin tuc 2027','search']];
for(const [q,m] of cases)assert.equal(await p.evaluate(t=>queryMode(t),q),m,q);
for(const [strategy,q,want] of [['auto','nha thuoc gan toi',2],['search','soạn email',1],['answer','tin moi',0]]){
 await tap('#openInfo');await tap('#connect');await p.selectOption('#strategy',strategy);await tap('.settingsTop .ib');await p.fill('#q',q);await tap('#send');await p.waitForFunction(()=>!busy);
 assert.equal(bodies.at(-1).tools?.length||0,want);
 assert.match(await p.innerText('#msgs'),/Nguồn thử/);
}
await tap('#openHs');await p.fill('#sr','nhà thuốc');assert.equal(await p.locator('.hi').count(),1);await tap('#hback');
code=429;let count=bodies.length;await p.fill('#q','error');await tap('#send');await p.waitForFunction(()=>!busy);assert.equal(bodies.length,count+1);assert.match(await p.innerText('#msgs'),/giới hạn/);
await tap('#openInfo');await tap('#dataPrefs summary');await tap('#clear');await tap('#openHs');assert.equal(await p.locator('.hi').count(),0);
assert.deepEqual(errs,[]);console.log('OK Android routes, Google, 13 intents, 3 modes, source, history, 429, delete');
}finally{await b.close()}})()
