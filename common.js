(function common(){
 window.$=s=>document.querySelector(s);
 window.esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.n=v=>Math.max(0,Number(v)||0);
 window.today=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 window.addDays=(s,k)=>{let d=new Date(s+'T12:00:00');d.setDate(d.getDate()+k);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 window.fmt=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
 window.download=(name,data)=>{let u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
 window.openStore=async function(key,defaults){
  let db=null;try{db=await new Promise((resolve,reject)=>{let r=indexedDB.open('html-apps-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('apps');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Storage blocked'))})}catch(e){}
  const local=()=>{try{return JSON.parse(localStorage.getItem(key))}catch(e){return null}};
  let value=null;
  if(db){try{value=await new Promise((resolve,reject)=>{let r=db.transaction('apps').objectStore('apps').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}catch(e){db=null}}
  let queue=Promise.resolve();
  function status(msg){let el=$('#storage');if(el)el.textContent=msg}
  return {value:value??local()??defaults,save(v){let snapshot=JSON.stringify(v);queue=queue.catch(()=>{}).then(async()=>{try{if(db){await new Promise((resolve,reject)=>{let tx=db.transaction('apps','readwrite');tx.objectStore('apps').put(JSON.parse(snapshot),key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});status('Saved on this device');return}localStorage.setItem(key,snapshot);status('Saved on this device')}catch(e){status('Storage failed — export a backup now.')}});return queue}};
 };
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{let e=$('#offline');if(e)e.textContent='Offline setup unavailable. Open over HTTPS.'}));
})();