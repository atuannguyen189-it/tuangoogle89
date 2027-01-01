const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:720},userAgent:'Mozilla/5.0 Android TuanGlass/2.3'});
 p.setDefaultTimeout(14000);const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('requestfailed',r=>console.log(r.url().split('?')[0],r.failure()));p.on('popup',()=>errors.push('opened outside chat'));
 const url=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/docs/index.html').href;
 await p.goto(url);
 await p.evaluate(()=>{window.readLog=[];tts={cancel(){},speak(u){readLog.push(u.text);u.onend()}}});
 for(const q of ['Xin chào','(120 + 30) × 2','Trí tuệ nhân tạo là gì?','Thời tiết Bắc Ninh']){
 await p.fill('#q',q);await p.tap('#send');await p.waitForFunction(()=>!busy);const text=await p.locator('#msgs .m.a').last().innerText();console.log(q,text.slice(0,165));assert.equal(p.url(),url);assert(!await p.isVisible('#settings'));
 }
 await p.evaluate(()=>tuanDictate('18 + 24',true));await p.waitForFunction(()=>readLog.some(t=>t.includes('42')));assert.equal(await p.locator('#msgs .m.u').count(),5);assert.deepEqual(errors,[]);console.log('OK in-app, voice and no navigation');
 }finally{await b.close()}
})();
