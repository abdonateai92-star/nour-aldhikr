const IC=(n,c='big')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const $=s=>document.querySelector(s),LS=localStorage;
const view=$('#view'),title=$('#title');
const A=window.AZKAR;
const CITIES=[
 ['الدمام',26.4207,50.0888,'UQ'],['الرياض',24.7136,46.6753,'UQ'],['مكة',21.3891,39.8579,'UQ'],['المدينة',24.5247,39.5692,'UQ'],['جدة',21.4858,39.1925,'UQ'],
 ['الخبر',26.2172,50.1971,'UQ'],['القطيف',26.5652,49.9964,'UQ'],['الأحساء',25.3648,49.5871,'UQ'],['الجبيل',27.0046,49.6460,'UQ'],['الطائف',21.2703,40.4158,'UQ'],['تبوك',28.3835,36.5662,'UQ'],['أبها',18.2164,42.5053,'UQ'],['بريدة',26.3260,43.9750,'UQ'],['حائل',27.5114,41.7208,'UQ'],['جازان',16.8892,42.5511,'UQ'],['نجران',17.4917,44.1322,'UQ'],
 ['القاهرة',30.0444,31.2357,'EG'],['الجيزة',30.0131,31.2089,'EG'],['الإسكندرية',31.2001,29.9187,'EG'],['المنصورة',31.0409,31.3785,'EG'],['طنطا',30.7865,31.0004,'EG'],['بورسعيد',31.2653,32.3019,'EG'],['السويس',29.9668,32.5498,'EG'],['أسيوط',27.1809,31.1837,'EG'],['الأقصر',25.6872,32.6396,'EG'],['أسوان',24.0889,32.8998,'EG']];
const PN={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const J=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch(e){return d}};
let place=J('place',{n:'الدمام',lat:26.4207,lon:50.0888,m:'UQ'});
const tm=d=>{const o={hour:'2-digit',minute:'2-digit',hour12:true};if(place.tz)o.timeZone=place.tz;try{return d.toLocaleTimeString('ar-SA-u-nu-latn',o)}catch(e){delete o.timeZone;return d.toLocaleTimeString('ar-SA-u-nu-latn',o)}};
function times(date=new Date()){
 const c=new adhan.Coordinates(place.lat,place.lon);
 const CM=adhan.CalculationMethod,mm={UQ:CM.UmmAlQura,EG:CM.Egyptian,KU:CM.Kuwait,QA:CM.Qatar,DU:CM.Dubai,MWL:CM.MuslimWorldLeague,KR:CM.Karachi,NA:CM.NorthAmerica,TR:CM.Turkey,TH:CM.Tehran,SG:CM.Singapore,MS:CM.MoonsightingCommittee},p=(mm[place.m]||CM.MuslimWorldLeague)();if(place.m==='KR')p.madhab=adhan.Madhab.Hanafi;
 return new adhan.PrayerTimes(c,date,p);
}
function nextPrayer(){
 const t=times(),now=new Date();
 const list=['fajr','dhuhr','asr','maghrib','isha'].map(k=>[k,t[k]]);
 for(const [k,d] of list) if(d>now) return {k,d};
 const tt=times(new Date(Date.now()+864e5)); return {k:'fajr',d:tt.fajr};
}
const cd=ms=>{const s=Math.max(0,Math.floor(ms/1e3));return ar(String(Math.floor(s/3600)).padStart(2,'0'))+':'+ar(String(Math.floor(s%3600/60)).padStart(2,'0'))+':'+ar(String(s%60).padStart(2,'0'))};

const angDiff=(from,to)=>((to-from+540)%360)-180;
function qiblaBearing(lat,lon){const r=Math.PI/180,L1=lat*r,L2=21.4225*r,dl=(39.8262-lon)*r;return (Math.atan2(Math.sin(dl),Math.cos(L1)*Math.tan(L2)-Math.sin(L1)*Math.cos(dl))/r+360)%360}
function headingFrom(e){
 let h=null;
 if(typeof e.webkitCompassHeading==='number'&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;
 else if(e.alpha!=null&&(e.absolute||e.type==='deviceorientationabsolute'))h=360-e.alpha;
 if(h==null)return null;
 const sa=(screen.orientation&&screen.orientation.angle)||0;
 return ((h+sa)%360+360)%360;
}
let timer=null;
function go(t,arg){
 clearInterval(timer);
 const M={read:'azkar',dlist:'duas',favs:'home',qibla:'prayer'};document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===(M[t]||t)));view.classList.remove('in');void view.offsetWidth;view.classList.add('in');
 view.scrollTop=0; V[t](arg);
}
const D=window.DUAS||{quran:[],pro:[]};
const ICONS={heart:'<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.400-7 10-7 10z"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',share:'<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>'};
const SHARE_URL='https://abdonateai92-star.github.io/nour-aldhikr/',SHARE_TXT='جرّب تطبيق «نور الذكر»: أذكار الصباح والمساء، أدعية، مواقيت الصلاة، القبلة والسبحة، مجاناً وبدون إعلانات.';
async function shareApp(){const C=window.Capacitor,P=C&&C.Plugins&&C.Plugins.Share;
 try{if(P){await P.share({title:'نور الذكر',text:SHARE_TXT,url:SHARE_URL,dialogTitle:'مشاركة التطبيق'});return}
  if(navigator.share){await navigator.share({title:'نور الذكر',text:SHARE_TXT,url:SHARE_URL});return}}catch(e){if(e&&(e.name==='AbortError'||/cancel/i.test(e.message||'')))return}
 const t=SHARE_TXT+'\n'+SHARE_URL;
 try{await navigator.clipboard.writeText(t);toast('تم نسخ رابط التطبيق')}catch(e){const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('تم نسخ رابط التطبيق')}catch(_){prompt('انسخ الرابط',t)}x.remove()}}
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=m;t.className='show';clearTimeout(t._t);t._t=setTimeout(()=>t.className='',1600)}
function getFavs(){return J('favs',[])}
function itemFromId(id){
 const p=id.split(':');
 if(p[0]==='q'){const x=D.quran[+p[1]];return x&&{id,title:x.title,t:x.t,src:x.src}}
 if(p[0]==='p'){const x=(D.pro[+p[1]]||{items:[]}).items[+p[2]];return x&&{id,title:x.title,t:x.t,src:'حصن المسلم',c:x.c}}
 if(p[0]==='z'){const cat=A.find(c=>c.id==p[1]),x=cat&&cat.items[+p[2]];return x&&{id,title:cat.name,t:p[3]==='e'&&x.e?x.e:x.t,src:'حصن المسلم',c:x.c}}
}
const getItem=itemFromId;
const SVG=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24">${ICONS[n]}</svg>`;
function cardHtml(it){
 const fav=getFavs().includes(it.id);
 return `<div class="card zc" data-id="${it.id}">${it.title&&!it.counter&&it.counter!==0?`<div class="zt">${it.title}</div>`:''}<div class="zk" style="font-size:var(--zk,24px)">${it.t}</div>
 ${it.src?`<div class="zsrc">${it.src}</div>`:''}
 <div class="zk-foot"><div class="acts"><button class="ab fv ${fav?'on':''}" data-a="fav" aria-label="مفضلة">${SVG('heart')}</button><button class="ab" data-a="copy" aria-label="نسخ">${SVG('copy')}</button><button class="ab" data-a="share" aria-label="مشاركة">${SVG('share')}</button></div>
 ${it.counter!==undefined?`<span class="chip">التكرار ${ar(it.c)}</span><button class="cbtn ${it.counter<=0?'done':''}" data-i="${it.i}" data-c="${it.c}">${it.counter<=0?'تم ✓':ar(it.counter)}</button>`:(it.c>1?`<span class="chip">التكرار ${ar(it.c)}</span>`:'')}</div></div>`;
}
function shareText(it){return `${it.t}\n\n${it.src?'— '+it.src+'\n':''}نور الذكر`}
function bindCards(){
 view.querySelectorAll('.zc .ab').forEach(b=>b.onclick=async()=>{
  const id=b.closest('.zc').dataset.id,it=getItem(id),a=b.dataset.a;if(!it)return;
  if(a==='fav'){let f=getFavs();const on=f.includes(id);f=on?f.filter(x=>x!==id):[...f,id];LS.setItem('favs',JSON.stringify(f));b.classList.toggle('on',!on);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');toast(on?'أُزيل من المفضلة':'أُضيف إلى المفضلة');if(!f.includes(id)&&title.textContent==='المفضلة')V.favs();}
  else if(a==='copy'){try{await navigator.clipboard.writeText(shareText(it))}catch(e){const t=document.createElement('textarea');t.value=shareText(it);document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}toast('تم النسخ')}
  else{if(navigator.share){try{await navigator.share({text:shareText(it)})}catch(e){}}else{try{await navigator.clipboard.writeText(shareText(it))}catch(e){}toast('تم نسخ النص للمشاركة')}}
 });
}
function fsCtl(){return `<div class="fsc"><button data-fs="-2">أ-</button><button data-fs="2">أ+</button></div>`}
function dayDone(d){const ds=d.toDateString(),cat=A.find(c=>c.id==1);if(!cat)return false;
 return ['m','e'].some(m=>{const tot=cat.items.filter(x=>!(m==='e'&&x.m)),p=J(`prog-1-${m}-${ds}`,{});let n=0;cat.items.forEach((x,i)=>{if(!(m==='e'&&x.m)&&(p[i]||0)>=x.c)n++});return tot.length>0&&n>=tot.length})}
function streak(){let n=0,d=new Date();if(!dayDone(d))d=new Date(d.getTime()-864e5);for(let i=0;i<400&&dayDone(d);i++){n++;d=new Date(d.getTime()-864e5)}return n}
function dailyPick(){const q=D.quran,i=Math.floor(Date.now()/864e5)%q.length;return q[i]}
function dailyCard(){if(!D.quran.length)return '';const s=streak(),x=dailyPick();
 return `<div class="card daily"><small>آية اليوم</small><div class="zk" style="font-size:20px">${x.t}</div><div class="zsrc">${x.src}</div>
 <div class="dfoot"><span class="chip">${s?'🔥 '+ar(s)+(s>2&&s<11?' أيام':' يوم')+' متتالية':'ابدأ سلسلة أذكارك اليوم'}</span><button class="ab" id="dsh" aria-label="مشاركة">${SVG('share')}</button></div></div>`}
function nativeSettings(){
 const pr=Notif.pr.get(),rm=Notif.rem.get();
 const tg=(id,l,on)=>`<button class="btn2 tg ${on?'on':''}" id="${id}">${l}: <b>${on?'مفعّل':'متوقف'}</b></button>`;
 const sel=(id,vals,cur,fmt)=>`<select id="${id}" style="width:auto;display:inline-block;margin:0">${vals.map(v=>`<option value="${v}" ${v==cur?'selected':''}>${fmt?fmt(v):v}</option>`).join('')}</select>`;
 const hr=h=>ar(String(h).padStart(2,'0'))+':٠٠';
 const hrs=[...Array(24).keys()];
 const dl=['fajr','dhuhr','asr','maghrib','isha'].map(k=>`<div class="prow"><span>${PN[k]}</span>${sel('iq-'+k,[0,5,10,15,20,25,30,40,45],pr.d[k],v=>v?'بعد '+ar(v)+' د':'بدون')}</div>`).join('');
 view.insertAdjacentHTML('beforeend',`<div class="card" id="setc"><div class="zt">إعدادات الأذان والإقامة</div>
 ${tg('s-snd','صوت الأذان',pr.sound)}${tg('s-iq','إشعار الإقامة',pr.iqama)}
 ${pr.iqama?`<div class="note">وقت الإقامة بعد الأذان لكل صلاة</div>${dl}`:''}
 <div class="note">تنبيهات الصلاة لازم تكون مفعّلة من الزر فوق. عند تفعيل صوت الأذان يُشغَّل تسجيل أذان كامل مع الإشعار.</div></div>
 <div class="card" id="remc"><div class="zt">تذكير دوري بذكر أو آية</div>
 ${tg('r-on','التذكير الدوري',rm.on)}
 <div class="prow"><span>كل</span>${sel('r-int',[30,60,120,180],rm.int,v=>v<60?ar(v)+' دقيقة':ar(v/60)+(v==60?' ساعة':v==120?' ساعتين':' ساعات'))}</div>
 ${tg('r-sl','وضع النوم (بدون تنبيهات بالليل)',rm.sleep)}
 ${rm.sleep?`<div class="prow"><span>من</span>${sel('r-f',hrs,rm.from,hr)}</div><div class="prow"><span>إلى</span>${sel('r-t',hrs,rm.to,hr)}</div>`:''}
 <div class="note">أندرويد قد يؤخّر التنبيهات قليلاً مع توفير البطارية، فالتوقيت غير دقيق للثانية. التنبيهات تُجدَّد كل ما فتحت التطبيق (تكفي لـ٤ أيام).</div></div>`);
 const P=o=>async()=>{await Notif.pr.set(o());V.prayer()};
 $('#s-snd').onclick=P(()=>({sound:!pr.sound}));$('#s-iq').onclick=P(()=>({iqama:!pr.iqama}));
 ['fajr','dhuhr','asr','maghrib','isha'].forEach(k=>{const e=$('#iq-'+k);if(e)e.onchange=async()=>{const d=Object.assign({},pr.d);d[k]=+e.value;await Notif.pr.set({d});toast('تم الحفظ')}});
 const R=o=>async()=>{const r=await Notif.rem.set(o());if(r==='denied')alert('الإشعارات مرفوضة، فعّلها من إعدادات الجهاز');V.prayer()};
 $('#r-on').onclick=R(()=>({on:!rm.on}));$('#r-sl').onclick=R(()=>({sleep:!rm.sleep}));
 $('#r-int').onchange=async e=>{await Notif.rem.set({int:+e.target.value});toast('تم الحفظ')};
 const f=$('#r-f'),t=$('#r-t');if(f)f.onchange=async()=>{await Notif.rem.set({from:+f.value});toast('تم الحفظ')};if(t)t.onchange=async()=>{await Notif.rem.set({to:+t.value});toast('تم الحفظ')};
}
const MN={UQ:'أم القرى',EG:'الهيئة المصرية العامة للمساحة',KU:'وزارة الأوقاف الكويتية',QA:'قطر',DU:'دبي',MWL:'رابطة العالم الإسلامي',KR:'جامعة العلوم الإسلامية بكراتشي (عصر حنفي)',NA:'الجمعية الإسلامية لأمريكا الشمالية',TR:'رئاسة الشؤون الدينية التركية',TH:'جامعة طهران',SG:'سنغافورة',MS:'لجنة رصد الأهلة'};
const CCM={SA:'UQ',EG:'EG',KW:'KU',QA:'QA',AE:'DU',PK:'KR',IN:'KR',BD:'KR',AF:'KR',US:'NA',CA:'NA',TR:'TR',IR:'TH',SG:'SG',MY:'SG',ID:'SG',BN:'SG'};
function geoRows(){return (window.GEO||[]).map(s=>s.split('|'))}
function nrm(s){return String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[آأإٱ]/g,'ا').replace(/[ؤئء]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ط/g,'ت').replace(/ظ/g,'ز').trim()}
function methodFor(cc,lat,lon){if(cc&&CCM[cc])return CCM[cc];if(cc)return 'MWL';
 let best=null,bd=1e9;for(const r of geoRows()){const d=(r[3]-lat)**2+((r[4]-lon)*Math.cos(lat*Math.PI/180))**2;if(d<bd){bd=d;best=r}}
 return best&&bd<4?(CCM[best[2]]||'MWL'):'MWL'}
let GEOC=null;
function geoSearch(q){q=nrm(q);if(q.length<2)return [];if(!GEOC)GEOC=geoRows().map(r=>({r,k:nrm(r[0])+'|'+nrm(r[1])}));
 const out=[];for(const o of GEOC){const i=o.k.indexOf(q);if(i>=0){out.push([i===0||o.k.includes('|'+q)?0:1,o.r]);}if(out.length>400)break}
 return out.sort((a,b)=>a[0]-b[0]).slice(0,25).map(x=>x[1])}
function cname(cc){try{return new Intl.DisplayNames(['ar'],{type:'region'}).of(cc)}catch(e){return cc}}
function setPlace(p){place=p;LS.setItem('place',JSON.stringify(place));V.prayer();if(window.Notif&&Notif.schedule)Notif.schedule()}
function geoPanel(){
 view.insertAdjacentHTML('beforeend',`<div class="card" id="geoc"><div class="zt">🌍 مدن العالم</div>
 <input id="gq" type="search" placeholder="ابحث عن مدينة (عربي أو English)" style="width:100%;box-sizing:border-box;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:12px;padding:11px;font:600 14px Cairo">
 <div id="gres"></div>
 <details style="margin-top:10px"><summary class="note" style="cursor:pointer">إدخال إحداثيات يدويًا</summary>
 <input id="mn" placeholder="اسم المكان" class="mi"><input id="ml" placeholder="خط العرض (مثال 26.43)" inputmode="decimal" class="mi"><input id="mo" placeholder="خط الطول (مثال 50.10)" inputmode="decimal" class="mi">
 <select id="mm">${Object.keys(MN).map(k=>`<option value="${k}" ${k==='MWL'?'selected':''}>${MN[k]}</option>`).join('')}</select>
 <button class="btn2" id="mgo">حفظ المكان</button></details>
 <div class="note">قاعدة المدن من GeoNames (CC BY 4.0). تعمل بدون إنترنت.</div></div>`);
 $('#gq').oninput=e=>{const rs=geoSearch(e.target.value);$('#gres').innerHTML=rs.map((r,i)=>`<button class="row gr" data-i="${i}"><span>${(r[1]||r[0]).split('~')[0]}</span><span class="ch">${cname(r[2])}</span></button>`).join('')||(e.target.value.length>1?'<div class="note">لا نتائج، جرّب الكتابة بالإنجليزية أو أدخل الإحداثيات.</div>':'');
  $('#gres').querySelectorAll('.gr').forEach(b=>b.onclick=()=>{const r=rs[+b.dataset.i];setPlace({n:(r[1]||r[0]).split('~')[0],lat:+r[3],lon:+r[4],m:methodFor(r[2]),tz:(window.GEOTZ||[])[+r[5]]})})};
 $('#mgo').onclick=()=>{const la=parseFloat($('#ml').value.replace(',','.')),lo=parseFloat($('#mo').value.replace(',','.'));
  if(!(la>=-90&&la<=90&&lo>=-180&&lo<=180)){alert('الإحداثيات غير صحيحة');return}
  setPlace({n:$('#mn').value.trim()||'مكان مخصص',lat:la,lon:lo,m:$('#mm').value})};
}
function setFs(n){document.documentElement.style.setProperty('--zk',n+'px')}
function bindFs(){view.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{let n=Math.min(40,Math.max(18,(+LS.getItem('fs')||24)+(+b.dataset.fs)));LS.setItem('fs',n);setFs(n)})}
setFs(+LS.getItem('fs')||24);
const V={
 home(){
  title.textContent='نور الذكر';
  const now=new Date(),h=now.getHours(),morning=h>=3&&h<15;
  const hij=now.toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
  const gre=now.toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'});
  const pr=m=>{const cat=A.find(c=>c.id==1),tot=cat.items.filter(x=>!(m==='e'&&x.m)).length,p=J(`prog-1-${m}-${new Date().toDateString()}`,{});let done=0;cat.items.forEach((x,i)=>{if(!(m==='e'&&x.m)&&(p[i]||0)>=x.c)done++});return [done,tot]};
  const ring=(m,lbl)=>{const [d,t]=pr(m),pc=t?d/t:0,C=2*Math.PI*26;return `<button class="rg" data-go="read:1:${m}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="rb"/><circle cx="32" cy="32" r="26" class="rf" style="stroke-dasharray:${C*pc} ${C}"/></svg><b>${ar(d)}/${ar(t)}</b><span>${lbl}</span></button>`};
  view.innerHTML=`<div class="dates"><b>${hij}</b><span>${gre}</span></div>
  <div class="card hero"><svg class="mosque" viewBox="0 0 320 120"><use href="#mosque"/></svg><small>الصلاة القادمة</small><div class="nm" id="hn"></div><div class="big" id="hc"></div><small id="ht"></small><small>${place.n}</small></div>
  <div class="rgs">${ring('m','أذكار الصباح')}${ring('e','أذكار المساء')}</div>
  ${dailyCard()}
  <div class="grid">
  <button class="tile" data-go="read:27">${IC('pray')}أذكار بعد الصلاة</button>
  <button class="tile" data-go="read:2">${IC('sleep')}أذكار النوم</button>
  <button class="tile" data-go="duas">${IC('hands')}الأدعية</button>
  <button class="tile" data-go="favs">${IC('heart')}المفضلة</button>
  <button class="tile" data-go="qibla">${IC('qibla')}القبلة</button>
  <button class="tile" data-go="tasbih">${IC('beads')}السبحة</button></div>
  <button class="btn2" id="shr" style="margin-top:14px">مشاركة التطبيق ↗</button>
  <div class="src">﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾</div>
  <div class="credit">بواسطة عبدالرحمن نتعي</div>`;
  const tick=()=>{const n=nextPrayer();$('#hn').textContent=PN[n.k];$('#hc').textContent=cd(n.d-new Date());$('#ht').textContent=tm(n.d)};
  tick();timer=setInterval(tick,1000);
  $('#shr').onclick=shareApp;const ds=$('#dsh');if(ds)ds.onclick=async()=>{const x=dailyPick(),t=x.t+'\n\n— '+x.src+'\nنور الذكر';try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('تم النسخ')}}catch(e){}};
 },
 azkar(){
  title.textContent='الأذكار';
  let h='<div class="list"><div class="sec">الأساسية</div>';
  h+=`<button class="row" data-go="read:1:m"><span>أذكار الصباح</span>${IC('sun','sm')}</button><button class="row" data-go="read:1:e"><span>أذكار المساء</span>${IC('moon','sm')}</button>`;
  for(const id of [27,2,3]) h+=`<button class="row" data-go="read:${id}"><span>${A.find(c=>c.id==id).name}</span><span class="ch">‹</span></button>`;
  h+='<div class="sec">كل الأبواب</div>';
  for(const c of A) if(![1,27,2,3].includes(c.id)) h+=`<button class="row" data-go="read:${c.id}"><span>${c.name}</span><span class="ch">${ar(c.items.length)}</span></button>`;
  view.innerHTML=h+'</div>';
 },
 read(arg){
  const [id,mode]=String(arg).split(':'),cat=A.find(c=>c.id==id);
  const key=`prog-${id}-${mode||''}-${new Date().toDateString()}`,prog=J(key,{});
  title.textContent=id==1?(mode==='e'?'أذكار المساء':'أذكار الصباح'):cat.name;
  const items=cat.items.map((x,i)=>({x,i})).filter(o=>!(mode==='e'&&o.x.m));
  let h='<div class="bar"><button class="back" data-go="azkar">› رجوع</button>'+fsCtl()+'</div>';
  if(id==1) h+=`<div class="seg"><button data-go="read:1:m" class="${mode!=='e'?'on':''}">الصباح</button><button data-go="read:1:e" class="${mode==='e'?'on':''}">المساء</button></div>`;
  for(const {x,i} of items){
   const txt=mode==='e'&&x.e?x.e:x.t,left=x.c-(prog[i]||0);
   h+=cardHtml({id:`z:${id}:${i}:${mode||''}`,t:txt,src:'حصن المسلم',c:x.c,counter:left,i});
  }
  h+='<div class="src">المصدر: حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني</div>';
  view.innerHTML=h;bindCards();bindFs();
  view.querySelectorAll('.cbtn').forEach(b=>b.onclick=()=>{
   const i=b.dataset.i,c=+b.dataset.c;prog[i]=Math.min(c,(prog[i]||0)+1);LS.setItem(key,JSON.stringify(prog));
   const l=c-prog[i];b.textContent=l<=0?'تم ✓':ar(l);b.classList.toggle('done',l<=0);if(navigator.vibrate)navigator.vibrate(l<=0?40:10);
  });
 },
 duas(tab){
  tab=tab||'q';title.textContent='الأدعية';
  let h=`<div class="seg"><button data-go="duas:q" class="${tab==='q'?'on':''}">أدعية قرآنية</button><button data-go="duas:p" class="${tab==='p'?'on':''}">أدعية نبوية</button></div>`;
  if(tab==='q'){
   h+=`<div class="note" style="margin:4px 0 10px">آيات من القرآن الكريم فيها دعاء. النص كاملاً كما ورد في الآية.</div>`;
   D.quran.forEach((x,i)=>{h+=cardHtml({id:`q:${i}`,title:x.title,t:x.t,src:x.src,quran:1})});
   h+='<div class="src">النص القرآني بالرسم العثماني من واجهة api.alquran.cloud</div>';
  }else{
   h+='<div class="list">';
   D.pro.forEach((g,gi)=>{h+=`<button class="row" data-go="dlist:${gi}"><span>${g.name}</span><span class="ch">${ar(g.items.length)}</span></button>`});
   h+='</div><div class="src">الأدعية النبوية مأخوذة من كتاب حصن المسلم</div>';
  }
  view.innerHTML=h;bindCards();
 },
 dlist(gi){
  const g=D.pro[gi];title.textContent=g.name;
  let h='<div class="bar"><button class="back" data-go="duas:p">› رجوع</button>'+fsCtl()+'</div>';
  g.items.forEach((x,i)=>{h+=cardHtml({id:`p:${gi}:${i}`,title:x.title,t:x.t,src:'حصن المسلم',c:x.c})});
  view.innerHTML=h;bindCards();bindFs();
 },
 favs(){
  title.textContent='المفضلة';
  const ids=J('favs',[]);
  let h='';
  if(!ids.length) h='<div class="card empty">'+IC('heart')+'<div>لا توجد مفضلة بعد</div><small>اضغط على القلب في أي ذكر أو دعاء لحفظه هنا</small></div>';
  ids.forEach(id=>{const it=getItem(id);if(it)h+=cardHtml(it)});
  view.innerHTML=h;bindCards();
 },
 tasbih(){
  title.textContent='السبحة';
  const P=[['سُبْحَانَ اللَّهِ',33],['الْحَمْدُ لِلَّهِ',33],['اللَّهُ أَكْبَرُ',34],['لَا إِلَهَ إِلَّا اللَّهُ',100],['أَسْتَغْفِرُ اللَّهَ',100],['حُرّ',0]];
  let st=J('tasbih',{p:0,n:0,total:0});
  const draw=()=>{const [nm,lim]=P[st.p];
   view.innerHTML=`<div class="seg" style="overflow-x:auto">${P.map((p,i)=>`<button data-p="${i}" class="${i===st.p?'on':''}" style="white-space:nowrap">${p[0]==='حُرّ'?'حرّ':p[0]}</button>`).join('')}</div>
   <div class="card" style="text-align:center"><div class="zk" style="text-align:center">${nm==='حُرّ'?'تسبيح حرّ':nm}</div>
   <div class="tbig" id="tb">${ar(st.n)}</div><div class="pbar"><i id="pb" style="width:${lim?Math.min(100,(st.n%(lim+0.0001))/lim*100):0}%"></i></div><div class="note">${lim?'الهدف '+ar(lim)+' · ':''}الإجمالي ${ar(st.total)}</div>
   <button class="btn2" id="rs" style="margin-top:14px">إعادة العدّ</button></div>`;
   $('#tb').onclick=()=>{st.n++;st.total++;LS.setItem('tasbih',JSON.stringify(st));$('#tb').textContent=ar(st.n);if(lim){const pb=$('#pb');if(pb)pb.style.width=Math.min(100,st.n/lim*100)+'%'}
     if(navigator.vibrate)navigator.vibrate(lim&&st.n%lim===0?[60,40,60]:12);$('.note').textContent=(lim?'الهدف '+ar(lim)+' · ':'')+'الإجمالي '+ar(st.total)};
   $('#rs').onclick=()=>{st.n=0;LS.setItem('tasbih',JSON.stringify(st));draw()};
   view.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{st.p=+b.dataset.p;st.n=0;draw()});
  };draw();
 },
 prayer(){
  title.textContent='مواقيت الصلاة';
  const t=times(),nx=nextPrayer();
  const opts=CITIES.map((c,i)=>`<option value="${i}" ${c[0]===place.n?'selected':''}>${c[0]}</option>`).join('');
  view.innerHTML=`<div class="card"><small style="color:var(--mut)">${new Date().toLocaleDateString('ar-SA',{weekday:'long',day:'numeric',month:'long'})}</small>
  ${Object.keys(PN).map(k=>`<div class="prow ${k===nx.k?'next':''}"><span>${PN[k]}</span><b>${tm(t[k])}</b></div>`).join('')}</div>
  <select id="city">${opts}${CITIES.some(c=>c[0]===place.n)||place.n==='موقعي'?'':`<option value="cur" selected>${place.n}</option>`}<option value="gps" ${place.n==='موقعي'?'selected':''}>📍 موقعي الحالي</option></select>
  <button class="btn2 qb" data-go="qibla">${IC('qibla','sm')} اتجاه القبلة</button>${Notif.ok?`<button class="btn2" id="nt" style="margin-top:10px">${Notif.on()?'تنبيهات الصلاة والأذكار مفعّلة (اضغط للإيقاف)':'تفعيل تنبيهات الصلاة والأذكار'}</button><div class="note">التنبيهات تعمل أثناء فتح التطبيق أو بقائه في الخلفية. ${Notif.rem?'في نسخة الأندرويد تعمل التنبيهات حتى مع إغلاق التطبيق.':'للأذان التلقائي مع إغلاق التطبيق نحتاج نسخة أندرويد.'}</div>`:''}<div class="note">طريقة الحساب: ${MN[place.m]||'رابطة العالم الإسلامي'}. التوقيت حسب ${place.tz?'توقيت المدينة المختارة':'جهازك'}.</div>`;
  if($('#nt'))$('#nt').onclick=async()=>{if(Notif.on()){Notif.disable()}else{const r=await Notif.enable();if(r==='denied')alert('الإشعارات مرفوضة من إعدادات المتصفح')}V.prayer()};
  geoPanel();
  if(Notif.rem&&Notif.pr)nativeSettings();
  $('#city').onchange=e=>{
   const v=e.target.value;
   if(v==='cur')return;
   if(v==='gps'){navigator.geolocation.getCurrentPosition(p=>{place={n:'موقعي',lat:p.coords.latitude,lon:p.coords.longitude,m:methodFor(null,p.coords.latitude,p.coords.longitude)};LS.setItem('place',JSON.stringify(place));V.prayer()},()=>alert('تعذر تحديد الموقع'))}
   else{const c=CITIES[v];place={n:c[0],lat:c[1],lon:c[2],m:c[3]};LS.setItem('place',JSON.stringify(place));V.prayer()}
  };
 },
 qibla(){
  title.textContent='اتجاه القبلة';
  const b=qiblaBearing(place.lat,place.lon);
  let ticks='';for(let d=0;d<360;d+=5){const M=d%30===0,L=M?14:(d%10===0?9:5);ticks+=`<line x1="150" y1="6" x2="150" y2="${6+L}" transform="rotate(${d} 150 150)" stroke="${M?'#f3d78a':'#8a6f34'}" stroke-width="${M?2.4:1.2}"/>`}
  const card=[['ش',0],['ق',90],['ج',180],['غ',270]].map(([t,d])=>`<text x="150" y="42" transform="rotate(${d} 150 150)" text-anchor="middle" font-size="20" font-weight="700" fill="${d?'#e8c466':'#ff6b5a'}" font-family="Cairo">${t}</text>`).join('');
  view.innerHTML=`<button class="back" data-go="prayer">› رجوع</button><div class="card" style="text-align:center">
  <div class="qwrap"><svg class="qptr" viewBox="0 0 30 30"><path d="M15 3l9 20H6z" fill="url(#gold)"/></svg>
  <div class="compass" id="cmp"><svg id="ring" class="ring" viewBox="0 0 300 300">${ticks}${card}
   <g transform="rotate(${b} 150 150)"><rect x="138" y="52" width="24" height="24" rx="3" fill="#000" stroke="#f3d78a" stroke-width="2"/><rect x="138" y="58" width="24" height="5" fill="#e8c466"/><line x1="150" y1="80" x2="150" y2="150" stroke="#e8c466" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 5"/></g></svg>
  <div class="qhead" id="hd">--°</div></div></div>
  <div class="qstate" id="qs">اتجاه القبلة ${ar(Math.round(b))}° من الشمال</div>
  <button class="btn2" id="cp">تشغيل البوصلة</button>
  <div class="note" id="cn">ضع الجوال أفقياً. لتحسين الدقة حرّك الجوال على شكل ٨ في الهواء وابتعد عن المعادن والمغناطيس.</div></div>`;
  let cur=null,shown=0,got=false,aligned=false;
  const ring=$('#ring'),cmp=$('#cmp');
  const onHeading=h=>{
   got=true;cur=cur==null?h:cur+angDiff(cur,h)*0.25;cur=(cur+360)%360;
   shown+=angDiff(shown,cur);
   ring.style.transform=`rotate(${-shown}deg)`;
   $('#hd').textContent=ar(Math.round(cur))+'°';
   const d=Math.abs(angDiff(cur,b));const al=d<=4;
   cmp.classList.toggle('aligned',al);$('#qs').textContent=al?'✓ أنت في اتجاه القبلة':(d<=20?'قريب جداً، لف شوية':'لف الجوال حتى تصل علامة الكعبة للسهم');
   $('#qs').classList.toggle('ok',al);
   if(al&&!aligned&&navigator.vibrate)navigator.vibrate([30,40,30]);aligned=al;
  };
  window.__qh=onHeading;
  const handler=e=>{const h=headingFrom(e);if(h!=null)onHeading(h)};
  $('#cp').onclick=async()=>{
   try{
    if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){
     if(await DeviceOrientationEvent.requestPermission()!=='granted'){$('#cn').textContent='لازم توافق على إذن الحركة والاتجاه من الإعدادات';return}}
    addEventListener('deviceorientationabsolute',handler,true);
    if(!('ondeviceorientationabsolute' in window))addEventListener('deviceorientation',handler,true);
    else addEventListener('deviceorientation',e=>{if(!got)handler(e)},true);
    $('#cp').style.display='none';
    setTimeout(()=>{if(!got)$('#cn').textContent='حساس البوصلة غير متاح على هذا الجهاز أو المتصفح. استخدم الاتجاه الظاهر (${ar(Math.round(b))}°) مع أي بوصلة.'.replace('${ar(Math.round(b))}',ar(Math.round(b)))},2500);
   }catch(err){$('#cn').textContent='البوصلة غير متاحة على هذا الجهاز'}
  };
 }
};
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tile,.cbtn,.tbig,button.row,.seg button,.btn2');if(!t)return;
 const r=t.getBoundingClientRect(),s=document.createElement('span');s.className='rip';const d=Math.max(r.width,r.height)*1.6;
 s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;t.appendChild(s);setTimeout(()=>s.remove(),650);
 if(t.matches('.tbig,.cbtn')){t.classList.remove('pulse');void t.offsetWidth;t.classList.add('pulse')}});
;(function(){const s=document.getElementById('splash');if(!s)return;const hide=()=>{s.classList.add('out');setTimeout(()=>s.remove(),700)};setTimeout(hide,1300);setTimeout(()=>{if(document.getElementById('splash'))hide()},3500)})();
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){const [t,...a]=g.dataset.go.split(':');go(t,a.join(':'));return}const b=e.target.closest('#tabs button');if(b)go(b.dataset.t)});
go('home');
if('serviceWorker' in navigator&&0){}
