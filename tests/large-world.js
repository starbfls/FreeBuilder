(async()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const results=[];
 const settle=async()=>{
   const limit=performance.now()+60000;
   while(runtime.stats.pending&&performance.now()<limit)await pause(50);
   check(!runtime.stats.pending,'stream timeout '+runtime.stats.pending);
   draw();
 };
 const geometry=()=>{
   let tris=0,nodes=0;
   for(const [j,i] of items.entries()){
     if(Math.abs(i.q)>3||Math.abs(i.r)>3)continue;
     const root=runtime.models[j];
     check(root,'missing near object '+j);
     root.traverse(m=>{if(m.isMesh){nodes++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3}});
   }
   return nodes+'/'+tris;
 };
 const readyBy=performance.now()+30000;
 while((document.body.inert||loadingWorld||!$('worlds').textContent.includes('世界1'))&&performance.now()<readyBy)await pause(100);
 check(!document.body.inert&&!loadingWorld,'world startup '+$('sync').textContent);
 const original=veniceAll();
 await shared.importWorld(original,'原版威尼斯');
 check(items.length===original.length,'import '+$('sync').textContent+' '+$('worldNotice').textContent);
 span=30;focus.set(0,0,0);draw();
 const reference=geometry();

 for(const count of [3000,6000,10000,15000]){
   const data=[];
   for(let j=0;j<Math.floor(count/2500);j++)data.push(...districtAt(original,{q:(j%3)*78,r:Math.floor(j/3)*68},0));
   for(let j=0;data.length<count;j++)data.push(tile(j%100-50,130+Math.floor(j/100),j%3?'grass':'meadow'));
   check(valid(data),'invalid '+count);
   const start=performance.now();
   let last=start,gap=0,beats=0;
   const timer=setInterval(()=>{const t=performance.now();gap=Math.max(gap,t-last);last=t;beats++},8);
   await shared.importWorld(data,'混合'+count);
   await pause(40);clearInterval(timer);
   check(items.length===count&&runtime.stats.overview&&beats,'load '+count);
   const report={count,load:Math.round(performance.now()-start),gap:Math.round(gap),calls:runtime.stats.calls,tri:runtime.stats.triangles};
   if(count===15000){
     // Reopen a saved panorama through the same UI used by a world switch.
     await shared.flush();
     await shared.importWorld([tile(0,0,'grass')],'缓存测试');
     $('worlds').click();
     for(let n=0;n<200&&(!$('worldDialog').open||$('worldDialog').inert);n++)await pause(50);
     const saved=[...$('worldList').children].find(c=>c.textContent.includes('混合15000'));
     const started=performance.now();
     saved.querySelector('button').click();
     for(let n=0;n<1200&&$('worldDialog').open;n++)await pause(16);
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     report.restore=Math.round(performance.now()-started);
     report.cacheHits=runtime.stats.cacheHits;
     check(items.length===count&&runtime.stats.overview&&report.cacheHits>0,'panorama cache');
     check(runtime.stats.triangles===report.tri,'changed panorama');
     const down=new THREE.Raycaster(new THREE.Vector3(0,70,0),new THREE.Vector3(0,-1,0));
     check(runtime.pick(down)?.index>=0,'overview picking');
   }
   const t=performance.now();
   span=30;focus.set(0,0,0);draw();
   await settle();
   check(runtime.stats.lod===0,'near detail');
   check(geometry()===reference,'near fidelity');
   report.near=Math.round(performance.now()-t);
   report.resident=runtime.models.filter(Boolean).length;
   check(report.resident>0&&report.resident<count,'unbounded detail');
   if(count===15000){
     const extra=items.concat(tile(300,300,'grass'));
     check(!valid(extra)&&!valid(extra.concat(extra.slice(2))),'oversize');
     commit(extra);check(items.length===count,'limit');
     const frames=[];
     for(let n=0;n<12;n++){
       const t=performance.now();
       focus.x=Math.sin(n*.6)*4;span=30+Math.cos(n*.5)*3;draw();
       await new Promise(resolve=>requestAnimationFrame(resolve));
       frames.push(performance.now()-t);
     }
     report.frameMedian=Math.round(frames.sort((a,b)=>a-b)[6]);
     focus.x=0;span=30;draw();await settle();
     const index=items.findIndex(i=>i.type==='vePave'&&Math.abs(i.q)<3&&Math.abs(i.r)<3);
     check(index>=0,'local tile');
     const edited=items.slice();
     edited[index]={...edited[index],rot:mod6(edited[index].rot+1)};
     commit(edited,index);await settle();
     check(items[index].rot===edited[index].rot&&runtime.stats.rebuilt<200,'local rebuild');
     historyStep(past,future);await settle();check(geometry()===reference,'local undo');
     const start=performance.now();
     focus.copy(centre(0,164));draw();await settle();
     check(!runtime.models.some((m,j)=>m&&Math.abs(items[j].q)<3&&Math.abs(items[j].r)<3),'eviction');
     focus.set(0,0,0);draw();await settle();
     check(geometry()===reference,'reloaded geometry');
     report.panReturn=Math.round(performance.now()-start);
     for(const mode of ['high','normal','fast','auto']){
       quality.value=mode;quality.onchange();
       check(runtime.stats.lod===0&&geometry()===reference,'quality '+mode);
     }
   }
   const edit=performance.now();
   commit(items.slice(0,-1));
   check(items.length===count-1,'edit');
   historyStep(past,future);
   check(items.length===count,'undo');
   report.editUndo=Math.round(performance.now()-edit);
   historyStep(future,past);check(items.length===count-1,'redo');
   historyStep(past,future);check(items.length===count,'undo 2');
   await shared.flush();
   check(renderer.getContext().getError()===0,'GL');
   results.push(report);console.log(JSON.stringify(report));
 }
 await shared.importWorld([tile(0,0,'grass')],'小世界');
 check(items.length===1&&!runtime.stats.streaming&&runtime.models.length===1,'switch down');
 $('worlds').click();
 for(let n=0;n<200&&(!$('worldDialog').open||$('worldDialog').inert);n++)await pause(50);
 const target=[...$('worldList').children].find(c=>c.textContent.includes('混合15000'));
 check(target,'missing stored world');target.querySelector('button').click();
 for(let n=0;n<1200&&$('worldDialog').open;n++)await pause(50);
 await settle();
 check(items.length===15000&&span===30&&geometry()===reference,'restore large save');
 return results;
})()