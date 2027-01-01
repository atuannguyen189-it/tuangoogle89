const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({userAgent:'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile TuanGlass/2.2',hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 p.setDefaultTimeout(4000);
 const errs=[];p.on('pageerror',e=>errs.push(e.message));let body;
 if(!process.argv[2])await p.route('https://local.test/**',r=>r.fulfill({path:'docs/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto(process.argv[2]||'https://local.test/');
 const tap=s=>p.locator(s).tap();
 await tap('#attach');assert(await p.isVisible('[data-in=files]'));
 assert.deepEqual(await p.locator('#attachList button').allTextContents(),['Máy ảnh','Hình ảnh','Quay video','Tệp đính kèm']);
 assert.equal(await p.getAttribute('#video','capture'),'environment');
 assert.equal(await p.getAttribute('#photo','capture'),'environment');
 assert.equal(await p.getAttribute('#lib','accept'),'image/*');
 assert.equal(await p.getAttribute('#lib','capture'),null);
 assert.match(await p.getAttribute('#files','accept'),/application\/pdf/);
 if(!process.argv[2])await p.screenshot({path:'../attachments.png'});
 await p.evaluate(()=>tuanBack());assert(await p.isHidden('#attachList'));
 async function choose(which,file){
   await tap('#attach');const next=p.waitForEvent('filechooser');await tap('[data-in='+which+']');const chooser=await next;await chooser.setFiles(file);
 }
 await p.fill('#q','Phân tích giúp tôi');
 await choose('lib','docs/icon-192.png');await p.waitForSelector('.att img');await tap('.att img');await tap('#lb');
 await choose('files',[{name:'ghi chú.txt',mimeType:'text/plain',buffer:Buffer.from('xin chào 123')},{name:'Bao cao.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.5\n%%EOF')}]);
 await p.waitForSelector('.att.document:nth-child(3)');
 await tap('.att.document:nth-child(3) .x');assert.equal(await p.locator('.att').count(),2);
 assert(await p.isHidden('#settings'));assert.equal(await p.inputValue('#q'),'Phân tích giúp tôi');
 await tap('.att .x >> nth=0');await tap('#send');await p.waitForSelector('#msgs .acts');
 assert.match(await p.innerText('#msgs'),/xin chào 123/);
 assert.equal(await p.locator('.att').count(),0);assert.deepEqual(errs,[]);console.log('OK image, PDF, TXT, preview, removal, draft, local attachment');
}finally{await b.close()}
})();
