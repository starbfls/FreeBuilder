// Local editor only. No package installation or external network access.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const {spawn}=require('node:child_process');
const port=43127;
const origin='http://127.0.0.1:'+port;

function createServer(folder=path.join(__dirname,'saves'),url=origin){
  const command=require('./editor/world-command.js');
  const root=path.join(folder,'worlds');
  fs.mkdirSync(root,{recursive:true});
  const filename=k=>path.join(root,k+'.json');
  const db={
    get(k){const f=filename(k);return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null},
    keys(prefix){return fs.readdirSync(root).filter(f=>f.startsWith(prefix)&&f.endsWith('.json')).map(f=>f.slice(0,-5))},
    put(k,row){
      const f=filename(k);
      fs.writeFileSync(f+'.tmp',JSON.stringify(row));
      fs.renameSync(f+'.tmp',f);
    },
    remove(k){fs.unlinkSync(filename(k))}
  };
  // No asynchronous filesystem calls between the revision check and rename.
  return http.createServer(async(req,res)=>{
    function send(code,body='',type='text/plain',frame='DENY'){
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','X-Frame-Options':frame});
      res.end(body);
    }
    function json(data){send(200,JSON.stringify(data),'application/json')}
    try{
      if('http://'+req.headers.host!==url)return send(403);
      const file=new URL(req.url,url).pathname;
      if(file==='/api/world')return send(410);
      if(file==='/api/worlds'){
        if(req.method==='GET')return json({version:2});
        if(req.method!=='POST'||req.headers.origin!==url||req.headers['content-type']!=='application/json')return send(403);
        const chunks=[];
        let size=0;
        for await(const part of req){
          size+=part.length;
          if(size>12*1024*1024)return send(413);
          chunks.push(part);
        }
        const payload=JSON.parse(Buffer.concat(chunks).toString());
        if(payload.op==='legacy'){
          const f=path.join(folder,'world.json');
          return json(fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null);
        }
        return json(await command(db,payload));
      }
      if(req.method!=='GET')return send(405);
      if(file==='/'){res.writeHead(302,{Location:'/editor/atlas.html'});res.end();return}
      const asset=file.slice(1);
      if(!/^(?:(?:editor|index)\.html|(?:editor|core|vendor|packs)\/(?:[\w-]+\/)*[\w.-]+\.(?:js|css|html|png|webp))$/.test(asset))return send(404);
      const type={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webp:'image/webp'}[asset.split('.').pop()];
      send(200,fs.readFileSync(path.join(__dirname,asset)),type,asset==='editor/atlas-world.html'?'SAMEORIGIN':'DENY');
    }catch(e){send(e.status||(e.code==='ENOENT'?404:500))}
  });
}
module.exports=createServer;
if(require.main===module){
  const open=()=>spawn('rundll32.exe',['url.dll,FileProtocolHandler',origin+'/editor/atlas.html'],{windowsHide:true});
  const server=createServer();
  server.on('error',async e=>{
    if(e.code==='EADDRINUSE'&&process.argv.includes('--open')){
      try{
        const data=await (await fetch(origin+'/api/worlds')).json();
        if(data.version===2){open();return}
      }catch{}
    }
    console.error(e.message);
    process.exitCode=1;
  });
  server.listen(port,'127.0.0.1',()=>{
    console.log('Landscape editor  '+origin+'/editor/atlas.html  (Ctrl+C to stop)');
    if(process.argv.includes('--open'))open();
  });
}
