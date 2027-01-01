const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const url=process.argv[2]||'https://local.test/';
 const p=await b.newPage({isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile TuanGlass/2.0',viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000);
 if(!process.argv[2])await p.route('https://local.test/**',r=>r.fulfill({path:'docs/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto(url);
 const tap=s=>p.locator(s).tap(),back=()=>p.evaluate(()=>window.tuanBack());
 const connect=()=>p.evaluate(()=>{
  window.sayLog=[];const c=new MessageChannel();
  c.port1.onmessage=e=>{let m=JSON.parse(e.data);if(m.text){sayLog.push(m.text);c.port1.postMessage(m.id+':end')}};
  window.dispatchEvent(new MessageEvent('message',{data:'tts',ports:[c.port2]}));
 });
 await connect();await p.waitForTimeout(1550);assert.equal(await p.evaluate(()=>sayLog.filter(x=>x.includes("Xin chào")).length),1);
 assert.match(await p.evaluate(()=>sayLog[0]),/Xin chào/);
 if(!process.argv[2])await p.screenshot({path:'../home-new.png'});
 assert(await p.isVisible('#direct'));assert(await p.isHidden('[data-in=lib]'));assert(await p.isVisible('#mic'));
 await tap('#openInfo');await tap('#jumpUpdate');await back();assert(await p.isVisible('#settings'));assert(await p.isHidden('#download'));
 await tap('#greeting');await back();assert(await p.isHidden('#settings'));
 await tap('#openTr');await p.fill('#ta','chào Tuấn');
 await tap('[data-go=a]');await p.waitForFunction(()=>!document.getElementById('tn').textContent.includes('Đang dịch'));assert(await p.isVisible('#tr'));assert.equal(p.context().pages().length,1);
 await back();assert(await p.isHidden('#tr'));
 await tap('#openHs');await p.fill('#sr','test');await back();assert(await p.isVisible('#hs'));assert.equal(await p.inputValue('#sr'),'');await back();assert(await p.isHidden('#hs'));
 await p.evaluate(()=>{cur={id:'1',title:'Test',msgs:[{r:'u',c:'Hi'}]};renderAll();zoom({u:'icon-192.png'})});
 await back();assert(await p.isHidden('#lb'));assert(await p.isHidden('#empty'));await back();assert(await p.isVisible('#empty'));
 assert.equal(await back(),true);assert.equal(await back(),false);
 await p.reload();await connect();await p.waitForTimeout(1450);assert.equal(await p.evaluate(()=>sayLog.length),0);
 assert.deepEqual(errors,[]);console.log('OK greeting once, mute on reload, inline translation, nested Back, double exit, no key');
 }finally{await b.close()}
})();
