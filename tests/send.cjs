const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:740}});
 p.setDefaultTimeout(3800);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.context().route('https://www.google.com/**',r=>r.fulfill({body:'OK'}));
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/docs/index.html').href);
 const send=p.getByRole('button',{name:'Gửi',exact:true});
 await p.fill('#q','Hôm nay trời thế nào?');
 for(const [width,height] of [[390,420],[360,320],[320,245],[640,228]]){
   await p.setViewportSize({width,height});await p.waitForFunction(h=>document.body.offsetHeight===h,height);
   const box=await send.boundingBox();assert(box.x>=0&&box.x+box.width<=width&&box.y+box.height<=height);
   assert.equal(await send.innerText(),'Gửi');assert(await send.evaluate(el=>{let r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
 }
 await p.press('#q','Shift+Enter');assert((await p.inputValue('#q')).includes('\n'));
 for(const method of ['Enter','tap']){
   const pop=p.waitForEvent('popup');
   if(method==='tap')await send.tap();else await p.press('#q','Enter');
   const win=await pop;await win.waitForLoadState();assert.equal(new URL(win.url()).searchParams.get('q'),'Hôm nay trời thế nào?');await win.close();
 }
 await p.setInputFiles('#lib','docs/icon-192.png');await p.waitForSelector('.att img');
 await p.fill('#q','Một câu hỏi dài '.repeat(30));
 await p.setViewportSize({width:320,height:245});await p.waitForTimeout(200);
 const box=await send.boundingBox();assert(box.y+box.height<=245);await send.tap();await p.waitForSelector('#key');
 assert.deepEqual(errors,[]);console.log('OK Gửi visible and tappable, Enter, Shift+Enter, attachments and short screens')
 }finally{await b.close()}
})();
