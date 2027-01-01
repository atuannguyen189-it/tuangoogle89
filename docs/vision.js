// Run recognition on device. No image bytes are sent to the model host.
const localVision=(()=>{
 const base=new URL('vision/',document.baseURI);
 const loaded=new Map();
 function script(file){
   if(!loaded.has(file))loaded.set(file,new Promise((ok,no)=>{
     const s=document.createElement('script');s.src=new URL(file,base);
     s.onload=ok;s.onerror=()=>{loaded.delete(file);no(Error(file))};document.head.append(s);
   }));
   return loaded.get(file);
 }
 let reader,detector,release;
 const labels={
  person:'người',bicycle:'xe đạp',car:'ô tô',motorcycle:'xe máy',airplane:'máy bay',bus:'xe buýt',train:'tàu hỏa',truck:'xe tải',boat:'thuyền',
  'traffic light':'đèn giao thông','fire hydrant':'trụ cứu hỏa','stop sign':'biển dừng','parking meter':'máy tính tiền đỗ xe',bench:'ghế dài',bird:'chim',cat:'mèo',dog:'chó',horse:'ngựa',sheep:'cừu',cow:'bò',elephant:'voi',bear:'gấu',zebra:'ngựa vằn',giraffe:'hươu cao cổ',backpack:'ba lô',umbrella:'ô',handbag:'túi xách',tie:'cà vạt',suitcase:'va li',frisbee:'đĩa bay',skis:'ván trượt tuyết',snowboard:'ván trượt tuyết','sports ball':'bóng',kite:'diều','baseball bat':'gậy bóng chày','baseball glove':'găng bóng chày',skateboard:'ván trượt',surfboard:'ván lướt sóng','tennis racket':'vợt',bottle:'chai','wine glass':'ly rượu',cup:'cốc',fork:'nĩa',knife:'dao',spoon:'thìa',bowl:'bát',banana:'chuối',apple:'táo',sandwich:'bánh mì kẹp',orange:'cam',broccoli:'súp lơ',carrot:'cà rốt','hot dog':'bánh mì kẹp xúc xích',pizza:'pizza',donut:'bánh vòng',cake:'bánh ngọt',chair:'ghế',couch:'ghế sofa','potted plant':'chậu cây',bed:'giường','dining table':'bàn ăn',toilet:'bồn cầu',tv:'tivi',laptop:'máy tính xách tay',mouse:'chuột máy tính',remote:'điều khiển',keyboard:'bàn phím','cell phone':'điện thoại',microwave:'lò vi sóng',oven:'lò nướng',toaster:'máy nướng bánh',sink:'bồn rửa',refrigerator:'tủ lạnh',book:'sách',clock:'đồng hồ',vase:'bình hoa',scissors:'kéo','teddy bear':'gấu bông','hair drier':'máy sấy tóc',toothbrush:'bàn chải đánh răng'
 };
 async function ocr(image,wantsText){
   await script('tesseract.min.js');
   if(!reader)reader=Tesseract.createWorker(['vie','eng'],1,{
     workerPath:new URL('worker.min.js',base).href,workerBlobURL:false,
     corePath:new URL('tesseract-core-lstm.js',base).href,langPath:base.href.slice(0,-1),gzip:false,
     errorHandler:()=>{}
   }).catch(e=>{reader=null;throw e});
   const w=await reader;
   const {data}=await w.recognize(image,{tessedit_pageseg_mode:wantsText?'6':'11'},{text:true,blocks:true});
   const lines=(data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[])
    .filter(l=>l.confidence>=68&&/[\p{L}\d]{2}/u.test(l.text)&&l.text.replace(/[^\p{L}\d]/gu,'').length>=l.text.trim().length*.55).map(l=>l.text.trim());
   return (lines.join('\n')||(data.confidence>=78?data.text.trim():'')).slice(0,3000);
 }
 async function detect(canvas){
   await script('tf.min.js');
   if(!detector){
     try{
       await script('tf-backend-wasm.min.js');
       if(tf.getBackend()!=='wasm'){
         tf.wasm.setWasmPaths(base.href);
         await tf.setBackend('wasm');
       }
     }catch{await tf.setBackend('cpu')}
   }
   await script('coco-ssd.min.js');
   if(!detector)detector=cocoSsd.load({base:'lite_mobilenet_v2',modelUrl:new URL('model.json',base).href}).catch(e=>{detector=null;throw e});
   const model=await detector;
   const hits=await model.detect(canvas,15,0.53);
   const groups=new Map();
   for(const h of hits){
     const animal=['dog','cat','horse','cow','sheep','bird','elephant','bear','zebra','giraffe'].includes(h.class);
     const name=(animal?'con ':'')+(labels[h.class]||h.class);
     const [x,y,w,height]=h.bbox,center=(x+w/2)/canvas.width;
     const vertical=(y+height/2)/canvas.height;
     const side=(center<.34?'bên trái':center>.66?'bên phải':'ở giữa')+(vertical<.33?', phía trên':vertical>.67?', phía dưới':'');
     if(!groups.has(name))groups.set(name,{n:0,side});
     groups.get(name).n++;
   }
   return [...groups].map(([name,{n,side}])=>n+' '+name+(n===1?' '+side:'')).join(', ');
 }
 function within(p,ms){
   let timer;
   return Promise.race([p,new Promise((_,no)=>{timer=setTimeout(()=>no(Error('timeout')),ms)})]).finally(()=>clearTimeout(timer));
 }
 function cleanText(s){return s.replace(/[\x00-\x08\x0b-\x1f]/g,' ').replace(/[\x60]/g,"'")}
 async function inspect(file,query,signal,progress){
   if(file.doc){
     const f=file.frames[0];
     if(f.type==='text/plain')return 'Nội dung văn bản'+(f.size>3500?' (phần đầu)':'')+'\n\n'+cleanText(await f.text()).slice(0,3500);
     return 'Đã nhận PDF. Chế độ trên máy hiện chỉ đọc được ảnh và tệp văn bản. Bạn có thể gửi ảnh chụp trang cần đọc.';
   }
   const result=[];
   for(let i=0;i<file.frames.length;i++){
     signal.throwIfAborted();
     const frame=file.frames[i],bitmap=await createImageBitmap(frame);
     const canvas=draw(bitmap,bitmap.width,bitmap.height);bitmap.close();
     const parts=[];
     let failed=0;
     const wantsText=/doc chu|trich xuat|chep lai|van ban|ocr/.test(query);
     const scene=wantsText?null:within(detect(canvas),45000).catch(()=>{failed++;return ''});
     if(!file.video||i===Math.floor(file.frames.length/2)){
       progress(scene?'Đang phân tích ảnh…':'Đang đọc chữ trên ảnh…');
       try{
         const text=cleanText(await within(ocr(frame,wantsText),40000));
         if(text)parts.push('Chữ đọc được\n\n'+text);
       }catch{failed++}
     }
     signal.throwIfAborted();
     if(!parts.length||scene){
       progress('Đang nhận diện vật thể…');
       try{
         const items=await (scene||within(detect(canvas),45000));
         if(items)parts.unshift('Mình nhận ra '+items+'.');
       }catch{failed++}
     }
     if(!parts.length)parts.push(failed?'Chưa tải được đầy đủ bộ nhận diện. Hãy thử lại khi mạng ổn định.':'Mình chưa nhận ra vật thể hoặc chữ đủ rõ. Bạn thử chụp gần hơn hoặc cắt vùng cần xem nhé.');
     result.push((file.video?'Khung hình '+(i+1)+'\n':'')+parts.join('\n\n'));
   }
   return result.join('\n\n');
 }
 return async function(files,q,signal,progress){
   clearTimeout(release);
   const answers=[];
   try{
     for(const [i,file] of files.entries()){
       signal.throwIfAborted();
       const a=await inspect(file,plain(q),signal,progress);
       answers.push((files.length>1?'Tệp '+(i+1)+'\n':'')+a);
     }
     return answers.join('\n\n');
   }finally{
     release=setTimeout(async()=>{
       const old=reader,model=detector;reader=null;detector=null;
       try{if(old)(await old).terminate();if(model)(await model).dispose()}catch{}
     },120000);
   }
 };
})();
