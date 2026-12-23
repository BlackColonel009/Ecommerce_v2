(() => {
 const main=document.querySelector('#contenu-principal');
 if(!main)return;
 let data,offset=0,active='',timer;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function render(){
   if(!data)return;
   clearTimeout(timer);
   const now=Date.now()+offset;
   const t=data.find(i=>location.hash==='#preview-'+i.theme ||
     (!location.hash.startsWith('#preview-') && i.enabled && Date.parse(i.starts_at)<=now && now<Date.parse(i.ends_at)));
   const next=Math.min(...data.flatMap(i=>[Date.parse(i.starts_at),Date.parse(i.ends_at)]).filter(n=>n>now),Date.UTC(2027,0,1)>now?Date.UTC(2027,0,1):Infinity);
   if(isFinite(next))timer=setTimeout(render,Math.min(next-now+10,2147483647));
   const before=now<Date.UTC(2027,0,1);
   const key=JSON.stringify([t,motion.matches,before]);
   if(active===key)return;
   active=key;
   main.querySelectorAll('.nt-fete,.nt-flakes,.nt-festoon').forEach(el=>el.remove());
   delete main.dataset.twinkle;
   delete main.dataset.fete;
   if(!t)return;
   main.dataset.fete=t.theme;
   const snow=t.theme==='christmas';
   const bar=document.createElement('div');
   bar.className='nt-fete';
   const msg=document.createElement('strong');
   msg.textContent=!snow && before && t.message==='Bonne et heureuse année 2027 !'?'Cap sur 2027 !':t.message;
   bar.append(msg);
   main.prepend(bar);
   if(t.animations && !motion.matches) main.dataset.twinkle='on';
   for(const selector of ['.nt-hero','.nt-deals','[aria-labelledby="accessories-title"]','.nt-brands']){
     const section=main.querySelector(selector);
     if(!section)continue;
     const trim=document.createElement('div');
     trim.className='nt-festoon';
     trim.setAttribute('aria-hidden','true');
     for(let i=0;i<12;i++){
       const span=document.createElement('span');
       span.innerHTML='<i></i><i></i><i></i>';
       trim.append(span);
     }
     section.before(trim);
   }
   if(!snow && before){
     const count=document.createElement('small');
     bar.append(count);
     const tick=()=>{
       if(!bar.isConnected)return;
       const minutes=Math.ceil((Date.UTC(2027,0,1)-Date.now()-offset)/60000);
       count.textContent=Math.floor(minutes/1440)+' j  '+Math.floor(minutes/60)%24+' h  '+minutes%60+' min avant 2027';
       setTimeout(tick,10000);
     };
     tick();
   }
   if(!t.animations||motion.matches)return;
   const layer=document.createElement('div');
   layer.className='nt-flakes';
   layer.setAttribute('aria-hidden','true');
   for(let i=0;i<(innerWidth<640?17:38);i++){
     const f=document.createElement('i');
     f.textContent=snow?['❄','•','❅'][i%3]:['✦','◆','•'][i%3];
     f.style.cssText='left:'+Math.random()*100+'%;font-size:'+(9+Math.random()*14)+'px;animation-duration:'+(7+Math.random()*10)+'s;animation-delay:-'+Math.random()*16+'s';
     layer.append(f);
   }
   main.append(layer);
 }
 async function refresh(){
   try{
     const r=await fetch(window.API+'/homepage-themes',{cache:'no-store'});
     if(!r.ok)return;
     const result=await r.json();
     data=result.themes;offset=Date.parse(result.now)-Date.now();render();
   }catch{/* L’accueil reste utilisable sans calendrier. */}
 }
 motion.addEventListener('change',render);
 window.addEventListener('hashchange',render);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 setInterval(()=>{if(!document.hidden)refresh()},120000);
 refresh();
})();
