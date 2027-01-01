const fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=process.cwd(),local=path.join(root,'.local');
fs.mkdirSync(local,{recursive:true});
const dir=fs.mkdtempSync(path.join(local,'world-test-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:'ignore'});
// Only remove this run's disposable Chrome profile. Screenshots live outside it.
chrome.once('close',async()=>{
 try{
   const resolved=await fs.promises.realpath(dir);
   if(resolved!==dir || path.dirname(resolved)!==local || !/^world-test-[A-Za-z0-9]{6}$/.test(path.basename(resolved)))return;
   await fs.promises.rm(resolved,{recursive:true,force:true,maxRetries:4,retryDelay:200});
 }catch(error){console.warn('Chrome profile cleanup skipped:',dir,error.code)}
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let ws,host;
 const remote=process.argv.includes('--http');
 try{
 const active=path.join(dir,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(active);i++)await wait(100);
 const port=fs.readFileSync(active,'utf8').split('\n')[0];
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(p=>p.type==='page');
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const tasks=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)tasks.get(m.id)(m.result);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='log')console.log(m.params.args[0]?.value);if(m.method==='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception?.description)};
 const send=(method,params={})=>new Promise(r=>{tasks.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.prompt=(s,v)=>v;window.confirm=()=>true;if(!localStorage.getItem('landscape-v1'))localStorage.setItem('landscape-v1',JSON.stringify([{type:'grass',q:0,r:0,x:0,z:0,rot:0}]))"});
 let url=require('url').pathToFileURL(path.join(root,'editor.html')).href;
 if(remote){
   // Use an ephemeral origin and disposable save folder, never the running editor.
   let api;
   host=require('node:http').createServer((req,res)=>{
     if(req.url==='/editor/editor.js'){
       res.setHeader('Content-Type','text/javascript; charset=utf-8');
       return res.end(fs.readFileSync('editor/editor.js','utf8').replace('http://127.0.0.1:43127',url.origin));
     }
     api.emit('request',req,res);
   });
   await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve));
   url=new URL('http://127.0.0.1:'+host.address().port+'/editor.html');
   api=require('../server.cjs')(path.join(dir,'test-data'),url.origin);
   await send('Page.addScriptToEvaluateOnNewDocument',{source:
     "window.workerMessages=0;window.Worker=class extends Worker{postMessage(m){window.workerMessages++;super.postMessage(m)}}"});
 }
 const alpine=process.argv.includes('--alpine');
 const transport=process.argv.includes('--transport');
 const migration=process.argv.includes('--migration');
 const journey=process.argv.includes('--journey');
 const atlas=process.argv.includes('--atlas');
 if(atlas){
   url=new URL(journey?'editor/atlas.html':'editor/atlas-world.html',url);
   await send('Emulation.setDeviceMetricsOverride',{width:1280,height:850,deviceScaleFactor:1,mobile:false});
 }
 await send('Page.navigate',{url:String(url)});
 await wait(3000);
 if(atlas&&process.argv.includes('--icons')){
   const render=await send('Runtime.evaluate',{expression:fs.readFileSync('tools/atlas-icons.js','utf8'),awaitPromise:true,returnByValue:true});
   if(render.exceptionDetails)throw Error(render.exceptionDetails.exception.description);
   const {keys,image}=render.result.value;
   fs.writeFileSync('editor/icons/world.webp',Buffer.from(image.split(',')[1],'base64'));
   fs.writeFileSync('editor/icons/world.js','const worldIcons='+JSON.stringify(keys)+';\n');
   console.log(keys.length);return;
 }
 const building=atlas&&process.argv.includes('--build');
 if(journey){
   const run=async expression=>{
     const res=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
     if(res.exceptionDetails)throw Error(res.exceptionDetails.exception.description);
     console.log(res.result.value);
   };
   const capture=async name=>{
     const shot=await send('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(local,'journal-'+name+'.png'),Buffer.from(shot.data,'base64'));
   };
   await capture('setup');
   await run("$('seed').value='486173';$('generate').click()");
   await wait(3400);
   await run("if(!world||$('enter').hidden)throw Error($('status').textContent);world.land");
   await capture('map');await run("$('enter').click()");
   await wait(3500);
   await capture('realm');
   const click=async(x,y)=>{
     for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
     await wait(400);
   };
   await click(45,28);
   await run("if(!play.hidden||$('chartroom').hidden)throw Error('return to generator');$('enter').click()");
   await wait(600);
   await click(45,28);
   await run("if(!play.hidden)throw Error('resume');'journey passed'");
   return;
 }
 if(atlas){
   const form=fs.readFileSync('editor/atlas.html','utf8').match(/<form[\s\S]*?<\/form>/)[0];
   await send('Runtime.evaluate',{expression:"document.body.insertAdjacentHTML('beforeend',"+JSON.stringify(form)+");$('settings').hidden=true;"+fs.readFileSync('editor/atlas-settings.js','utf8')});
 }
 const streets=atlas&&process.argv.includes('--streets');
 const river=atlas&&process.argv.includes('--river');
 const flora=atlas&&process.argv.includes('--flora');
 const life=flora||atlas&&process.argv.includes('--life');
 const sculpt=atlas&&process.argv.includes('--sculpt');
 const surfaces=atlas&&process.argv.includes('--surfaces');
 const stress=process.argv.includes('--large');
 const res=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:process.argv.includes('--slots')?fs.readFileSync('tests/atlas-slots.js','utf8'):streets?fs.readFileSync('tests/atlas-streets.js','utf8'):transport?fs.readFileSync('tests/atlas-transport.js','utf8'):alpine?fs.readFileSync('tests/atlas-alpine.js','utf8'):migration?fs.readFileSync('tests/atlas-migration.js','utf8'):building?fs.readFileSync('tests/atlas-construction.js','utf8'):river?fs.readFileSync('tests/atlas-river.js','utf8'):atlas&&process.argv.includes('--profile')?fs.readFileSync('tests/atlas-profile.js','utf8'):life?fs.readFileSync('tests/atlas-life.js','utf8'):sculpt?fs.readFileSync('tests/atlas-sculpt.js','utf8'):surfaces?fs.readFileSync('tests/atlas-surface.js','utf8'):atlas?fs.readFileSync('tests/atlas-browser.js','utf8'):remote?fs.readFileSync('tests/http-save.js','utf8'):stress?fs.readFileSync('tests/large-world.js','utf8'):`(async()=>{
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 async function until(fn,label){for(let n=0;n<150;n++){if(fn())return;await pause(100)}throw Error(label+' '+$('sync').textContent+' '+$('worldNotice').textContent)}
 const ready=()=>!document.body.inert&&!$('worldDialog').inert;
 const click=async id=>{$(id).click();await until(ready,id)};
 await until(()=>ready()&&$('worlds').textContent.includes('世界1'),'migration');
 if(items.length!==1)throw Error('legacy '+items.length+' '+localStorage.getItem('landscape-v1'));
 await click('worlds');await click('worldNew');
 if(items.length||!$('worlds').textContent.includes('世界2'))throw Error('new');
 commit([tile(1,0,'grass')]);commit([...items,tile(2,0,'grass')]);
 await until(()=>$('sync').textContent.includes('已保存'),'save');
 await click('worlds');await click('worldSnapshot');
 const find=label=>[...$('worldList').querySelectorAll('button')].find(b=>b.textContent===label);
 async function press(label){find(label).click();await until(ready,label)}
 await press('恢复为新世界');
 if(items.length!==2)throw Error('snapshot');
 await click('worlds');await press('复制');await click('worlds');await press('移入回收站');await click('worldTrash');await press('还原');await click('worldBack');
 if($('worldList').children.length!==4)throw Error('trash');
 const first=[...$('worldList').children].find(c=>c.textContent.includes('世界1'));
 first.querySelector('button').click();await until(ready,'switch');
 if(items.length!==1||past.length)throw Error('isolation');
 const wide=Array.from({length:600},(_,j)=>tile(j%20,Math.floor(j/20),'grass'));
 let beats=0;
 const timer=setInterval(()=>{if(loadingWorld)beats++},5);
 await shared.importWorld(wide,'全景测试');clearInterval(timer);
 if(!beats||!runtime.stats.overview||runtime.stats.calls>runtime.stats.chunks+5)throw Error('overview');
 const savedSpan=span;
 span=34;draw();
 if(runtime.stats.overview||!runtime.stats.calls)throw Error('detail');
 span=savedSpan;draw();
 await click('worlds');
 const enterByName=async name=>{
   const card=[...$('worldList').children].find(c=>c.querySelector('strong').textContent===name);
   card.querySelector('button').click();await until(ready,'switch '+name);
 };
 await enterByName('世界1');
 if(items.length!==1||runtime.stats.overview)throw Error('stale chunks');
 await click('worlds');await enterByName('全景测试');
 if(items.length!==600||!runtime.stats.overview||span!==savedSpan)throw Error('restore overview');
 return 'browser passed';
 })()`});
 if(streets&&!res.exceptionDetails){
   for(const name of Object.keys(res.result.value)){
     const check=await send('Runtime.evaluate',{expression:'streetView("'+name+'")'});
     if(check.exceptionDetails)throw Error(check.exceptionDetails.text);
     const shot=await send('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(local,'atlas-street-'+name+'.png'),Buffer.from(shot.data,'base64'));
   }
 }
 if(transport&&!res.exceptionDetails){
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(local,'atlas-transport.png'),Buffer.from(shot.data,'base64'));
 }
 if(alpine&&!res.exceptionDetails){
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(local,'atlas-alpine.png'),Buffer.from(shot.data,'base64'));
 }
 if(migration&&!res.exceptionDetails){
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(local,'journal-culture.png'),Buffer.from(shot.data,'base64'));
   const join=await send('Page.captureScreenshot',{format:'png',clip:{x:410,y:114,width:340,height:220,scale:2}});
   fs.writeFileSync(path.join(local,'river-join.png'),Buffer.from(join.data,'base64'));
 }
 if(river&&!res.exceptionDetails){
   for(const name of ['bend','fork','falls','delta','trunk','lake','meadow']){
     const check=name==='bend'?res:await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:'riverCase("'+name+'")'});
     console.log(JSON.stringify(check));if(check.exceptionDetails)process.exitCode=1;
     if(process.argv.includes('--preview')){
       const shot=await send('Page.captureScreenshot',{format:'png'});
       fs.writeFileSync(path.join(root,'.local','atlas-river-'+name+'.png'),Buffer.from(shot.data,'base64'));
       if(name==='meadow'){
         await send('Runtime.evaluate',{expression:"$('grid').click()"});
         const grid=await send('Page.captureScreenshot',{format:'png'});
         fs.writeFileSync(path.join(local,'atlas-hex.png'),Buffer.from(grid.data,'base64'));
       }
     }
   }
 }
 if(life&&!res.exceptionDetails){
   for(const name of flora?['peach','magnolia','treeFern','traveller','orchid','mushroom','tulip','iceGate','quartz','windPine','strangler','basalt','nurseLog','seaStacks','hoodoo','saguaro','euphrates']:['stag','swan','elephant','giantFig','iceFangs','giraffe','zebra','panda','penguin','macaw','gull','crane','owl','flamingo','whale','dolphin','fish','fanCoral','turtle','lion','windArch','camel']){
     const check=name==='stag'?res:await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:'focusLife("'+name+'")'});
     console.log(JSON.stringify(check));if(check.exceptionDetails)process.exitCode=1;
     if(process.argv.includes('--preview')){
       const shot=await send('Page.captureScreenshot',{format:'png'});
       fs.writeFileSync(path.join(root,'.local','atlas-life-'+name+'.png'),Buffer.from(shot.data,'base64'));
     }
   }
 }
 if(sculpt&&!res.exceptionDetails){
   for(let type=1;type<=9;type++){
     const test=type===1?res:await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:'sculptCase('+type+')'});
     console.log(JSON.stringify(test));if(test.exceptionDetails)process.exitCode=1;
     if(process.argv.includes('--preview')){
       const shot=await send('Page.captureScreenshot',{format:'png'});
       fs.writeFileSync(path.join(root,'.local','atlas-geo-'+type+'.png'),Buffer.from(shot.data,'base64'));
     }
   }
 }
 if(surfaces&&!res.exceptionDetails){
   for(const name of ['coast','desert','flat','rock','tundra']){
     if(name!=='coast'){
       const test=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:'surfaceCase("'+name+'")'});
       console.log(JSON.stringify(test));if(test.exceptionDetails)process.exitCode=1;
     }
     if(process.argv.includes('--preview')){
       const shot=await send('Page.captureScreenshot',{format:'png'});
       fs.writeFileSync(path.join(root,'.local','atlas-'+name+'.png'),Buffer.from(shot.data,'base64'));
     }
   }
 }
 if(building&&!res.exceptionDetails&&process.argv.includes('--preview')){
   for(const scale of [160,78,28]){
     await send('Runtime.evaluate',{expression:'magnify('+scale+'/frame.sx)'});
     const shot=await send('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(root,'.local','atlas-build-'+scale+'.png'),Buffer.from(shot.data,'base64'));
   }
   const ghost=await send('Runtime.evaluate',{expression:'magnify(160/frame.sx);focusGhost()',awaitPromise:true,returnByValue:true});
   console.log(JSON.stringify(ghost));if(ghost.exceptionDetails)process.exitCode=1;
   const previewShot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(local,'atlas-ghost.png'),Buffer.from(previewShot.data,'base64'));
   await send('Runtime.evaluate',{expression:'builder.cancel()'});
   const hill=await send('Runtime.evaluate',{expression:'focusHillside()',returnByValue:true});
   console.log(JSON.stringify(hill));if(hill.exceptionDetails)process.exitCode=1;
   const shot=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(root,'.local','atlas-build-slope.png'),Buffer.from(shot.data,'base64'));
   const sky=await send('Runtime.evaluate',{expression:'focusSky()',returnByValue:true});
   console.log(JSON.stringify(sky));if(sky.exceptionDetails)process.exitCode=1;
   if(process.argv.includes('--cover')){
     const cover=await send('Runtime.evaluate',{expression:"draw();surface.toDataURL('image/webp',.94)",returnByValue:true});
     fs.writeFileSync('editor/icons/cover.webp',Buffer.from(cover.result.value.split(',')[1],'base64'));
   }
   await wait(340);
   const photo=await send('Page.captureScreenshot',{format:'png'});
   fs.writeFileSync(path.join(local,'atlas-sky.png'),Buffer.from(photo.data,'base64'));
 }
 if(atlas&&!streets&&!building&&!river&&!life&&!sculpt&&!surfaces&&process.argv.includes('--preview')){
   const shots={forest:[110],spruce:[140,9],mixed:[105,10],tropical:[125,15],
     cherry:[128,'cherry'],bamboo:[128,'bamboo'],lotus:[128,'lotus'],flowers:[130,'poppy'],weeping:[136,'weeping']};
   for(const layer of ['biome','cover','terrain','relief',...Object.keys(shots)]){
     const expression=shots[layer]?'focusForest(...'+JSON.stringify(shots[layer])+')':
       layer==='relief'?"$('relief').click()":"$('layer').value='"+layer+"';$('layer').onchange()";
     await send('Runtime.evaluate',{expression});
     const shot=await send('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(root,'.local','atlas-'+(layer==='terrain'?'preview':layer)+'.png'),Buffer.from(shot.data,'base64'));
   }
 }
 console.log(JSON.stringify(res));if(res.exceptionDetails)process.exitCode=1;
 }finally{ws?.close();chrome.kill();host?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
