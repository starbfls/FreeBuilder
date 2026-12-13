// Infrastructure is stored separately from terrain. Bridge geometry is derived.
const surfaces={suPath:'青苔石径',dirt:'泥土路',stone:'石板路',cobble:'鹅卵石路',asphalt:'城市马路',board:'木栈道',snow:'雪地小径',rail:'铁路',tram:'有轨街道'};
const forms={auto:null,straight:[0,3],bend:[0,2],tight:[0,1],fork:[0,2,4],tee:[0,2,3],cross:[0,1,3,4],circle:[0,1,2,3,4,5],end:[0]};
const styles={auto:'随路面',wood:'木桥',stone:'石桥',steel:'钢桁架桥'};
const oldRoutes={road:'stone',turn:'stone',avenue:'asphalt',avenueTurn:'asphalt',tracks:'rail',trackTurn:'rail',tram:'tram',bridge:'stone'};
const routeItem=i=>i?.type==='path';
const rails=s=>s==='rail'||s==='tram';
const pavement={suPath:.79,dirt:.85,stone:.91,cobble:1.19,asphalt:londonBridge.avenueHalf,board:.88,snow:.92,rail:1.18,tram:1.52};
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
  const bases=new Map(), routes=new Map(), sockets=new Map(), blocked=new Set();
  const fail=error=>({error,bases,routes});
  for(const i of data){
    const key=hexKey(i);
    if(isTile(i))bases.set(key,i);
    if(routeItem(i)){
      if(!Object.hasOwn(surfaces,i.surface)||!Object.hasOwn(forms,i.shape)||!Object.hasOwn(styles,i.style)||
        i.x!==0||i.z!==0||routes.has(key))return fail('道路配置无效或同格重复');
      routes.set(key,{i,ports:forms[i.shape]?.map(d=>mod6(i.rot+d)),widths:{}});
    }
    if(footprints[i.type]&&!railVehicles.has(i.type)&&!roadVehicles.has(i.type)){
      for(const c of occupied(i))blocked.add(hexKey(c));
      if(['jiangnanStation','northStation','highlandStation','moonBridge','towerBridge'].includes(i.type)){
        for(const d of [mod6(i.rot),mod6(i.rot+3)]){
          const [q,r]=directions[d];
          const reach=i.type==='highlandStation'||(i.type==='jiangnanStation'&&d!==mod6(i.rot))?1:2;
          sockets.set((i.q+reach*q)+','+(i.r+reach*r)+':'+mod6(d+3),i.type==='towerBridge'?'asphalt':i.type==='moonBridge'?'stone':'rail');
        }
      }
    }
  }
  const hydro=waterGraph(bases,routes);
  for(const [key,plan] of routes){
    const {i}=plan,base=bases.get(key);
    if(!base)return fail('请先铺设地形');
    if(blocked.has(key))return fail('建筑占用了这一格，请从建筑外侧接路');
    if(landmarkWater.includes(base.type))return fail('湖泊、海水和纯水面请使用独立地标桥');
    const river=hydro.get(key)?.ports||[];
    if(river.length>2)return fail('汇流处请留给水系，桥梁可放在相邻河段');
    if(!plan.ports){
      const links=[];
      for(let d=0;d<6;d++){
        if(river.includes(d))continue;
        const next=routes.get(neighbour(i,d));
        const surface=next?.i.surface||sockets.get(key+':'+d);
        if(!surface||rails(surface)!==rails(i.surface))continue;
        if(next&&next.i.shape!=='auto'&&!next.ports.includes(mod6(d+3)))continue;
        if(next&&hydro.get(neighbour(i,d))?.ports.includes(mod6(d+3)))continue;
        links.push(d);
      }
      const d=links[0]??[0,1,2,3,4,5].map(n=>mod6(i.rot+n)).find(n=>!river.includes(n)&&!river.includes(mod6(n+3)));
      const opposite=mod6(d+3);
      plan.ports=links.length>=2?links:[d,river.includes(opposite)?mod6(opposite+1):opposite];
    }
    if(river.length){
      if(plan.ports.some(d=>river.includes(d)))return fail('道路与水流重合，请从河道两侧横跨');
      if(plan.ports.length!==2)return fail('河道上仅支持两端贯通的道路，请将路口移到岸上');
      // Chords intersect precisely when their endpoints alternate around the hex.
      const side=d=>mod6(d-river[0])<mod6(river[1]-river[0]);
      plan.bridge=side(plan.ports[0])!==side(plan.ports[1]);
      plan.channel=base.type;
    }
  }
  for(const [key,p] of routes){
    for(const d of p.ports){
      const next=routes.get(neighbour(p.i,d));
      const socket=sockets.get(key+':'+d);
      const s=next?.ports.includes(mod6(d+3))?next.i.surface:socket;
      const w=pavement[p.i.surface];
      p.widths[d]=s&&rails(s)===rails(p.i.surface)?(socket?pavement[s]:(w+pavement[s])/2):w;
      if(s&&next&&s!==p.i.surface&&!rails(s)&&!rails(p.i.surface)){
        (p.transitions??={})[d]=s;
      }
    }
  }
  const oaks=new Set(data.filter(i=>i.type==='elderOak').map(hexKey));
  const stationAxes=new Map(data.filter(i=>['highlandStation','jiangnanStation'].includes(i.type))
    .flatMap(i=>occupied(i).map(c=>[hexKey(c),i.rot])));
  return {bases,routes,hydro,oaks,stationAxes,error:''};
}
