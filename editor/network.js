// Infrastructure is stored separately from terrain. Bridge geometry is derived.
const surfaces={siStone:'城下石畳',siSteps:'山间石阶',siInari:'千本鸟居',suPath:'青苔石径',dirt:'泥土路',stone:'石板路',cobble:'鹅卵石路',asphalt:'城市马路',board:'木栈道',ledge:'悬崖栈道',snow:'雪地小径',rail:'铁路',tram:'有轨街道'};
const forms={auto:null,straight:[0,3],bend:[0,2],tight:[0,1],fork:[0,2,4],tee:[0,2,3],cross:[0,1,3,4],circle:[0,1,2,3,4,5],end:[0]};
const styles={auto:'随路面',wood:'木桥',stone:'石桥',steel:'钢桁架桥'};
const oldRoutes={road:'stone',turn:'stone',avenue:'asphalt',avenueTurn:'asphalt',tracks:'rail',trackTurn:'rail',tram:'tram',bridge:'stone'};
const routeItem=i=>i?.type==='path';
const rails=s=>s==='rail'||s==='tram';
const pavement={siStone:1.04,siSteps:.89,siInari:.93,suPath:.79,dirt:.85,stone:.91,cobble:1.19,asphalt:londonBridge.avenueHalf,board:.88,ledge:.63,snow:.92,rail:1.18,tram:1.52};
const pathsAtWater=['river','bend','wide','canal'];
const landmarkWater=['lake','openWater','sea'];
const pathNames={auto:'自动连接',straight:'直线',bend:'缓弯',tight:'急弯',fork:'三岔',tee:'T 形',cross:'交叉',circle:'环岛',end:'尽头'};
function makePath(q,r,surface,shape='auto',rot=0,style='auto'){
  return {q,r,type:'path',x:0,z:0,surface,shape,rot,style};
}
function separateRoutes(data){
  return data.flatMap(i=>{
    if(!i||!Object.hasOwn(oldRoutes,i.type))return [i];
    const isBridge=i.type==='bridge';
    const base=isBridge?'river':['avenue','avenueTurn','tram'].includes(i.type)?'square':'grass';
    const form=['turn','avenueTurn','trackTurn'].includes(i.type)?'bend':'straight';
    return [{...i,type:base},makePath(i.q,i.r,oldRoutes[i.type],form,
      mod6(i.rot+(isBridge?2:0)),isBridge?'wood':'auto')];
  });
}
function neighbour(i,d){
  const [q,r]=directions[mod6(d)];
  return (i.q+q)+','+(i.r+r);
}
function waterways(base){
  return [base.rot,base.rot+(base.type==='bend'?2:3)].map(mod6);
}
function bridgeKind(i){
  if(i.style!=='auto')return i.style;
  if(rails(i.surface))return 'steel';
  return ['suPath','stone','asphalt','cobble'].includes(i.surface)?'stone':'wood';
}
function planRoads(data){
  const bases=new Map(data.filter(isTile).map(i=>[hexKey(i),i])), routes=new Map(), sockets=new Map(), blocked=new Set();
  const paths=[],pads=new Map(),owners=new Map();
  function layer(key,surface){
    const main=routes.get(key);
    return main?.crossing&&!rails(surface)?main.crossing:main;
  }
  const fail=error=>({error,bases,routes});
  for(const i of data){
    const key=hexKey(i);
    if(routeItem(i)){
      if(!Object.hasOwn(surfaces,i.surface)||!Object.hasOwn(forms,i.shape)||!Object.hasOwn(styles,i.style)||
        i.x!==0||i.z!==0)return fail('道路配置无效或同格重复');
      const path={i,ports:forms[i.shape]?.map(d=>mod6(i.rot+d)),widths:{}};
      paths.push([key,path]);
      const old=routes.get(key);
      if(!old)routes.set(key,path);
      else{
        if(old.crossing||rails(i.surface)===rails(old.i.surface))return fail('同类道路不能重复铺设');
        const track=rails(i.surface)?path:old;
        track.crossing=track===path?old:path;
        track.crossing.isCrossing=true;
        routes.set(key,track);
      }
    }
    if(footprints[i.type])for(const c of occupied(i))owners.set(hexKey(c),i);
    if(footprints[i.type]&&!railVehicles.has(i.type)&&!roadVehicles.has(i.type)){
      occupied(i).forEach((c,j)=>{
        const id=hexKey(c),base=bases.get(id);
        blocked.add(id);
        if(shioTown.profiles[i.type]&&alpineTerrain.levels[base?.type])
          pads.set(id,shioTown.pad(base,i.type,j));
      });
      if(i.type==='veStation'){
        for(const d of [i.rot,mod6(i.rot+3)]){
          const [q,r]=directions[d];
          sockets.set((i.q+2*q)+','+(i.r+2*r)+':'+mod6(d+3),d===i.rot?'closed':'rail');
        }
      }
      if(i.type==='summitTerminus'){
        const entry=mod6(i.rot+3);
        for(let d=0;d<6;d++)sockets.set(neighbour(i,d)+':'+mod6(d+3),d===entry?'rail':
          d===mod6(i.rot+1)&&relief.level(bases.get(neighbour(i,d)))===relief.level(bases.get(hexKey(i)))?'dirt':'closed');
      }
      if(['christmasStation','winterStation','jiangnanStation','northStation','highlandStation','moonBridge','towerBridge'].includes(i.type)){
        for(const d of [mod6(i.rot),mod6(i.rot+3)]){
          const [q,r]=directions[d];
          const reach=i.type==='highlandStation'||(['christmasStation','jiangnanStation'].includes(i.type)&&d!==mod6(i.rot))?1:2;
          sockets.set((i.q+reach*q)+','+(i.r+reach*r)+':'+mod6(d+3),i.type==='towerBridge'?'asphalt':i.type==='moonBridge'?'stone':'rail');
        }
      }
    }
  }
  // Reserve only straight spans with two matching abutments before joining roads.
  const decks=new Map();
  for(const [key,p] of routes){
    const high=relief.level(bases.get(key));
    if(!high||p.i.surface==='ledge'||p.crossing)continue;
    for(const d of [0,1,2]){
      // Fixed routes must face the span. Auto ports are resolved after deck heights.
      if(p.ports&&!p.ports.includes(d))continue;
      const low=[];
      let t=routes.get(neighbour(p.i,d));
      while(t&&rails(t.i.surface)===rails(p.i.surface)&&!t.crossing&&t.i.surface!=='ledge'){
        if(t.ports&&!t.ports.includes(d+3))break;
        const id=hexKey(t.i),base=bases.get(id);
        if(!base||alpineTerrain.levels[base.type]&&relief.level(base)<high)break;
        if(relief.level(base)>=high){
          if(relief.level(base)===high&&low.some(k=>high-relief.level(bases.get(k))>=2||landforms.canyon(bases.get(k))))
            for(const k of low)decks.set(k,high);
          break;
        }
        if(t.ports&&(t.ports.length!==2||!t.ports.includes(d)))break;
        low.push(id);t=routes.get(neighbour(t.i,d));
      }
    }
  }
  const levelAt=k=>decks.get(k)??relief.level(bases.get(k));
  const mountains=alpineTerrain.terrainPlan(data,bases);
  const hydro=waterGraph(bases,routes,mountains.outlets);
  // A transverse bridge meets a hex corner. Either adjacent bank edge
  // can receive a road. Record only actual connections for the landing mesh.
  const approaches=new Map();
  for(const [key,i] of owners){
    if(!siamPack.bridges.has(i.type)&&!venicePack.bridges[i.type])continue;
    const link=hydro.get(key);
    if(link?.ports.length!==2||mod6(link.ports[0]-link.ports[1])!==3)continue;
    for(let d=0;d<6;d++){
      if(link.ports.includes(d))continue;
      const bank=neighbour(i,d),base=bases.get(bank),back=mod6(d+3);
      const path=routes.get(bank);
      const road=path&&rails(path.i.surface)?path.crossing:path;
      if(!base||!road||isWater(base.type)||relief.level(base)!==relief.level(bases.get(key)))continue;
      if(road.ports&&!road.ports.includes(back))continue;
      sockets.set(bank+':'+back,road.i.surface);
      if(!approaches.has(key))approaches.set(key,[]);
      approaches.get(key).push({d,road,back});
    }
  }
  // A through route takes precedence over other streets near the same corner.
  for(const [key,links] of approaches){
    const through=links.find(a=>links.some(b=>mod6(a.d-b.d)===3));
    if(!through)continue;
    for(const a of links)if(a.d%3!==through.d%3)sockets.delete(hexKey(a.road.i)+':'+a.back);
    approaches.set(key,links.filter(a=>a.d%3===through.d%3));
  }
  for(const [key,plan] of paths){
    const {i}=plan,base=bases.get(key);
    if(!base)return fail('请先铺设地形');
    if(landforms.field(base))return fail('请沿梯田边缘铺路');
    if(alpineTerrain.levels[base.type]&&i.surface!=='rail')return fail('请在山脚或河谷铺路');
    if(blocked.has(key))return fail('建筑占用了这一格，请从建筑外侧接路');
    if(base.type==='sea'&&i.surface==='rail'){
      plan.lift=1.5;plan.style='masonry';
    }else if(landmarkWater.includes(base.type))return fail('湖泊、海水和纯水面请使用独立地标桥');
    const river=hydro.get(key)?.ports||[];
    if(river.length>2)return fail('汇流处请留给水系，桥梁可放在相邻河段');
    if(!plan.ports){
      const links=[];
      const steep=d=>Math.abs(levelAt(key)-levelAt(neighbour(i,d)))>=2&&bases.has(neighbour(i,d));
      for(let d=0;d<6;d++){
        if(river.includes(d)||steep(d))continue;
        const next=layer(neighbour(i,d),i.surface);
        const surface=next?.i.surface||sockets.get(key+':'+d);
        if(!surface||surface==='closed'||rails(surface)!==rails(i.surface))continue;
        if((surface==='ledge')!==(i.surface==='ledge')){
          const walk=i.surface==='ledge'?i:next?.i;
          const side=i.surface==='ledge'?d:mod6(d+3);
          if(!walk||directions.some((_,k)=>k%3!==side%3&&routes.get(neighbour(walk,k))?.i.surface==='ledge'))continue;
        }
        if(next&&next.i.shape!=='auto'&&!next.ports.includes(mod6(d+3)))continue;
        if(next&&hydro.get(neighbour(i,d))?.ports.includes(mod6(d+3)))continue;
        links.push(d);
      }
      plan.isolated=!links.length;
      const d=links[0]??[0,1,2,3,4,5].map(n=>mod6(i.rot+n)).find(n=>!river.includes(n)&&!river.includes(mod6(n+3)));
      const opposite=mod6(d+3);
      const closed=n=>['closed','dirt'].includes(sockets.get(key+':'+n));
      plan.ports=links.length>=2?links:[d,river.includes(opposite)?mod6(opposite+1):opposite];
      if(!river.length&&plan.ports.some(steep)){
        const axis=[0,1,2].find(n=>!steep(n)&&!steep(n+3));
        if(!links.length&&axis!==undefined)plan.ports=[axis,axis+3];
        else if(links.length===1&&!alpineTerrain.levels[base.type])plan.ports=[d];
      }
      if(rails(i.surface)&&plan.ports.some(closed)){
        const open=[0,1,2].find(k=>[k,k+3].every(n=>!closed(n)&&!river.includes(n)));
        if(!links.length&&open!==undefined)plan.ports=[open,open+3];
        else if(!closed(d)&&!river.length)plan.ports=[d];
        else return fail('终点站只从长轨一端接入');
      }
    }
    if(base.type==='sea'&&(plan.ports.length!==2||mod6(plan.ports[0]-plan.ports[1])!==3||plan.crossing))return fail('跨海铁路需直线连续铺设');
    if(river.length){
      if(plan.ports.some(d=>river.includes(d)))return fail('道路与水流重合，请从河道两侧横跨');
      if(plan.ports.length!==2)return fail('河道上仅支持两端贯通的道路，请将路口移到岸上');
      // Chords intersect precisely when their endpoints alternate around the hex.
      const side=d=>mod6(d-river[0])<mod6(river[1]-river[0]);
      plan.bridge=side(plan.ports[0])!==side(plan.ports[1]);
      plan.channel=base.type;
    }
  }
  for(const track of routes.values()){
    const road=track.crossing;
    if(!road)continue;
    if(track.channel)return fail('道口需要陆地，请避开河道桥面');
    if(road.isolated||track.isolated){
      const free=road.isolated?road:track,fixed=free===road?track:road;
      const d=[0,1,2].find(n=>!fixed.ports.some(p=>p%3===n));
      if(d!==undefined)free.ports=[d,d+3];
    }
    const [a,b]=track.ports;
    const side=d=>mod6(d-a)<mod6(b-a);
    if(track.ports.length!==2||road.ports.length!==2||road.ports.some(d=>track.ports.includes(d))||
       side(road.ports[0])===side(road.ports[1]))return fail('道口需要两条相交的路线，请避开岔道和重叠路段');
  }
  const worksError=mountainWorks(routes,bases);
  if(worksError)return fail(worksError);
  for(const [key,p] of paths){
    for(const d of p.ports){
      const next=layer(neighbour(p.i,d),p.i.surface);
      const socket=sockets.get(key+':'+d);
      const s=next?.ports.includes(mod6(d+3))?next.i.surface:socket==='closed'?null:socket;
      if(s&&rails(s)===rails(p.i.surface)){
        const rise=relief.height(bases.get(neighbour(p.i,d)))+(next?.lift||0)-relief.height(bases.get(key))-(p.lift||0);
        if(Math.abs(rise)>=3)continue;
        if(rise>0)(p.rises??={})[d]=rise;
        if(socket&&rise<0)return fail('请将站台或桥头与相邻道路调至相同高度');
      }
      const w=pavement[p.i.surface];
      p.widths[d]=s&&rails(s)===rails(p.i.surface)?(socket?pavement[s]:(w+pavement[s])/2):w;
      if(s&&next&&s!==p.i.surface&&!rails(s)&&!rails(p.i.surface)){
        (p.transitions??={})[d]=s;
      }
    }
  }
  for(const track of routes.values()){
    if(track.crossing&&(track.rises||track.crossing.rises))return fail('道口需要平地，请将上坡移到相邻路段');
  }
  const oaks=new Set(data.filter(i=>i.type==='elderOak').map(hexKey));
  const stationAxes=new Map(data.filter(i=>['summitTerminus','northStation','christmasStation','highlandStation','jiangnanStation'].includes(i.type))
    .flatMap(i=>occupied(i).map(c=>[hexKey(c),i.rot])));
  return {bases,routes,hydro,approaches,oaks,pads,blocked,owners,rows:buildingRows.index(data),...mountains,stationAxes,error:''};
}
