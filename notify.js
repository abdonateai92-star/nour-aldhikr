// Prayer reminders. A web app can only fire these while it is open or recently running in the background.
window.Notif=(function(){
 const ok='Notification' in window&&'serviceWorker' in navigator;let timers=[];
 const on=()=>ok&&Notification.permission==='granted'&&localStorage.getItem('notif')==='1';
 async function show(name,msg){try{const r=await navigator.serviceWorker.ready;r.showNotification('نور الذكر',{body:msg||('حان الآن وقت صلاة '+name),icon:'icon.svg',badge:'icon.svg',tag:'prayer-'+name,lang:'ar',dir:'rtl',vibrate:[200,100,200]})}catch(e){}}
 function schedule(){timers.forEach(clearTimeout);timers=[];if(!on())return;
  const now=Date.now();
  for(const day of [0,1]){const t=times(new Date(now+day*864e5));
   for(const k of ['fajr','dhuhr','asr','maghrib','isha']){const ms=t[k]-now;if(ms>1000&&ms<2147e6)timers.push(setTimeout(()=>show(PN[k]),ms))}}}
 async function enable(){if(!ok)return 'unsupported';const p=await Notification.requestPermission();if(p!=='granted')return 'denied';localStorage.setItem('notif','1');schedule();show('', 'تم تفعيل تنبيهات الصلاة').catch(()=>{});return 'on'}
 function disable(){localStorage.setItem('notif','0');timers.forEach(clearTimeout);timers=[]}
 if(ok){navigator.serviceWorker.register('sw.js').catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});addEventListener('load',schedule)}
 return {ok,on,enable,disable,schedule};
})();
