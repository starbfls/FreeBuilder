// Local editor only. No package installation or external network access.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const port=43127;
const origin='http://127.0.0.1:'+port;

function createServer(folder=path.join(__dirname,'saves'),url=origin){
  const world=path.join(folder,'world.json');
  fs.mkdirSync(folder,{recursive:true});
  const read=()=>fs.existsSync(world)?fs.readFileSync(world,'utf8'):'';
  const revision=data=>crypto.createHash('sha256').update(data).digest('hex');
  return http.createServer(async(req,res)=>{
    function send(code,body='',type='text/plain'){
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
      res.end(body);
    }
    function json(data){send(200,JSON.stringify(data),'application/json')}
    try{
      if('http://'+req.headers.host!==url)return send(403);
      const file=new URL(req.url,url).pathname;
      if(file==='/api/world'){
        if(req.method==='GET'){
          const data=read();
          return json({revision:revision(data),items:data?JSON.parse(data):null});
        }
        if(req.method!=='PUT'||req.headers.origin!==url||req.headers['content-type']!=='application/json')return send(403);
        const chunks=[];
        let size=0;
        for await(const part of req){
          size+=part.length;
          if(size>4*1024*1024)return send(413);
          chunks.push(part);
        }
        const payload=JSON.parse(Buffer.concat(chunks).toString());
        if(!Array.isArray(payload.items)||payload.items.length>3000||!payload.items.every(i=>
          i&&typeof i.type==='string'&&[i.q,i.r,i.rot].every(Number.isSafeInteger)&&[i.x,i.z].every(Number.isFinite)))return send(400);
        // Keep revision check and atomic replacement together, without awaiting.
        const old=read();
        if(payload.revision!==revision(old))return send(409);
        const data=JSON.stringify(payload.items);
        if(data!==old){
          if(old){
            if(!Array.isArray(JSON.parse(old)))return send(422);
            fs.copyFileSync(world,path.join(folder,'backup.json'));
          }
          fs.writeFileSync(world+'.tmp',data);
          fs.renameSync(world+'.tmp',world);
        }
        return json({revision:revision(data)});
      }
      if(req.method!=='GET')return send(405);
      const asset=file==='/'?'editor.html':file.slice(1);
      if(!/^(?:(?:editor|index)\.html|(?:editor|core|vendor|packs)\/(?:[\w-]+\/)*[\w.-]+\.(?:js|css|html|png))$/.test(asset))return send(404);
      const type={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png'}[asset.split('.').pop()];
      send(200,fs.readFileSync(path.join(__dirname,asset)),type);
    }catch(e){send(e.code==='ENOENT'?404:500)}
  });
}
module.exports=createServer;
if(require.main===module){
  const open=()=>spawn('rundll32.exe',['url.dll,FileProtocolHandler',origin+'/editor.html'],{windowsHide:true});
  const server=createServer();
  server.on('error',async e=>{
    if(e.code==='EADDRINUSE'&&process.argv.includes('--open')){
      try{
        const data=await (await fetch(origin+'/api/world')).json();
        if(data.revision){open();return}
      }catch{}
    }
    console.error(e.message);
    process.exitCode=1;
  });
  server.listen(port,'127.0.0.1',()=>{
    console.log('Landscape editor  '+origin+'/editor.html  (Ctrl+C to stop)');
    if(process.argv.includes('--open'))open();
  });
}
