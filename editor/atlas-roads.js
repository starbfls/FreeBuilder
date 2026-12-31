// Odd-row cell centres match the atlas terrain. Each side owns half of an
// edge. A connection is valid only when both sockets accept one another.
const atlasSurfaces={
  dirt:['泥土路',.123,0xb38a5b],stone:['石板路',.131,0xb3a896],cobble:['鹅卵石路',.172,0x897e70],
  asphalt:['城市马路',.213,0x535962],board:['木栈道',.127,0x95633b],ledge:['悬崖栈道',.091,0x83573b],
  snow:['雪地小径',.133,0xd3dad7],rail:['铁路',.17,0x65594e],tram:['有轨街道',.219,0x797574],
  suPath:['青苔石径',.114,0x7b866d],siStone:['城下石畳',.15,0x898783],siSteps:['山间石阶',.128,0xa3967d],siInari:['千本鸟居',.134,0x967558]
};
const atlasForms={auto:['自动连接'],straight:['直线',0,3],bend:['缓弯',0,2],tight:['急弯',0,1],fork:['三岔',0,2,4],tee:['T 形',0,2,3],cross:['交叉',0,1,3,4],circle:['环岛',0,1,2,3,4,5],end:['尽头',0]};
const atlasStyles={auto:'随路面架桥',wood:'木桥',stone:'石桥',steel:'钢桁架桥'};
const atlasPaths=new Map();
for(const [surface,[name,b,color]] of Object.entries(atlasSurfaces)){
  for(const form of Object.keys(atlasForms))for(const style of Object.keys(atlasStyles)){
    const kind=['path',surface.toLowerCase(),form,style].join('-');
    const rail=surface==='rail'||surface==='tram';
    atlasPaths.set(kind,{kind,name,b,color,surface,form,style,rail,icon:'route-'+surface,
      bridge:style!=='auto'?style:rail?'steel':['suPath','stone','cobble','asphalt'].includes(surface)?'stone':'wood'});
  }
}
function atlasRoads(world,hydro){
  const {w,h,c}=world,nodes=new Map(),dirs=[[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]];
  const wrap=x=>c.wrap?x-w*Math.floor(x/w):x;
  const key=(x,y,rail)=>((Math.floor(y)*(w*2)+Math.round(wrap(x)*2))*2+Number(rail));
  const get=(x,y,rail)=>y>=0&&y<h&&(c.wrap||x>=0&&x<w)?nodes.get(key(x,y,rail)):undefined;
  const opposite=d=>(d+3)%6;
  const sockets=new Map(),stations=new Map(),cache=new WeakMap();
  function align(p,info){
    const [dx,dy]=dirs[p.turn],stretch=Math.hypot(dx,dy);
    const y=Math.floor(p.y-info.cx*dy)+.5,off=(Math.floor(y)&1)*.5;
    const x=Math.floor(p.x-off-info.cx*dx)+off+.5;
    const ends=[];
    for(const side of [-1,1]){
      const d=side<0?p.turn:opposite(p.turn);
      const n=info.cx+side*(info.span+1)/2;
      const closed=side>0&&['summitterminus','vestation'].includes(p.kind);
      ends.push({x:x+n*dx,y:y+n*dy,d,rail:!info.landmarkBridge,closed});
    }
    if(p.kind==='summitterminus'){
      const d=(p.turn+1)%6;
      ends.push({x:x+dirs[d][0],y:y+dirs[d][1],d:opposite(d),rail:false});
    }
    return {x:x+info.cx*dx,y:y+info.cx*dy,stretch,angle:Math.atan2(dy,dx),span:info.span,ends};
  }
  const socketKey=(x,y,d)=>key(x,y,false)*6+d;
  function socket(p,d){return sockets.get(socketKey(p.x,p.y,d))}
  function compatible(p,q){
    if(q.road)[p,q]=[q,p];
    if(!p.road||!q.ends)return false;
    return q.ends.some(end=>!end.closed&&end.rail===p.road.rail&&key(end.x,end.y,false)===key(p.x,p.y,false)&&
      Math.abs(p.z-q.z)<.16&&(!p.fixed||p.fixed.includes(end.d)));
  }
  // Survey terrain, not placed pieces, so a saved alignment is independent
  // of construction order. Bound work even inside continental ranges.
  function mountain(p,i){
    if(p.fixed&&(p.fixed.length!==2||opposite(p.fixed[0])!==p.fixed[1])){
      p.error='穿山铁路须保持直线，请在山外转弯或分岔';return;
    }
    const link=axes.find(d=>{
      const n=neighbour(p,d,p);
      return n&&(!n.fixed||n.fixed.includes(opposite(d)));
    });
    const axis=(p.fixed?.[0]??link??p.turn)%3;
    p.fixed=[axis,axis+3];
    const banks=p.fixed.map(d=>{
      const [dx,dy]=dirs[d];
      for(let n=1;n<=24;n++){
        const x=wrap(p.x+n*dx),y=p.y+n*dy;
        if(x<0||x>=w||y<0||y>=h)break;
        const j=Math.floor(y)*w+wrap(Math.floor(x-.5*(Math.floor(y)&1)));
        if(world.landform.form[j]===3)continue;
        const t=hydro.query(x,y);
        if(t?.type==='land')return {n,z:t.z};
        break;
      }
    });
    const [a,b]=banks;
    const floor=a&&b?(a.z*b.n+b.z*a.n)/(a.n+b.n):a?.z??b?.z??p.z;
    p.tunnel=p.z-floor>.21||(world.landform.blend?.[i]??0)>=190?'bore':'cut';
    p.ice=world.ecology?.snow?.[i]>40;
    p.ground=p.z;
    p.z=Math.min(p.z,floor);
  }
  function site(item){
    const road=atlasPaths.get(item.kind);
    const y=Math.floor(item.y)+.5,off=(Math.floor(y)&1)*.5;
    const x=Math.floor(item.x-off)+off+.5;
    const q=hydro.query(x,y),z=q?.z||0;
    const p={...item,x,y,z,road,a:.49,b:.49,height:.12,u:1,v:0,depth:0,
      corners:dirs.map(([dx,dy],i)=>[x+(dx+dirs[(i+1)%6][0])/3,y+(dy+dirs[(i+1)%6][1])/3])};
    const fixed=atlasForms[road.form].slice(1).map(d=>(d+p.turn)%6);
    if(fixed.length)p.fixed=fixed;
    if(!q||q.type==='lake'||q.type==='falls'||q.type==='sea'&&road.surface!=='rail'){
      p.error='请避开湖海、瀑布和地图边界';return p;
    }
    const col=wrap(Math.floor(x-off)),i=Math.floor(y)*w+col;
    if(q.type==='land'&&world.landform.form[i]===3&&!['rail','ledge','siSteps'].includes(road.surface))p.error='请在山脚或河谷铺路';
    if(q.type==='land'&&world.landform.form[i]===3&&road.surface==='rail')mountain(p,i);
    if(road.surface==='ledge'){
      if(fixed.length>2)p.error='悬崖栈道只支持连续的两端通路';
      if(q.type==='land')p.z+=.065;
    }
    if(q.type==='river'||q.type==='sea'){
      if(fixed.length&&(fixed.length!==2||fixed[1]!==opposite(fixed[0])))p.error='桥面只允许直线贯通';
      let axis=p.turn%3;
      if(q.type==='river'){
        const options=(fixed.length?[axis]:[axis,(axis+1)%3,(axis+2)%3]).map(d=>{
          const [dx,dy]=dirs[d],angle=Math.atan2(dy,dx);
          const bridge=hydro.bridge(x,y,{angle,width:road.b*2,maxSpan:4,grid:true});
          const links=[-1,1].filter(s=>get(x+dx*s,y+dy*s,road.rail)).length;
          return {d,bridge,score:links*2+Math.abs(Math.sin(angle-q.axis.angle))};
        }).filter(o=>o.bridge).sort((a,b)=>b.score-a.score);
        if(!options.length)p.error='此处无法横跨河道，请检查桥头、河宽或方向';
        else{
          const {d,bridge}=options[0];axis=d;
          p.z=Math.max(...bridge.banks.map(b=>b.z),z)+.055;
        }
      }else p.z+=.08;
      p.fixed=[axis,axis+3];p.deck=true;
    }
    return p;
  }
  function change(before,after){
    const old=before&&stations.get(before.id);
    if(old){
      for(const end of old.ends)sockets.delete(socketKey(end.x,end.y,end.d));
      stations.delete(old.id);
    }
    if(after?.ends){
      stations.set(after.id,after);
      for(const end of after.ends)sockets.set(socketKey(end.x,end.y,end.d),{...end,z:after.z});
    }
    for(const t of [old||before,after])if(t){
      for(const p of t.ends||[t])for(const rail of [false,true]){
        const center=get(p.x,p.y,rail);
        if(center)cache.delete(center);
        for(const [dx,dy] of dirs){
          const n=get(p.x+dx,p.y+dy,rail);
          if(n)cache.delete(n);
        }
      }
    }
    const removed=before&&atlasPaths.has(before.kind)&&get(before.x,before.y,atlasPaths.get(before.kind).rail);
    if(removed)nodes.delete(key(removed.x,removed.y,removed.road.rail));
    if(after?.road)nodes.set(key(after.x,after.y,after.road.rail),after);
    const changed=new Set();
    for(const t of [removed,after])if(t?.road){
      for(const rail of [true,false]){
        const center=get(t.x,t.y,rail);
        if(center)changed.add(center);
        for(const [dx,dy] of dirs)for(let i=1;i<=16;i++){
          const q=get(t.x+i*dx,t.y+i*dy,rail);
          if(!q)break;
          changed.add(q);
        }
      }
    }
    for(const q of changed){
      cache.delete(q);
      q.viaduct=valley(q);
      if(q.road.surface==='ledge')for(const d of axes){
        const n=neighbour(q,d);
        if(n)cache.delete(n);
      }
    }
  }
  // A continuous straight run between matching high banks can carry
  // a viaduct. Never flatten the land or alter saved elevations.
  function valley(p){
    if(!p||p.deck||p.tunnel||p.road.surface==='ledge'||get(p.x,p.y,!p.road.rail))return;
    for(let d=0;d<3;d++){
      if(p.fixed&&(p.fixed.length!==2||!p.fixed.includes(d)||!p.fixed.includes(d+3)))continue;
      const ends=[];
      for(const dir of [d,d+3]){
        let t=p;
        for(let i=0;i<16;i++){
          t=neighbour(t,dir);
          if(!t||t.deck||t.tunnel||t.road.surface==='ledge'||get(t.x,t.y,!t.road.rail)||
            t.fixed&&!t.fixed.includes(opposite(dir)))break;
          if(t.z>=p.z+.28){ends.push(t);break}
          if(t.fixed&&(t.fixed.length!==2||!t.fixed.includes(dir)))break;
        }
      }
      if(ends.length===2&&Math.abs(ends[0].z-ends[1].z)<.055){
        return {axis:d,z:Math.max(ends[0].z,ends[1].z)};
      }
    }
  }
  const axes=[0,1,2,3,4,5];
  function neighbour(p,d,other){
    const [dx,dy]=dirs[d],x=p.x+dx,y=p.y+dy;
    if(other&&other.road.rail===p.road.rail&&key(x,y,p.road.rail)===key(other.x,other.y,p.road.rail))return other;
    const q=get(x,y,p.road.rail);
    return q&&q.id!==other?.id?q:null;
  }
  const level=p=>p.viaduct?.z??p.z;
  function ports(p,other){
    if(p.viaduct)return [p.viaduct.axis,p.viaduct.axis+3];
    if(p.fixed)return p.fixed;
    const links=axes.filter(d=>{
      const end=socket(p,d);
      if(end)return !end.closed&&end.rail===p.road.rail&&Math.abs(end.z-p.z)<.16;
      const q=neighbour(p,d,other);
      if(!q||q.fixed&&!q.fixed.includes(opposite(d))||q.viaduct&&q.viaduct.axis!==d%3||Math.abs(level(q)-level(p))>.32)return false;
      return true;
    });
    if(links.length>=2)return links;
    const closed=d=>{const t=socket(p,d);return t&&(t.closed||t.rail!==p.road.rail||Math.abs(t.z-p.z)>=.16)};
    const d=links[0]??axes.map(i=>(i+p.turn)%6).find(i=>!closed(i)&&!closed(opposite(i)));
    return d===undefined?[]:closed(opposite(d))?[d]:[d,opposite(d)];
  }
  function crossing(p,q,extra){
    if(!q||p.id===q.id)return '';
    if(p.tunnel||q.tunnel||[p,q].some(t=>t.road.surface==='ledge'))return '隧道与栈道不能设置平交道口';
    if(p.deck||q.deck||p.viaduct||q.viaduct)return '桥面不能设置平交道口';
    let a=ports(p,extra),b=ports(q,extra);
    const isolated=t=>!t.fixed&&!axes.some(d=>neighbour(t,d,extra));
    if(p.road.rail&&isolated(p))a=free(b);
    else if(isolated(q))b=free(a);
    else if(isolated(p))a=free(b);
    const between=d=>(d-a[0]+6)%6<(a[1]-a[0]+6)%6;
    if(a.length!==2||b.length!==2||b.some(d=>a.includes(d))||between(b[0])===between(b[1]))return '平交道口需要两条相交的路线';
    for(const [t,list] of [[p,a],[q,b]])for(const d of list){
      const n=neighbour(t,d,extra);
      if(n&&Math.abs(n.z-t.z)>.065)return '平交道口需要平地';
    }
    return '';
  }
  function free(list){
    const d=[0,1,2].find(i=>!list.some(j=>j%3===i))??0;
    return [d,d+3];
  }
  function check(p){
    if(p.error)return p.error;
    const old=get(p.x,p.y,p.road.rail);
    if(old&&old.id!==p.id)return '同类道路不能重复铺设';
    for(const d of ports(p)){
      const end=socket(p,d);
      if(end&&(end.closed||end.rail!==p.road.rail||Math.abs(end.z-p.z)>=.16))return '请对准桥头或车站入口并检查高差';
    }
    if(p.road.surface==='ledge'&&ports(p).length>2)return '悬崖栈道不能分岔';
    const cross=crossing(p,get(p.x,p.y,!p.road.rail));
    if(cross)return cross;
    for(const d of axes){
      const q=neighbour(p,d,p);
      if(!q)continue;
      if(q.road.surface==='ledge'&&ports(q,p).length>2)return '相邻悬崖栈道不能分岔';
      if((q.tunnel||p.tunnel)&&ports(p).includes(d)&&ports(q,p).includes(opposite(d))&&Math.abs(q.z-p.z)>.32)return '洞口高差过大，请调整线路';
      const error=crossing(q,get(q.x,q.y,!q.road.rail),p);
      if(error)return error;
    }
    return '';
  }
  function offset(p){
    if(p.road.surface!=='ledge'||p.deck)return [0,0];
    const list=ports(p);
    if(list.length!==2)return [0,0];
    const a=dirs[list[0]],b=dirs[list[1]],nx=a[1]-b[1],ny=b[0]-a[0],len=Math.hypot(nx,ny);
    const sample=s=>{
      const x=wrap(p.x+s*.55*nx/len),y=p.y+s*.55*ny/len;
      return x<0||x>=w||y<0||y>=h?p.z:hydro.height(x,y);
    };
    const delta=sample(-1)-sample(1);
    const distance=Math.sign(delta)*Math.min(.24,Math.max(0,Math.abs(delta)-.04)*.55);
    return [distance*nx/len,distance*ny/len];
  }
  // Match both halves at the same cross-section, including the uphill rail.
  function clearance(x,y,r,z){
    for(const [dx,dy] of dirs){
      const u=wrap(x+r*dx),v=y+r*dy;
      if(u>=0&&u<w&&v>=0&&v<h)z=Math.max(z,hydro.height(u,v));
    }
    return z;
  }
  const exposed=p=>p.road.surface==='rail'&&!p.deck&&!p.viaduct;
  function segments(p){
    if(cache.has(p))return cache.get(p);
    const base=level(p);
    const bed=exposed(p)?clearance(p.x,p.y,.17,Math.max(p.ground??base,base)):base;
    let list=ports(p);
    const cross=get(p.x,p.y,!p.road.rail);
    if(cross&&!p.fixed&&!axes.some(d=>neighbour(p,d))&&(p.road.rail||cross.fixed||axes.some(d=>neighbour(cross,d))))list=free(ports(cross));
    const result=[],[ox,oy]=offset(p);
    for(const d of list){
      const [dx,dy]=dirs[d],q=neighbour(p,d);
      const landing=socket(p,d);
      const connected=q&&ports(q).includes(opposite(d))&&Math.abs(base-level(q))<=.32;
      const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
      let deck=p.deck||p.viaduct||connected&&(q.deck||q.viaduct),stop=connected||landing ? .5:.48;
      let end=landing?landing.z+.008:connected?(level(q)+base)/2:hydro.height(Math.max(0,Math.min(w-1e-6,wrap(p.x+dx*.48))),Math.min(h-.001,Math.max(0,p.y+dy*.48)));
      if(!deck&&!landing&&(exposed(p)||connected&&exposed(q))){
        const f=connected?.5:.48;
        end=clearance(p.x+dx*f,p.y+dy*f,.17,Math.max(end,hydro.height(wrap(p.x+dx*f),p.y+dy*f)));
      }
      for(let j=1;j<=12;j++){
        const f=j/24,x=p.x+dx*f,y=p.y+dy*f;
        const t=hydro.query(x,y);
        if(!t||t.type==='lake'||t.type==='falls'||t.type==='sea'&&p.road.surface!=='rail'||!deck&&!p.tunnel&&!q?.tunnel&&p.road.surface!=="ledge"&&Math.abs(t.z-p.z)>.19){
          stop=(j-1)/24;break;
        }
        if(t.type==='river'&&!deck){
          if(!connected||!hydro.bridge(x,y,{angle,width:p.road.b*2,grid:true})){stop=(j-1)/24;break}
          deck=true;
        }
      }
      if(stop<.02)continue;
      if(p.tunnel==='bore'){
        if(!connected||q.tunnel!=='bore'){
          const f=stop;
          const z=end;
          result.push({ox:dx*f,oy:dy*f,angle,length:1,z,rise:0,width:1,style:p.ice?'snowPortal':'portal'});
        }
        continue;
      }
      const [hx,hy]=connected?offset(q):[0,0];
      const ex=dx*stop+(connected?(hx-ox)*.5:-ox),ey=dy*stop+(connected?(hy-oy)*.5:-oy);
      const mid=connected?(p.road.b+q.road.b)/2:p.road.b;
      result.push({ox,oy,angle:Math.atan2(ey,ex),length:Math.hypot(ex,ey),z:bed+(p.road.rail&&cross ? .018:0),
        rise:(end-bed)*stop/(connected||landing?.5:.48),width:mid/p.road.b,style:deck?(p.viaduct||q?.viaduct?(p.road.surface==='board'?'wood':p.road.rail||p.road.surface==='asphalt'?'steel':'stone'):p.deck?p.road.bridge:q?.deck?q.road.bridge:p.road.bridge):p.tunnel?'cut':p.road.surface==='ledge'?'trestle':'land'});
    }
    if(p.tunnel==='bore'){
      const [dx,dy]=dirs[p.fixed[0]%3],variant=(Math.floor(p.x)*7+Math.floor(p.y)*11)%3;
      const z=Math.max(p.ground,...result.map(s=>s.z));
      result.push({angle:Math.atan2(dy,dx),length:Math.hypot(dx,dy),z,rise:0,width:1,
        style:(p.ice?'ridgeSnow':'ridgeRock')+variant});
    }
    if(!p.deck&&!p.viaduct&&!p.road.rail&&p.road.form==="circle"&&list.length===6)
      result.push({angle:0,length:1,z:base,rise:0,width:1,style:"island"});
    if(p.id&&get(p.x,p.y,p.road.rail)===p)cache.set(p,result);
    return result;
  }
  return {align,compatible,change,site,check,segments,ports};
}
if(typeof module!=='undefined')module.exports={atlasRoads,atlasPaths};
// A half edge uses normalized local X. The vertex shader fits its length,
// slope and tapered joint to the adjacent half edge.
function atlasRoadMesh(road,style){
  const vertices=[],ends=[],{b,surface,color,rail}=road,bridge=['wood','stone','steel'].includes(style);
  let level=0;
  function box(x,y,z,w,h,d,rgb,tilt=0){
    const c=Math.cos(tilt),s=Math.sin(tilt);
    const v=Array.from({length:8},(_,i)=>{
      const u=(i&1?.5:-.5)*w,t=(i&2?.5:-.5)*h;
      return [x+c*u-s*t,y+s*u+c*t,z+(i&4?.5:-.5)*d];
    });
    for(const [a,f,g,k,n] of [[0,1,3,2,[0,0,-1]],[4,5,7,6,[0,0,1]],[0,2,6,4,[-1,0,0]],[1,3,7,5,[1,0,0]],[0,1,5,4,[0,-1,0]],[2,3,7,6,[0,1,0]]]){
      for(const i of [a,f,g,a,g,k])vertices.push(...v[i],x,y,z,...n,(rgb>>16)/255,(rgb>>8&255)/255,(rgb&255)/255,level);
    }
  }
  const wood=0x875338,metal=0x344950,trim=0xd4c9a7;
  if(style.startsWith('ridge')){
    // Overlapping strata taper towards an off-centre summit. The skirt
    // extends below the sampled slope to hide gaps at the portal footings.
    const snow=style.includes('Snow'),variant=Number(style.slice(-1));
    let seed=217+variant*31;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function facet(a,b,c,tint){
      const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((n,i)=>n-a[i]);
      const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n)||1;
      const h=(a[1]+b[1]+c[1])/3;
      const color=snow&&h>.38+random()*.22?0xe4edf0:h<.1?(snow?0x969da0:0x89866a):tint;
      const k=.88+random()*.18;
      for(const pt of [a,b,c])vertices.push(...pt,...pt,...n.map(t=>t/len),
        (color>>16)*k/255,(color>>8&255)*k/255,(color&255)*k/255,0);
    }
    function crag(cx,cz,rx,rz,height,lean,count){
      let prev;
      const angles=Array.from({length:count},(_,i)=>(i+random()*.36)*Math.PI*2/count);
      for(const [h,r] of [[-.64,1.15],[.025,1.13],[.23,.86],[.58,.68],[.91,.25],[1,0]]){
        const ring=angles.map(a=>{
          const radius=r*(.86+.25*random());
          return [cx+lean*Math.max(0,h)+Math.cos(a)*rx*radius,
            h<0?h:height*(h+(r?random()*.15-.075:0)),cz+Math.sin(a)*rz*radius];
        });
        if(prev)for(let i=0;i<count;i++){
          const j=(i+1)%count;
          const tint=[0xa69b85,0x897f71,0xb6ab95,0x80796d,0x99917e][Math.floor(random()*5)];
          facet(prev[i],ring[i],prev[j],tint);
          if(r)facet(prev[j],ring[i],ring[j],tint);
        }
        prev=ring;
      }
    }
    crag(0,-.04,.47,.59,.87+variant*.065,(variant-1)*.09,11);
    for(const s of [-1,1]){
      crag(s*.24,-.16,.22,.33,.62+random()*.2,-s*.055,8);
      crag(s*.195,.21,.205,.28,.46+random()*.17,-s*.08,8);
    }
    crag(.015,.39,.2,.17,.34,-.065,7);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=.065+random()*.085;
      const x=.39*Math.cos(a),z=.53*Math.sin(a);
      if(Math.abs(z)<.27)continue;
      crag(x,z,r,r*.86,r*(1.15+random()),-x*.14,6);
    }
    return {vertices:new Float32Array(vertices),ends:Array(3).fill(vertices.length/13)};
  }
  if(style==='portal'||style==='snowPortal'){
    const cap=style==='snowPortal'?0xe0edf2:0xbba888;
    box(-.09,.115,0,.24,.30,.52,0x625e56);
    for(let i=0;i<5;i++){
      const radius=.24-i*.03;
      box(-.12,.272+i*.024,0,.26,.025,radius*2,i%2?0x827567:0x998e7c);
    }
    box(-.12,.4,0,.29,.035,.23,cap);
    box(.036,.104,0,.024,.23,.342,0x161c21);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)box(.046,.025+i*.051,s*.197,.112,.049,.067,i%2?trim:0x958975);
      box(.14,.02,s*.235,.27,.15,.062,0x827b6e,-.32);
      box(.205,.033,s*.085,.42,.025,.02,metal);
    }
    for(let i=-5;i<=5;i++){
      const a=i*Math.PI/11;
      box(.061,.16+.19*Math.cos(a),.19*Math.sin(a),.12,.065,.061,i?cap:trim);
      box(-.04,.201+.079*Math.cos(a),.19*Math.sin(a),.24,.088,.062,i%2?cap:0x9a8b76);
    }
    return {vertices:new Float32Array(vertices),ends:Array(3).fill(vertices.length/13)};
  }
  if(style==='island'){
    // Paved apron, pale curb and raised turf at the centre of six exits.
    for(const [radius,height,rgb] of [[.32,.033,color],[.154,.043,trim],[.126,.05,0x758647]]){
      for(let i=0;i<24;i++)for(const j of [null,i+1,i]){
        const a=j*Math.PI/12,r=j===null?0:radius;
        vertices.push(r*Math.cos(a),height,r*Math.sin(a),0,height,0,0,1,0,
          (rgb>>16)/255,(rgb>>8&255)/255,(rgb&255)/255,0);
      }
    }
    return {vertices:new Float32Array(vertices),ends:Array(3).fill(vertices.length/13)};
  }
  box(.46,-.023,0,1.08,.083,2*b,bridge&&style==='wood'?wood:color);
  if(rail)for(const sign of [-1,1])box(.5,.041,sign*b*.5,1,.024,.021,metal);
  if(bridge)for(const sign of [-1,1])box(.5,.088,sign*b,1,.025,.023,style==='wood'?wood:style==='steel'?metal:trim);
  ends.push(vertices.length/13);level++;
  const plank=['board','ledge','siSteps'].includes(surface)||style==='wood';
  if(plank||rail||surface==='stone'||surface==='cobble'||surface==='siStone'||surface==='suPath'){
    const n=plank?7:rail?5:4;
    for(let i=0;i<n;i++)box((i+.5)/n,.023,0,.92/n,.011,b*(rail?1.64:1.97),
      rail?wood:plank&&surface!=='siSteps'?(i%2?0xa57448:0xb8895b):i%2?color:0xbab49e);
  }
  if(surface==='asphalt'||surface==='tram'){
    for(const sign of [-1,1])box(.5,.025,sign*b*.94,1,.014,.026,trim);
    if(!rail)box(.56,.024,0,.4,.01,.012,0xf5df96);
  }
  if(style==='cut')for(const s of [-1,1]){
    box(.5,.057,s*(b+.026),1,.21,.057,0x837969);
    box(.5,.17,s*(b+.026),1,.026,.067,trim);
  }
  if(style==='trestle')for(const s of [-1,1]){
    box(.5,.13,s*b,1,.022,.021,wood);
    box(.55,-.26,s*b,.055,.52,.034,wood);
    box(.29,-.153,s*b,.72,.027,.026,wood,.78*s);
  }
  if(bridge||surface==='ledge'){
    const accent=style==='stone'?0x928670:style==='steel'?metal:wood;
    for(const s of [-1,1]){
      for(const x of [.1,.55,.98])box(x,.069,s*b,.035,.126,.024,accent);
      if(style==='steel'){
        box(.5,.192,s*b,1,.028,.027,metal);
        for(let j=0;j<4;j++)box(.125+.25*j,.115,s*b,.285,.019,.02,metal,j%2?-.51:.51);
      }
    }
    box(.85,-.173,0,style==='stone'?.24:.09,.32,b*1.65,accent);
  }
  if(surface==='siInari'){
    for(const s of [-1,1])box(.65,.188,s*b,.055,.37,.031,0xbd4024);
    box(.65,.347,0,.065,.044,b*2.85,0xbd4024);box(.65,.382,0,.081,.028,b*3.1,metal);
  }
  ends.push(vertices.length/13);level++;
  if(rail)for(const s of [-1,1])box(.5,.055,s*b*.5,1,.008,.014,0xcacacc);
  else if(surface!=='asphalt')for(let i=0;i<6;i++)box((i+.35)/6,.03,Math.sin(i*8)*b*.55,.054,.003,.012,0x948169);
  ends.push(vertices.length/13);
  return {vertices:new Float32Array(vertices),ends};
}