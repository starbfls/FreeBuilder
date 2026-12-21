const fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=process.cwd(),dir=fs.mkdtempSync(path.join(root,'.local','world-test-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:'ignore'});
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
 await send('Page.navigate',{url:String(url)});
 await wait(3000);
 const stress=process.argv.includes('--large');
 const res=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:remote?fs.readFileSync('tests/http-save.js','utf8'):stress?fs.readFileSync('tests/large-world.js','utf8'):`(async()=>{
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
 console.log(JSON.stringify(res));if(res.exceptionDetails)process.exitCode=1;
 }finally{ws?.close();chrome.kill();host?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
