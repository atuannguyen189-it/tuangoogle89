const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:740}});
 p.setDefaultTimeout(4000);let errors=[];p.on('pageerror',e=>{console.log(e);errors.push(e)});
 await p.addInitScript(()=>{window.starts=0;window.stops=0;window.SpeechRecognition=class{
  start(){starts++;this.onstart();window.last=this}
  abort(){stops++;this.onend()}
  stop(){this.abort()}
 }});
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/docs/index.html').href);
 const click=x=>p.locator(x).tap();
 await click('#openInfo');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'');
 for(const [width,height] of [[320,568],[360,740],[390,844],[740,320],[320,245],[412,400]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120);
  for(const [selector,section] of [['#mode'],['#key','aiOptions'],['#clear','dataPrefs'],['#check','updates'],['#updates a:last-child','updates']]){
    await p.evaluate(id=>{document.querySelectorAll('#options details').forEach(d=>d.open=d.id===id)},section||'');
    let el=p.locator(selector).first();await el.evaluate(x=>x.scrollIntoView({block:'center'}));await p.waitForTimeout(45);
    const rb=await el.boundingBox(),close=await p.locator('.settingsTop .ib').boundingBox();
    assert(rb.y>=close.y+close.height-1 && rb.y+rb.height<=height && rb.x>=0 && rb.x+rb.width<=width && close.y>=0,'clipped '+[width,height,selector,JSON.stringify(rb),JSON.stringify(close)]);
  }
  console.log(width,height,'ok');
 }
 await click('.settingsTop .ib');await p.setViewportSize({width:375,height:812});
 await click('#openHs');await click('#hback');await click('#openTr');await click('#back');
 assert.equal(await p.evaluate(()=>starts),0);await click('#mic');await click('#openInfo');
 assert.deepEqual(await p.evaluate(()=>[starts,stops]),[1,1]);
 await click('.settingsTop .ib');await click('#mic');await click('#mic');await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
 assert.deepEqual(await p.evaluate(()=>[starts,stops]),[2,2]);
 await click('#mic');await p.evaluate(()=>last.onresult({results:[[{transcript:'Thử giọng nói'}]]}));
 assert.equal(await p.inputValue('#q'),'Thử giọng nói');assert.equal(await p.locator('#msgs').innerText(),'');
 await click('#openInfo');await click('#connect');await p.fill('#key','dummy-placeholder-12345678');await click('#keys button:first-child');
 await p.setInputFiles('#lib','docs/icon-192.png');await p.waitForSelector('.att img');await click('.att .x');assert.equal(await p.locator('.att').count(),0);
  await p.route('https://generativelanguage.googleapis.com/**',r=>r.fulfill({contentType:'text/event-stream',body:'data: '+JSON.stringify({candidates:[{content:{parts:[{text:'[vi-VN]\nĐã nhận câu hỏi'}]}}]})+'\n\n'}));
 await p.evaluate(()=>{window.readCount=0;tts={speak(u){readCount++;u.onend()},cancel(){}}});
 await p.fill('#q','');await click('#direct');
 await p.evaluate(()=>last.onresult({results:[[{transcript:'Giải thích ánh sáng'}]]}));
 await p.waitForFunction(()=>readCount>0);assert.deepEqual(await p.evaluate(()=>[starts,stops]),[4,4]);assert.match(await p.innerText('#msgs'),/Đã nhận câu hỏi/);
 await click('#openInfo');await click('#jumpUpdate');await p.locator('#download').waitFor();assert.equal(errors.length,0);console.log('mic, navigation, attachment OK')
}finally{await b.close()}})()
