// The basic chat never navigates. Only explicitly selected links open other pages.
function calculate(input){
 const expr=input.toLowerCase().replace(/^(?:tính|tinh|calculate)\s*/,'').replace(/\s*(?:bằng bao nhiêu|bang bao nhieu|là bao nhiêu|[=?])+\s*$/,'').replace(/,/g,'.').replace(/[x×]/g,'*').replace(/÷/g,'/').trim();
 if(expr.length>160||!/^[\d\s().+\-*/%]+$/.test(expr)||!/[+*/%-]/.test(expr))return;
 const tokens=expr.match(/\d+(?:\.\d+)?|\.\d+|[^\s]/g)||[];
 let i=0;
 function number(){
   if(tokens[i]==='-'){i++;return -number()}
   if(tokens[i]==='+'){i++;return number()}
   let x;
   if(tokens[i]==='('){i++;x=sum();if(tokens[i++]!==')')throw Error()}
   else{x=Number(tokens[i++]);if(!Number.isFinite(x))throw Error()}
   if(tokens[i]==='%'){i++;x/=100}
   return x;
 }
 function product(){let v=number();while(['*','/'].includes(tokens[i])){const op=tokens[i++],b=number();if(op==='/'&&b===0)throw RangeError();v=op==='*'?v*b:v/b}return v}
 function sum(){let v=product();while(['+','-'].includes(tokens[i])){const op=tokens[i++],b=product();v=op==='+'?v+b:v-b}return v}
 try{const result=sum();if(i===tokens.length&&Number.isFinite(result))return 'Kết quả là **'+result.toLocaleString('vi-VN',{maximumSignificantDigits:14})+'**.'}
 catch(e){if(e instanceof RangeError)return 'Không thể chia cho 0.'}
 return 'Bạn kiểm tra lại phép tính nhé. Ví dụ **(120 + 30) × 2**.';
}
async function readPublicData(url,signal){
 const c=new AbortController(),cancel=()=>c.abort();
 if(signal.aborted)cancel();
 signal.addEventListener('abort',cancel,{once:true});
 const timer=setTimeout(cancel,9000);
 try{
  const r=await fetch(url,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();
  return await r.json();
 }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
}
async function localWeather(place,signal){
 if(!place)return 'Bạn muốn xem thời tiết ở đâu? Ví dụ **Thời tiết Bắc Ninh**.';
 const geo=await readPublicData('https://geocoding-api.open-meteo.com/v1/search?language=vi&count=8&name='+encodeURIComponent(place),signal);
 const city=geo.results?.find(c=>c.country_code==='VN')||geo.results?.[0];
 if(!city)return 'Mình chưa xác định được địa điểm. Bạn ghi rõ tên thành phố hoặc tỉnh nhé.';
 const data=await readPublicData('https://api.open-meteo.com/v1/forecast?latitude='+city.latitude+'&longitude='+city.longitude+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&timezone=auto',signal);
 const v=data.current;
 if(!v||!Number.isFinite(v.temperature_2m))throw Error();
 return '**'+city.name+', '+city.country+'** lúc '+v.time.split('T')[1]+' giờ địa phương\n\nNhiệt độ **'+v.temperature_2m+' °C**, độ ẩm '+v.relative_humidity_2m+'%, gió '+v.wind_speed_10m+' km/h. Lượng mưa '+v.precipitation+' mm.\n\n[Nguồn Open-Meteo](https://open-meteo.com/)';
}
async function basicAnswer(raw,signal){
 const q=raw.trim().normalize('NFC'),t=plain(q);
 const math=calculate(q);if(math)return math;
 if(/^(xin chao|chao|hello|hi|alo|tuan oi|chao ban|chao tuan|xin chao tuan|hey)$/.test(t))return 'Chào bạn! Mình là Tuấn. Bạn muốn hỏi gì hôm nay?';
 if(/^(ban la ai|ten ban la gi|ban ten gi|ban lam duoc gi|giup do|huong dan su dung)$/.test(t))return 'Mình là Tuấn. Bạn có thể hỏi về một chủ đề, tính toán, xem giờ hoặc thời tiết ngay ở đây. Để trò chuyện tự do, viết bài và phân tích tệp, vào **Cài đặt → Gemini trong ứng dụng**.';
 if(/^(cam on|thanks|thank you)/.test(t))return 'Không có gì. Bạn cần mình giúp thêm gì không?';
 if(/^(bay gio la may gio|may gio roi|hom nay (la )?(thu may|ngay may|ngay bao nhieu)|may gio|gio hien tai|hom nay la ngay gi)$/.test(t))return new Date().toLocaleString('vi-VN',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})+' theo giờ trên máy.';
 if(/^(thoi tiet|nhiet do|weather)( |$)/.test(t)){
   const place=q.replace(/^(?:thời tiết|thoi tiet|nhiệt độ|nhiet do|weather)\s*(?:(?:ở|tại|tai|in|hôm nay|hom nay)\s*)?/i,'').replace(/\s*(?:hôm nay|hom nay|hiện tại|thế nào|bao nhiêu độ)?[?!., ]*$/i,'').trim();
   if(/ngay mai|tuan toi|du bao/.test(t))return 'Mình chỉ tra được thời tiết hiện tại trong chế độ cơ bản. Bạn có thể hỏi “Thời tiết Hà Nội”.';
   return localWeather(place,signal);
 }
 if(window.LanguageModel&&typeof LanguageModel.availability==='function'){
   let model;
   try{
     const options={expectedOutputs:[{type:'text',languages:['vi']}]};
     if(await LanguageModel.availability(options)==='available'){
       model=await LanguageModel.create({...options,signal});
       const answer=await model.prompt(q,{signal});
       if(answer)return answer;
     }
   }catch(e){if(signal.aborted)throw e}
   finally{model?.destroy()}
 }
 if(/^(hay )?(viet |soan |dich |tom tat |ke chuyen|lam tho|phan tich |lap ke hoach|tao |ve |tu van )/.test(t)||q.length>140||/[@\n]|https?:|\d{7,}/i.test(q))return 'Câu này cần trợ lý AI. Bạn có thể kết nối Gemini trong **⚙ Cài đặt** rồi gửi lại ngay trong chat.';
 if(/\b(hom nay|moi nhat|hien tai|ty gia|gia vang|chung khoan)\b/.test(t))return 'Mình chưa có dữ liệu mới để xác nhận thông tin này. Bạn có thể bật Gemini trong Cài đặt để tra cứu trực tuyến.';
 const subject=q.replace(/^(?:cho (?:tôi|mình) biết (?:về )?|giới thiệu (?:về )?|tìm hiểu (?:về )?|giải thích |khái niệm |thông tin về |what is |who is )/i,'').replace(/\s+(?:là gì|la gi|là ai|la ai|là cái gì|là như thế nào|ở đâu|là ở đâu)[?!. ]*$/i,'').replace(/[?!. ]+$/,'').trim();
 if(!subject||subject.length>85||subject.split(/\s+/).length>12||/[<>:/\\[\]{}]/.test(subject))return 'Bạn cho mình một chủ đề ngắn để tra cứu nhé. Ví dụ **Năng lượng mặt trời là gì?**';
 const params=new URLSearchParams({origin:'*',action:'query',format:'json',formatversion:'2',generator:'search',gsrsearch:subject,gsrlimit:'5',gsrnamespace:'0',prop:'extracts',exintro:'1',explaintext:'1',exlimit:'5',exchars:'900',redirects:'1'});
 const data=await readPublicData('https://vi.wikipedia.org/w/api.php?'+params,signal);
 const pages=(data.query?.pages||[]).filter(p=>p.extract&&p.pageid);
 const rank=p=>plain(p.title)===plain(subject)?0:p.index;
 pages.sort((a,b)=>rank(a)-rank(b));
 const p=pages[0];
 if(!p)return 'Mình chưa tìm thấy bài phù hợp trên Wikipedia tiếng Việt. Bạn thử ghi tên chủ đề ngắn hơn nhé.';
 const title=p.title.replace(/[\[\]*]/g,''),info=p.extract.replace(/[\[\]*]/g,'').trim();
 return '**'+title+'**\n\n'+info+'\n\n[Nguồn Wikipedia tiếng Việt](https://vi.wikipedia.org/?curid='+p.pageid+')';
}
