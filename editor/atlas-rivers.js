// A shared river axis keeps the canyon floor beneath the drawn channel.
function atlasRiverAxis(world,seed){
  const {w,h,c,water:{kind}}=world;
  function jitter(i){
    let value=Math.imul(i^seed,0x45d9f3b);
    value=Math.imul(value^(value>>>16),0x45d9f3b);
    return value/2147483648;
  }
  const X=i=>i%w+.5+(((i/w)|0)&1)*.5;
  const Y=i=>((i/w)|0)+.5;
  const phase=Math.PI*2*Math.round(w/8)/w;
  const drift=i=>kind[i]===1 ? .26:kind[i]===2 ? .04:.1;
  const x=i=>X(i)+Math.sin(.73*Y(i)+Math.cos(X(i)*phase))*drift(i)+jitter(i)*.07;
  const y=i=>Y(i)+Math.cos(phase*X(i)-Math.sin(.61*Y(i)))*drift(i)+jitter(~i)*.07;
  const diff=d=>c.wrap?d-w*Math.round(d/w):d;
  return {x,y,diff};
}
if(typeof module!=='undefined')module.exports=atlasRiverAxis;
// Build the centre lines once. Panning only draws the visible groups.
function atlasChannelNetwork(world,draw){
  const hash=typeof core==='undefined'?require('./atlas-core.js').hash:core.hash;
  const {w,h,c,water}=world;
  const {to,kind,flow,threshold,channels,fans}=water;
  const upstream=new Int32Array(w*h).fill(-1);
  for(let i=0;i<to.length;i++){
    const j=to[i];
    if(j>=0&&(upstream[j]<0||flow[i]>flow[upstream[j]]))upstream[j]=i;
  }
  const {x,y,diff}=atlasRiverAxis(world,hash(c.seed+'|meander'));
  // Width is in map cells. Smooth the discharge along the main stem so
  // a confluence widens over several reaches rather than at one endpoint.
  const radius=new Float32Array(w*h);
  for(const i of channels){
    const q=flow[i]/threshold;
    const cap=world.features.kind[i]===4?.22:kind[i]===4?.36:1.35;
    radius[i]=Math.min(cap,.048*Math.pow(q,.576));
  }
  for(let pass=0;pass<2;pass++)for(const i of channels){
    const j=to[i],a=upstream[i];
    if(upstream[j]===i&&radius[j]&&kind[i]!==4&&world.features.kind[i]!==4)
      radius[i]+=.31*(radius[j]-radius[i]);
    if(radius[a]&&kind[i]!==4)radius[i]+=.13*(radius[a]-radius[i]);
  }
  const curves=[];
  function line(i,j,branch=false){
    const a=upstream[i],b=to[j];
    const X=x(i),Y=y(i),dx=diff(x(j)-X),dy=y(j)-Y;
    // The strongest tributary and the trunk share a tangent. All branches
    // terminate at exactly the same point, including across the date line.
    const blend=a>=0&&!branch&&kind[i]!==2;
    const tx=blend?(dx+diff(X-x(a)))*.21:dx*.34;
    const ty=blend?(dy+Y-y(a))*.21:dy*.34;
    const smooth=b>=0&&kind[j]!==2&&!branch;
    const strength=upstream[j]===i?.21:.12;
    const ex=smooth?(dx+diff(x(b)-x(j)))*strength:dx*.34;
    const ey=smooth?(dy+y(b)-y(j))*strength:dy*.34;
    const outlet=world.elevation[j]<=0||kind[j]===2;
    const head=!radius[a]&&kind[a]!==2&&kind[i]===1;
    const start=branch?Math.min(.24,radius[i]*.42):head?radius[i]*.38:radius[i]||radius[j];
    const end=branch?start*1.14:outlet?Math.min(1.48,start*1.24+.022):
      upstream[j]===i?radius[j]||start:Math.min(radius[j]||start,start*1.32);
    curves.push(X,Y,X+tx,Y+ty,X+dx-ex,Y+dy-ey,X+dx,Y+dy,
      start,end,Number(kind[i]===4),(branch?-1:1)*(i+1));
    if(draw)draw(i,X,Y,X+tx,Y+ty,X+dx-ex,Y+dy-ey,X+dx,Y+dy,start,end);
  }
  for(const i of channels){
    line(i,to[i]);
    const a=upstream[i];
    if(a>=0&&kind[a]===2)line(a,i);
  }
  for(let k=0;k<fans.length;k+=2)line(fans[k],fans[k+1],true);
  return {axis:{x,y,diff},curves,index:()=>atlasRiverIndex(w,h,c.wrap,curves,kind,world.elevation)};
}
if(typeof module!=='undefined')module.exports.network=atlasChannelNetwork;

function riverDrawing(world){
  const {w,h,c,water}=world,groups=new Map(),widths=[];
  const network=atlasChannelNetwork(world,(i,X,Y,bx,by,cx,cy,dx,dy,r0,r1)=>{
    const col=(i%w)>>7,row=((i/w)|0)>>7,key=row*16+col;
    let g=groups.get(key);
    if(!g){
      g={left:col*128,top:row*128,paths:[],falls:new Path2D(),count:0};
      groups.set(key,g);
    }
    const size=Math.max(0,Math.round(5*Math.log2((r0+r1)/.08)));
    widths[size]=.08*Math.pow(2,size/5);
    const path=g.paths[size]??=new Path2D();
    path.moveTo(X,Y);
    path.bezierCurveTo(bx,by,cx,cy,dx,dy);
    if(water.kind[i]===4){
      g.count++;g.falls.moveTo(X+.27,Y);g.falls.arc(X,Y,.27,0,Math.PI*2);
    }
  });
  function paint(ctx,layer,X,Y,sx,sy,W,H,repeat){
    if(!['terrain','biome','cover','landform','water','basins'].includes(layer))return;
    const main=layer!=='water'&&layer!=='basins';
    ctx.save();ctx.beginPath();ctx.rect(repeat?0:X,Y,repeat?W:w*sx,h*sy);ctx.clip();
    ctx.translate(X,Y);ctx.scale(sx,sy);
    ctx.lineJoin=ctx.lineCap='round';
    const min=(main?.68:1.04)/sx;
    for(const g of groups.values()){
      if(Y+(g.top+131)*sy<0||Y+(g.top-3)*sy>H)continue;
      const start=c.wrap?Math.ceil((-X/sx-g.left-131)/w):0;
      const end=c.wrap?Math.floor(((W-X)/sx-g.left+3)/w):0;
      for(let j=start;j<=end;j++){
        const left=X+(g.left+j*w)*sx;
        if(left+131*sx<0||left-3*sx>W)continue;
        ctx.save();ctx.translate(j*w,0);
        ctx.strokeStyle=main?'#439eb7':'#186f9e';
        g.paths.forEach((path,k)=>{
          ctx.lineWidth=Math.max(min*(1+k*.036),widths[k]*(main?1:1.22));
          ctx.stroke(path);
        });
        if(g.count&&(layer==='water'||layer==='terrain'&&sx>=5)){
          ctx.lineWidth=Math.max(.12,.82/sx);ctx.strokeStyle='#1f6480';
          ctx.stroke(g.falls);ctx.fillStyle='#f8feff';ctx.fill(g.falls);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
  paint.hydro=atlasWaters(world,network);
  paint.index=paint.hydro.index;
  return paint;
}

// Index the same Bezier paths as the overview. Each occupied square
// references only curves overlapping its bounds (including the riverbank).
// Local coordinates keep precision across the repeating map seam.
function atlasRiverIndex(w,h,wrap,curves,kind,elevation){
  const cells=new Float32Array(w*h*2);
  function visit(fn){
    for(let i=0;i<curves.length;i+=12){
      const x=curves[i],y=curves[i+1],pad=Math.max(curves[i+8],curves[i+9])+.30;
      const lo=Math.floor(Math.min(x,curves[i+2],curves[i+4],curves[i+6])-pad);
      const hi=Math.floor(Math.max(x,curves[i+2],curves[i+4],curves[i+6])+pad);
      const top=Math.max(0,Math.floor(Math.min(y,curves[i+3],curves[i+5],curves[i+7])-pad));
      const bottom=Math.min(h-1,Math.floor(Math.max(y,curves[i+3],curves[i+5],curves[i+7])+pad));
      for(let b=top;b<=bottom;b++)for(let a=lo;a<=hi;a++){
        if(!wrap&&(a<0||a>=w))continue;
        fn(2*(b*w+(a+w)%w),a,b,i);
      }
    }
  }
  visit(k=>cells[k+1]++);
  let count=0;
  for(let k=0;k<cells.length;k+=2){
    cells[k]=count;count+=cells[k+1];cells[k+1]=0;
  }
  const lines=new Float32Array(4096*Math.max(1,Math.ceil(12*count/4096)));
  visit((k,a,b,i)=>{
    const dest=(cells[k]+cells[k+1]++)*12;
    for(let j=0;j<8;j+=2){
      lines[dest+j]=curves[i+j]-a;
      lines[dest+j+1]=curves[i+j+1]-b;
    }
    for(let j=8;j<12;j++)lines[dest+j]=curves[i+j];
  });
  // A coarse occupancy mask keeps empty views from scheduling water ticks.
  const cols=Math.ceil(w/8),wet=new Uint8Array(cols*Math.ceil(h/8));
  for(let i=0;i<w*h;i++)if(cells[2*i+1]||kind[i]===2||elevation?.[i]<=0)wet[Math.floor(i/(w*8))*cols+((i%w)>>3)]=1;
  function visible({x,y,sx,sy,W,H,repeat,bounds}){
    if(bounds){
      const t=Math.max(0,Math.floor(bounds.t/8)),b=Math.min(Math.ceil(h/8)-1,Math.floor(bounds.b/8));
      for(let j=t;j<=b;j++)for(let i=Math.floor(bounds.l/8);i<=Math.floor(bounds.r/8);i++){
        if((repeat||i>=0&&i<cols)&&wet[j*cols+(i%cols+cols)%cols])return true;
      }
      return false;
    }
    const l=Math.floor(-x/sx/8),r=Math.floor((W-x)/sx/8);
    const t=Math.max(0,Math.floor(-y/sy/8)),b=Math.min(Math.ceil(h/8)-1,Math.floor(((H-y)/sy+12)/8));
    for(let j=t;j<=b;j++)for(let a=l;a<=r;a++){
      if(!repeat&&(a<0||a>=cols))continue;
      if(wet[j*cols+(a%cols+cols)%cols])return true;
    }
    return false;
  }
  return {cells,lines,visible};
}
const atlasRiverShader=`
  uniform sampler2D riverIndex,riverLines;
  vec4 curveData(int i){return texelFetch(riverLines,ivec2(i%1024,i/1024),0);}
  vec3 watercourse(vec3 land,vec2 p,vec4 relief){
    p=clamp(p,vec2(0.),size);
    vec2 grid=min(floor(p),size-1.);
    ivec2 range=ivec2(texelFetch(riverIndex,ivec2(grid),0).rg);
    if(range.y==0)return land;
    vec2 local=p-grid;
    float nearest=9.,radius=.1,rapid=0.;
    float unionEdge=9.;
    vec2 along=vec2(1.,0.);
    for(int k=0;k<range.y;k++){
      int i=(range.x+k)*3;
      vec4 ab=curveData(i),cd=curveData(i+1),info=curveData(i+2);
      vec2 a=ab.xy,b=ab.zw,c=cd.xy,d=cd.zw;
      vec2 u=3.*(b-a),v=3.*(a-2.*b+c),w=d-a-u-v;
      vec2 prev=a;
      float segmentEdge=9.,segmentT=0.;
      for(int j=1;j<=8;j++){
        float t=float(j)*.125;
        vec2 end=a+t*(u+t*(v+t*w));
        vec2 dir=end-prev;
        float f=clamp(dot(local-prev,dir)/max(.0000001,dot(dir,dir)),0.,1.);
        float s=t-(1.-f)*.125;
        float r=mix(info.x,info.y,s);
        float dist=length(local-prev-f*dir)-r;
        if(dist<segmentEdge){segmentEdge=dist;segmentT=s;}
        prev=end;
      }
      // Mix whole curves, never individual Bezier subdivisions. A hard
      // switch of the radius produces a dark wedge inside a wider channel.
      float r=mix(info.x,info.y,segmentT);
      float gap=unionEdge-segmentEdge;
      float fillet=clamp(.65*min(r,radius)+.055,.065,.185);
      float joint=max(0.,fillet-abs(gap));
      float band=clamp(.12+.37*max(radius,r),.14,.28);
      float weight=smoothstep(-band,band,gap);
      vec2 tangent=u+segmentT*(2.*v+3.*w*segmentT);
      along=mix(along,tangent/max(.0001,length(tangent)),weight);
      radius=mix(radius,r,weight);
      rapid=mix(rapid,info.z*smoothstep(.0,.13,segmentT)*(1.-smoothstep(.29,.85,segmentT)),weight);
      nearest=min(nearest,segmentEdge);
      unionEdge=min(segmentEdge,unionEdge)-joint*joint/(4.*fillet);
    }
    if(nearest>.135)return land;
    vec4 patchNoise=textureLod(grain,p/4.,0.);
    vec4 grains=textureLod(grain,p,0.);
    float shore=unionEdge+(.103*(patchNoise.r-.5)+.023*(grains.g-.5))*smoothstep(11.,52.,zoom);
    float aa=clamp(1.05/zoom,.005,.081);
    float softness=aa+.024*smoothstep(.15,.55,radius);
    float wet=1.-smoothstep(-softness,softness,shore);
    float bank=1.-smoothstep(.006,.078+aa,shore);
    // A shared depth scale keeps tributaries and the main channel continuous.
    float depth=smoothstep(.0,.046+.18*radius,-shore);
    float inland=fieldAt(p).r;
    float dry=smoothstep(.33,.86,inland);
    vec3 gravel=mix(vec3(.814,.717,.502),vec3(.863,.9,.899),relief.b);
    vec3 base=mix(land,gravel+(grains.g-.5)*.14,bank*dry*.91);
    float fringe=smoothstep(.016,.052,shore)*(1.-smoothstep(.053,.133,shore));
    base=mix(base,land*vec3(.83,.94,.79),fringe*dry*(.46+.47*grains.g)*(1.-relief.b));
    vec3 channel=freshWater(depth,relief.b);
    // Two short, overlapping pulses keep texture coordinates bounded even
    // after hours of animation. Adjacent curve tangents share the same phase.
    float phase=fract(seconds*.67);
    vec2 drift=along*.174;
    float first=textureLod(grain,(p-drift*(phase-.5))*.5,0.).g;
    float second=textureLod(grain,(p-drift*(fract(phase+.5)-.5))*.5,0.).g;
    float ripple=mix(first,second,abs(2.*phase-1.));
    float foam=smoothstep(.6,.81,ripple+.09*grains.g);
    channel+=.061*(ripple-.5)+.036*(patchNoise.r-.5);
    channel+=vec3(.72,.74,.68)*glints(p,along,.64)*smoothstep(.006,.037,-shore);
    float lip=1.-smoothstep(.001,.012+aa*.65,abs(shore+.016+.017*(ripple-.5)));
    float close=smoothstep(21.,72.,zoom);
    channel=mix(channel,vec3(.89,.99,.97),lip*close*(.21+.75*foam));
    channel+=close*(.054*(first-.5)+.092*foam)*depth;
    float cascade=rapid;
    channel=mix(channel,vec3(.88,.97,.94),clamp(.078*foam+(.42+.51*foam)*cascade,0.,.86)*smoothstep(16.,61.,zoom));
    // The river replaces the surf line until it reaches the open water.
    channel=mix(mix(freshWater(1.,relief.b),vec3(.31,.67,.71),relief.a),channel,smoothstep(.06,.68,inland));
    return mix(base,channel,wet*smoothstep(.0,.36,inland));
  }
`;

