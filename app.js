const IC=n=>`<svg class="ic big"><use href="#i-${n}"/></svg>`;
const $=s=>document.querySelector(s),LS=localStorage;
const view=$('#view'),title=$('#title');
const A=window.AZKAR;
const CITIES=[
 ['الدمام',26.4207,50.0888,'UQ'],['الرياض',24.7136,46.6753,'UQ'],['مكة',21.3891,39.8579,'UQ'],['المدينة',24.5247,39.5692,'UQ'],['جدة',21.4858,39.1925,'UQ'],
 ['القاهرة',30.0444,31.2357,'EG'],['الإسكندرية',31.2001,29.9187,'EG']];
const PN={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const J=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch(e){return d}};
let place=J('place',{n:'الدمام',lat:26.4207,lon:50.0888,m:'UQ'});
const tm=d=>d.toLocaleTimeString('ar-SA-u-nu-latn',{hour:'2-digit',minute:'2-digit',hour12:true});
function times(date=new Date()){
 const c=new adhan.Coordinates(place.lat,place.lon);
 const p=place.m==='EG'?adhan.CalculationMethod.Egyptian():adhan.CalculationMethod.UmmAlQura();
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
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===(t==='read'?'azkar':t)));
 view.scrollTop=0; V[t](arg);
}
const V={
 home(){
  title.textContent='نور الذكر';
  const h=new Date().getHours(),morning=h>=3&&h<15;
  view.innerHTML=`<div class="card hero"><svg class="mosque" viewBox="0 0 320 120"><use href="#mosque"/></svg><small>الصلاة القادمة</small><div class="nm" id="hn"></div><div class="big" id="hc"></div><small id="ht"></small><small>${place.n}</small></div>
  <div class="grid"><button class="tile" data-go="read:1:${morning?'m':'e'}">${IC(morning?'sun':'moon')}${morning?'أذكار الصباح':'أذكار المساء'}</button>
  <button class="tile" data-go="read:27">${IC('pray')}أذكار بعد الصلاة</button>
  <button class="tile" data-go="read:2">${IC('sleep')}أذكار النوم</button>
  <button class="tile" data-go="tasbih">${IC('beads')}السبحة</button></div>
  <div class="src">﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾</div>`;
  const tick=()=>{const n=nextPrayer();$('#hn').textContent=PN[n.k];$('#hc').textContent=cd(n.d-new Date());$('#ht').textContent=tm(n.d)};
  tick();timer=setInterval(tick,1000);
 },
 azkar(){
  title.textContent='الأذكار';
  const feat=[[1,'أذكار الصباح'],[1,'أذكار المساء'],[27,0],[2,0],[3,0]];
  let h='<div class="list"><div class="sec">الأساسية</div>';
  h+=`<button class="row" data-go="read:1:m"><span>أذكار الصباح</span>${IC('sun')}</button><button class="row" data-go="read:1:e"><span>أذكار المساء</span>${IC('moon')}</button>`;
  for(const id of [27,2,3]) h+=`<button class="row" data-go="read:${id}"><span>${A.find(c=>c.id==id).name}</span><span>‹</span></button>`;
  h+='<div class="sec">كل الأبواب</div>';
  for(const c of A) if(![1,27,2,3].includes(c.id)) h+=`<button class="row" data-go="read:${c.id}"><span>${c.name}</span><span>${ar(c.items.length)}</span></button>`;
  view.innerHTML=h+'</div>';
 },
 read(arg){
  const [id,mode]=String(arg).split(':'),cat=A.find(c=>c.id==id);
  const key=`prog-${id}-${mode||''}-${new Date().toDateString()}`,prog=J(key,{});
  title.textContent=id==1?(mode==='e'?'أذكار المساء':'أذكار الصباح'):cat.name;
  const items=cat.items.map((x,i)=>({x,i})).filter(o=>!(mode==='e'&&o.x.m));
  let h='<button class="back" data-go="azkar">› رجوع</button>';
  if(id==1) h+=`<div class="seg"><button data-go="read:1:m" class="${mode!=='e'?'on':''}">الصباح</button><button data-go="read:1:e" class="${mode==='e'?'on':''}">المساء</button></div>`;
  for(const {x,i} of items){
   const txt=mode==='e'&&x.e?x.e:x.t,left=x.c-(prog[i]||0);
   h+=`<div class="card"><div class="zk">${txt}</div><div class="zk-foot"><span class="chip">التكرار ${ar(x.c)}</span>
   <button class="cbtn ${left<=0?'done':''}" data-i="${i}" data-c="${x.c}">${left<=0?'تم ✓':ar(left)}</button></div></div>`;
  }
  h+='<div class="src">المصدر: حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني</div>';
  view.innerHTML=h;
  view.querySelectorAll('.cbtn').forEach(b=>b.onclick=()=>{
   const i=b.dataset.i,c=+b.dataset.c;prog[i]=Math.min(c,(prog[i]||0)+1);LS.setItem(key,JSON.stringify(prog));
   const l=c-prog[i];b.textContent=l<=0?'تم ✓':ar(l);b.classList.toggle('done',l<=0);if(navigator.vibrate)navigator.vibrate(l<=0?40:10);
  });
 },
 tasbih(){
  title.textContent='السبحة';
  const P=[['سُبْحَانَ اللَّهِ',33],['الْحَمْدُ لِلَّهِ',33],['اللَّهُ أَكْبَرُ',34],['لَا إِلَهَ إِلَّا اللَّهُ',100],['أَسْتَغْفِرُ اللَّهَ',100],['حُرّ',0]];
  let st=J('tasbih',{p:0,n:0,total:0});
  const draw=()=>{const [nm,lim]=P[st.p];
   view.innerHTML=`<div class="seg" style="overflow-x:auto">${P.map((p,i)=>`<button data-p="${i}" class="${i===st.p?'on':''}" style="white-space:nowrap">${p[0]==='حُرّ'?'حرّ':p[0]}</button>`).join('')}</div>
   <div class="card" style="text-align:center"><div class="zk" style="text-align:center">${nm==='حُرّ'?'تسبيح حرّ':nm}</div>
   <div class="tbig" id="tb">${ar(st.n)}</div><div class="note">${lim?'الهدف '+ar(lim)+' · ':''}الإجمالي ${ar(st.total)}</div>
   <button class="btn2" id="rs" style="margin-top:14px">إعادة العدّ</button></div>`;
   $('#tb').onclick=()=>{st.n++;st.total++;LS.setItem('tasbih',JSON.stringify(st));$('#tb').textContent=ar(st.n);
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
  <select id="city">${opts}<option value="gps" ${place.n==='موقعي'?'selected':''}>📍 موقعي الحالي</option></select>
  <div class="note">طريقة الحساب: ${place.m==='EG'?'الهيئة المصرية العامة للمساحة':'أم القرى'}. التوقيت حسب جهازك.</div>`;
  $('#city').onchange=e=>{
   const v=e.target.value;
   if(v==='gps'){navigator.geolocation.getCurrentPosition(p=>{place={n:'موقعي',lat:p.coords.latitude,lon:p.coords.longitude,m:(Math.abs(p.coords.longitude-31)<6&&p.coords.latitude<32&&p.coords.latitude>22)?'EG':'UQ'};LS.setItem('place',JSON.stringify(place));V.prayer()},()=>alert('تعذر تحديد الموقع'))}
   else{const c=CITIES[v];place={n:c[0],lat:c[1],lon:c[2],m:c[3]};LS.setItem('place',JSON.stringify(place));V.prayer()}
  };
 },
 qibla(){
  title.textContent='اتجاه القبلة';
  const b=qiblaBearing(place.lat,place.lon);
  let ticks='';for(let d=0;d<360;d+=5){const M=d%30===0,L=M?14:(d%10===0?9:5);ticks+=`<line x1="150" y1="6" x2="150" y2="${6+L}" transform="rotate(${d} 150 150)" stroke="${M?'#f3d78a':'#8a6f34'}" stroke-width="${M?2.4:1.2}"/>`}
  const card=[['ش',0],['ق',90],['ج',180],['غ',270]].map(([t,d])=>`<text x="150" y="42" transform="rotate(${d} 150 150)" text-anchor="middle" font-size="20" font-weight="700" fill="${d?'#e8c466':'#ff6b5a'}" font-family="Cairo">${t}</text>`).join('');
  view.innerHTML=`<div class="card" style="text-align:center">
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
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){const [t,...a]=g.dataset.go.split(':');go(t,a.join(':'))}});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.t));
go('home');

document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tile,.cbtn,.tbig,button.row,.seg button,.btn2');if(!t)return;
 const r=t.getBoundingClientRect(),s=document.createElement('span');s.className='rip';const d=Math.max(r.width,r.height)*1.6;
 s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;t.appendChild(s);setTimeout(()=>s.remove(),650);
 if(t.matches('.tbig,.cbtn')){t.classList.remove('pulse');void t.offsetWidth;t.classList.add('pulse')}});
