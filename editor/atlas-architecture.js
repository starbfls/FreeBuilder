// Y up, local +Z faces the entrance. Detail tiers share the forest instance layout.
function atlasArchitecture(kind,variant){
  const vertices=[],ends=[];
  const oak=0x643e29,cut=0xb17a48,iron=0x303e3f,brass=0xc99046,glass=0xffdb83,stone=0x908679;
  let tier=0;
  const tags=new Map(),parts=skyParts(face),M=skyMaterial;
  const finish=glass=>skyFinish(vertices,ends,glass,kind,variant,tags);
  function face(a,b,c,d,color,anchor,material){
    if(material!==undefined){
      tags.set(vertices.length,material);
      if(d)tags.set(vertices.length+39,material);
    }
    const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    const length=Math.hypot(...n)||1,rgb=[color>>16,color>>8&255,color&255].map(x=>x/255);
    const normal=n.map(x=>x/length);
    for(const p of d?[a,b,c,a,c,d]:[a,b,c])vertices.push(...p,...anchor,...normal,...rgb,tier);
  }
  function box(x,y,z,w,h,d,color,tilt=0){
    const center=[x,y,z],co=Math.cos(tilt),si=Math.sin(tilt);
    const p=Array.from({length:8},(_,i)=>{
      const b=(i&2?.5:-.5)*h,c=(i&4?.5:-.5)*d;
      return [x+(i&1?.5:-.5)*w,y+co*b-si*c,z+si*b+co*c];
    });
    for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])
      face(p[a],p[b],p[c],p[d],color,center);
  }
  function detail(){ends.push(vertices.length/13);tier++}
  if(kind==='coupling'){
    box(0,0,0,1,.021,.027,iron);
    return {vertices:new Float32Array(vertices),ends:Array(3).fill(vertices.length/13)};
  }
  const asset=atlasCatalogue.get(kind);
  if(asset.row||asset.group){
    const {a,b}=asset;
    // Packed triples of XYZ with a colour and a signed end-wall/LOD tag.
    const raw=atob(asset.group?atlasModels[kind]:atlasRows[kind+variant].data),bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
    const data=new Int16Array(bytes.buffer);
    // Imported models already include their own plinths, stairs and paving.
    // Keep the custom terrace-house steps only on the built-in rows.
    tier=12;
    const back=.245,front=.24,span=front+back;
    if(!asset.group){
    box(0,-.046,(front-back)/2,2*a,.116,span,0x645e56);
    for(let i=0;i<4;i++){
      const depth=(b-front)/4;
      box(0,-.047-.011*i,front+(i+.5)*depth,2*a,.108-.022*i,depth,
        [0xafa596,0x988d7c,0xa99e8e,0x938776][i]);
    }
    }
    const panes=[],dormers=new Set();
    for(let lod=0;lod<3;lod++){
      for(let i=0;i<data.length;i+=11){
        const packed=data[i+1],alpha=packed>=32?Math.floor((packed-32)/16):0;
        const tag=alpha?packed-32-alpha*16:packed,side=Math.floor(tag/4);
        if(tag-side*4!==lod)continue;
        tier=lod+(side<0?4:side>0?8:0);
        const rgb=data[i],color=(rgb>>10)*8*65536+((rgb>>5)&31)*8*256+(rgb&31)*8;
        const p=j=>[data[i+j]/4096-(asset.train?0:asset.cx||0),data[i+j+1]/4096+(asset.group&&!asset.span?.001:.012),data[i+j+2]/4096-(asset.cz||0)];
        const v=p(2),u=p(5),w=p(8);
        // Only bays with an actual front-facing hip receive a dormer trim.
        if(!asset.group&&color===0x304050&&v[2]>.1)dormers.add(Math.floor(v[0]*2)*.5+.25);
        if(alpha)panes.push({v,u,w,color,alpha});
        else face(v,u,w,null,color,v.map((x,j)=>(x+u[j]+w[j])/3));
      }
      if(lod===2&&!asset.group){
        tier=14;
        // A light stone lip separates each inset dormer from the pitched roof.
        const level=kind==='edward'?1.299:1.049;
        for(const x of dormers){
          parts.block(x,level,.205,.168,.012,.014,0xffe5ba,M.masonry);
          parts.block(x,level-.119,.191,.126,.012,.033,0xffe5ba,M.masonry);
        }
      }
      if(lod===1&&!asset.group){
        tier=13;
        const shades=[0xa99d89,0x897e70,0x9b9080,0x928879,0xada18d];
        for(let course=0;course<4;course++){
          const y=-.013-.026*course;
          for(const s of [-1,1]){
            for(let i=0;i<4;i++){
              const gap=.002,d=span/4;
              box(s*(a-.001),y,-back+(i+.5)*d,.006,.024,d-gap,shades[(i+course*3)%5]);
            }
          }
          const count=2*a*8;
          for(let i=0;i<count;i++)box(-a+(i+.5)/8,y,-back,.123,.024,.008,shades[(i+course*3)%5]);
        }
        box(0,.006,-.003,2*a,.012,span+.016,0xb6ab99);
      }
      ends.push(vertices.length/13);
    }
    for(const {v,u,w,color,alpha} of panes){
      tier=16+alpha*4;
      face(v,u,w,null,color,v);
    }
    return finish(panes.length*3);
  }
  if(kind==='hunter-hut'){
    const roof=[0xd76546,0x467c8c,0xbd5737][variant],ridge=variant===1?.59:.54;
    const tilt=Math.atan((ridge-.302)/.305),length=.305/Math.cos(tilt);
    parts.block(0,-.045,0,.68,.21,.49,0xbbaa90,M.masonry,.009);
    parts.block(0,.188,0,.64,.27,.46,variant===2?0xffdfae:0xc98650,M.timber,.008);
    for(const s of [-1,1]){
      const x=s*.32;
      face([x,.32,-.23],[x,ridge,0],[x,.32,.23],null,cut,[x,.36,0]);
      parts.block(0,(ridge+.302)/2,s*.1525,.775,.034,length,roof,M.tile,.006,s*tilt);
    }
    // A projecting dormer breaks up the long eave on the loft variant.
    if(variant===2){
      box(-.12,.414,.157,.166,.117,.148,cut);
      face([-.203,.47,.231],[-.12,.534,.231],[-.037,.47,.231],null,oak,[-.12,.488,.231]);
      for(const s of [-1,1]){
        const x=-.12+s*.11;
        face([-.12,.547,.057],[x,.463,.057],[x,.463,.25],[-.12,.547,.25],roof,[-.12,.5,.16]);
      }
    }
    const chimney=variant===1?-.22:.22,door=variant===2?.06:-.105;
    parts.chimney(chimney,.437,-.09);
    parts.entry(door,.151,.236,.126,.2,oak);
    detail();
    box(0,ridge+.015,0,.78,.032,.046,oak);

    for(const s of [-1,1]){
      box(s*.309,.18,0,.036,.28,.49,oak);
      box(0,.288,s*.237,.68,.038,.03,oak);
      box(0,.292,s*.3,.78,.029,.021,cut);
      box(s*.327,.19,0,.018,.112,.129,oak);
      box(s*.338,.19,0,.01,.084,.102,glass);
      box(s*.346,.137,0,.037,.016,.15,cut);
    }
    const win=door<0?.153:-.177;
    parts.windowBox(win,.19,.24,.14,.127);
    box(door,.019,.266,.185,.054,.084,stone);
    if(variant!==1){
      parts.awning(door,.274,.267,.218,.088,.28,roof);
    }else box(-.12,.07,.27,.31,.05,.074,cut);
    detail();
    for(const s of [-1,1]){
      for(let j=1;j<=5;j++){
        const d=j*.05;
        box(0,ridge-d*Math.tan(tilt)+.019,s*d,.77,.009,.012,variant===1?0x617275:0xaa6341,s*tilt);
      }
      box(s*.345,.19,0,.009,.1,.012,oak);
      box(win+s*.081,.19,.252,.024,.12,.02,0x41574a);
      box(s*.37,(ridge+.302)/2-.018,s*.152,.02,.02,length,oak,s*tilt);
    }
    parts.planter(win,.103,.269,.157);
    if(variant===2){
      box(-.12,.432,.235,.093,.076,.014,oak);
      box(-.12,.432,.244,.064,.053,.01,glass);
      box(-.12,.432,.252,.008,.06,.008,oak);
    }
    for(let i=-2;i<=2;i++)box(door+.021*i,.148,.247,.018,.18,.01,0x835230);
    for(let i=0;i<8;i++)box((i-3.5)*.084,.014,-.247,.079,.065,.016,i%2?stone:0x756e63);
  }else if(kind==='bench'){
    for(const s of [-1,1]){
      for(const z of [-.047,.047])box(.16*s,.017,z,.022,.17,.023,iron);
      box(.16*s,.136,-.06,.021,.149,.019,iron,.15);
    }
    for(let i=-1;i<=1;i++)parts.block(0,.101,.041*i,.45,.019,.035,cut,M.timber);
    for(let i=0;i<2;i++)parts.block(0,.156+.04*i,-.056-.006*i,.45,.032,.018,cut,M.timber,.003,.15);
    detail();
    for(const s of [-1,1]){
      box(.16*s,.083,0,.034,.022,.145,oak);
      box(.195*s,.127,.038,.014,.058,.014,iron);
      box(.195*s,.157,0,.024,.014,.123,iron);
    }
    detail();
    for(const s of [-1,1])for(let i=-1;i<=1;i++)box(.16*s,.112,.041*i,.009,.004,.009,brass);
  }else{
    box(0,-.012,0,.105,.15,.105,stone);
    box(0,.237,0,.029,.37,.029,iron);
    parts.block(0,.45,0,.094,.118,.094,glass,M.window,.009);
    parts.block(0,.514,0,.143,.019,.143,iron,M.metal,.004);
    detail();
    for(const y of [.08,.36,.391,.531])box(0,y,0,y===.391?.119:.07,.023,y===.391?.119:.07,iron);
    for(const x of [-.047,.047])for(const z of [-.047,.047])box(x,.45,z,.009,.12,.009,iron);
    detail();
    for(const y of [.104,.347,.552])box(0,y,0,.042,.016,.042,brass);
  }
  detail();
  return finish(0);
}