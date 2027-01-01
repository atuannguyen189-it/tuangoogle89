const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{
 const srv=http.createServer((req,res)=>{
   const file=path.resolve('docs','.'+req.url.split('?')[0]+(req.url==='/'?'index.html':''));
   if(!file.startsWith(path.resolve('docs')+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({'.js':'application/javascript','.wasm':'application/wasm','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');
   fs.createReadStream(file).pipe(res);
 });await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
 const b=await chromium.launch({channel:'chrome'});
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+srv.address().port+'/';
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},userAgent:'Mozilla/5.0 Android TuanGlass/2.3'});
 const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,165))});p.on('response',r=>{if(!r.ok())console.log(r.status(),r.url())});p.on('request',r=>{if(r.method()!=='GET')errors.push(r.url())});
 p.setDefaultTimeout(5000);await p.goto(url);
 assert.equal(await p.innerText('#send'),'');
 assert(!/gemini/i.test(await p.locator('body').textContent()));
 const textPhoto=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=950;c.height=370;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,950,370);g.fillStyle='black';g.font='bold 56px Arial';g.fillText('BÁO CÁO SẢN XUẤT',50,100);g.fillText('Sản lượng: 1250',50,205);g.fillText('Mục tiêu: 1500',50,305);return c.toDataURL().split(',')[1]});
 const cases=[[{name:'bao-cao.png',mimeType:'image/png',buffer:Buffer.from(textPhoto,'base64')},'Đọc chữ',/1250/]];
 cases.push([cases[0][0],'Phân tích ảnh',/1250[\s\S]*1500/]);
 if(process.argv[3])cases.push([process.argv[3],'',/chó/]);
 for(const [file,q,expected] of cases){
   await p.setInputFiles('#lib',file);await p.waitForSelector('#tray img');await p.fill('#q',q);await p.tap('#send');await p.waitForFunction(()=>!busy,null,{timeout:95000});const answer=await p.locator('#msgs .m.a').last().innerText();console.log(answer.slice(0,400));assert.match(answer,expected);if(!q)assert(!answer.includes('Chữ đọc được'));assert(await p.isHidden('#settings'));assert.equal(p.url(),url);
 }
 assert.deepEqual(errors,[]);console.log('OK local analysis, no API and no upload');
 }finally{await b.close();srv.close()}
})();
