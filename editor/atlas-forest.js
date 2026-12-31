// Each species shares one mesh. Extra triangles grow out of the parent
// branch at the next zoom level, with the original silhouette left intact.
function atlasPlantMesh(id){
  const vertices=[],ends=[];
  const tau=Math.PI*2;
  const polar=(x,y,z,r,a)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  const color=hex=>[hex>>16,hex>>8&255,hex&255].map(v=>v/255);
  const wood=color(id==='snowBirch'?0xd8d5be:0x684732);
  const leaves=color(({
    pfSpruce:0x306450,pfLarch:0x769749,snowPine:0x3c6561,snowBirch:0x9eae61,
    pfBeech:0x699043,oakTree:0x537a34,suMaple:0xa9993d,suMulberry:0x769739,
    veCypress:0x355d39,vePine:0x698144,suPine:0x3e744d,egAcacia:0x98a040,
    banyan:0x367739,palm:0x619537,passShrub:0x789036,reedBed:0xa4ad51,
    grass:0x91b749,dryGrass:0xcfb462,moss:0x91a36b
  })[id]);
  let level=0;
  function face(a,b,c,shade,anchor,k=1){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
    const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];
    const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x;
    const length=Math.hypot(nx,ny,nz)||1;
    for(const p of [a,b,c])vertices.push(...p,...anchor,nx/length,ny/length,nz/length,
      shade[0]*k,shade[1]*k,shade[2]*k,level);
  }
  function limb(a,b,r,n=5,tint=wood){
    for(let j=0;j<n;j++){
      const p=polar(...a,r,j*tau/n),q=polar(...a,r,(j+1)*tau/n);
      const s=polar(...b,r*.55,j*tau/n),t=polar(...b,r*.55,(j+1)*tau/n);
      face(p,s,q,tint,a);face(q,s,t,tint,a);
    }
  }
  const lowerSprays=[];
  function crown(origin,r,h,seed,k=1,n=6,tint=leaves){
    const [x,y,z]=origin;
    const foliage=r>.041&&h>.032&&origin[1]>.22&&id!=='frostFir';
    const phase=seed+x*31+z*13+y*23;
    const top=[x+r*.08,y+h,z],base=[x,y-h*.78,z];
    const rim=j=>polar(x,y+.13*h*Math.cos(3*j+seed),z,r*(1+.11*Math.sin(2*j+seed)),tau*j/n+seed);
    if(!foliage){
      for(let j=0;j<n;j++){
        const a=rim(j),b=rim((j+1)%n);
        face(a,top,b,tint,origin,k);face(b,base,a,tint,origin,k*.74);
      }
      return;
    }
    // Shared vertex normals soften the core. The outline comes from smaller
    // folded leaf sprays, with a different rhythm on each branch.
    const ring=[];
    for(let j=0;j<n;j++){
      const a=tau*j/n+phase;
      ring.push(polar(x,y+h*(.07+.24*Math.cos(phase+4*j)),z,r*(.83+.14*Math.sin(7.7*j+phase)),a));
    }
    function vertex(p){
      const u=(p[0]-x)/r,v=(p[1]-y)/h,w=(p[2]-z)/r;
      const len=Math.hypot(u,v,w)||1,shade=k*(.91+.14*v);
      vertices.push(...p,...origin,u/len,v/len,w/len,tint[0]*shade,tint[1]*shade,tint[2]*shade,level);
    }
    for(let j=0;j<n;j++){
      const a=ring[j],b=ring[(j+1)%n];
      for(const p of [a,top,b,b,base,a])vertex(p);
      // Keep coarse crowns inexpensive. Grow the underside only at close range.
      if(level<2&&r>.069){
        lowerSprays.push({a,b,origin,r,h,tint,k,angle:tau*(j+.5)/n+phase});
      }
      if(!level)continue;
      const angle=tau*j/n+phase,noise=Math.sin(j*4.78+phase);
      const shoulder=polar(x,y+h*(.54+.19*noise),z,r*.52,angle+.18);
      const tip=polar(...a,r*(.32+.14*noise),angle+.25);
      tip[1]+=h*(.27*noise-.14);
      const side=polar(...a,r*.35,angle+1.36);
      side[1]+=.22*h;
      face(shoulder,side,tip,tint,origin,k*(1.02+.1*noise));
      face(shoulder,tip,a,tint,origin,k*.85);
      if(level===2){
        const sprout=polar(...shoulder,r*.37,angle-.43);
        sprout[1]+=h*(.24-.13*noise);
        const fold=polar(...shoulder,r*.28,angle-1.42);
        face(fold,sprout,side,tint,origin,k*(1.09-.09*noise));
        face(fold,a,side,tint,origin,k*.98);
      }
    }
  }
  function needles(){
    const larch=id==='pfLarch',cypress=id==='veCypress',cedar=id==='cedar';
    const siberian=id==='siberianPine',pine=id==='snowPine';
    const height=siberian?1.19:cedar?1.08:1.03;
    const radius=cypress ? .126:cedar ? .19:siberian ? .329:larch ? .23:.257;
    const green=cedar?color(0x315e47):siberian?color(0x305b50):leaves;
    const tiers=larch?6:8;
    if(!level)limb([0,-.06,0],[0,height*.96,0],cypress ? .021:.031,4);
    for(let j=0;j<tiers;j++){
      const t=j/tiers,y=height*((larch ? .31:.23)+(larch ? .69:.77)*t);
      const r=radius*(cypress ? .82+.21*Math.sin(t*5)-.28*t:1-.89*t);
      const n=j>=tiers-2?5:7;
      const hub=[0,y+height*(1-t)*.092,0];
      for(let i=0;i<n;i++){
        const a=i*tau/n+j*2.39+.13*Math.sin(7*j+4*i);
        const q=Math.sin(9.78*i+4.41*j),d=r*(.89+.15*q);
        const rise=cypress ? .105:larch ? .046:cedar?-.043:pine?-.055:-.09;
        const tip=polar(0,y+(rise+.04*q)*(1-.68*t),0,d,a);
        const joint=polar(0,y+.024+.024*q,0,d*.53,a);
        const anchor=[0,y,0],tone=.77+.31*t+.075*q;
        if(!level&&j%2===1){
          const peak=[0,Math.min(height,y+.22),0];
          face(polar(0,y-.095,0,r*.7,a),peak,polar(0,y-.095,0,r*.7,a+tau/n),green,anchor,tone);
        }
        for(const s of [-1,1]){
          const side=polar(0,tip[1]+.018,0,d*.71,a+s*.48);
          if(level===(i%2===0?0:1)){
            face(hub,side,tip,green,anchor,tone+.06*s);
          }else if(level===2){
            const fork=polar(...side,d*.32,a+s*.31);
            fork[1]+=rise*.44+.024*q;
            const spur=polar(...joint,d*.4,a+s*.29);
            spur[1]+=(tip[1]-joint[1])*.63;
            face(joint,side,fork,green,side,tone*.94);
            face(fork,spur,joint,green,side,tone*1.14);
            face(spur,tip,joint,green,side,tone*1.08);
          }
          if(level===1)face(hub,joint,side,green,anchor,tone*1.08);
        }
      }
    }
  }
  const botanical=typeof atlasBotanicalMesh==='function'?atlasBotanicalMesh:require('./atlas-botany.js');
  const conifer=['pfSpruce','pfLarch','snowPine','veCypress','cedar','siberianPine'].includes(id);
  const special=conifer?needles:botanical(id,{face,limb,crown,polar,color,tau});
  const flat=['vePine','egAcacia','suPine'].includes(id);
  const herb=['grass','dryGrass','moss','reedBed'].includes(id);
  const shrub=id==='passShrub';
  for(level=0;level<3;level++){
    if(special)special(level);
    else if(herb){
      for(let j=0;j<[5,6,9][level];j++){
        const a=j*2.4+level,u=.04+.034*(j%3);
        const p=polar(0,-.013,0,u,a),tip=polar(0,.09+.025*((j+level)%4),0,u+.08,a);
        face(p,tip,polar(...p,.036,a+1.57),leaves,p,.85+j%3*.13);
        if(id==='reedBed'&&level===2&&j%3===0)crown(tip,.012,.04,j,.67,4);
      }
    }else if(id==='palm'){
      const head=[.077,.81,0];
      if(!level){
        limb([0,-.06,0],[-.018,.39,0],.032);
        limb([-.018,.39,0],head,.024);
      }
      for(let j=0;j<7;j++){
        const a=j*2.4+level*1.15,r=.35-level*.064;
        const leaf=t=>polar(...head,r*t,a).map((v,i)=>i===1?v+.16*Math.sin(t*2.8)+t*(.13*level-.16):v);
        const steps=level?7:3;
        for(let b=0;b<steps;b++){
          const t=b/steps,p=leaf(t),q=leaf(t+1/steps);
          for(const s of [-1,1]){
            const edge=polar(...q,.067*(1-.65*t),a+s*1.21);edge[1]-=.038;
            const tail=polar(...p,.048*(1-.65*t),a+s*1.21);tail[1]-=.028;
            face(p,q,edge,leaves,head,.84+.14*level+.08*s);
            face(p,edge,tail,leaves,head,.8+.14*level+.08*s);
          }
        }
      }
    }else{
      const slender=id==='snowBirch',wide=id==='banyan';
      const radius=shrub ? .16:flat ? .32:slender ? .18:wide ? .34:.266;
      const h=shrub ? .14:flat ? .7:wide ? .66:.62,dy=flat ? .14:shrub ? .13:slender ? .36:.267;
      const fork=[.022,h*.57,0],top=[0,h,0];
      if(!level){
        limb([0,-.054,0],fork,radius*.156);
        limb(fork,top,radius*.108);
        crown(top,radius*.89,dy,0);
      }else{
        const count=level===1?5:12;
        for(let j=0;j<count;j++){
          const a=j*2.4+level,up=Math.sin(j*4.25);
          const center=polar(0,h+dy*(up*.44+(level===2 ? .31:0)),0,radius*(.66-.18*up),a);
          if(level===1&&!shrub)limb(fork,center,radius*.066,3);
          crown(center,radius*(level===1 ? .59:.36),dy*(level===1 ? .69:.45),a,.92+.16*up+.05*level);
          if(level===2){
            const sprig=polar(...center,radius*.24,a+.67);sprig[1]+=dy*.27;
            crown(sprig,radius*.23,dy*.29,a+.46,1.12+.09*up,5);
          }
        }
      }
    }
    if(level===2)for(const {a,b,origin,r,h,tint,k,angle} of lowerSprays){
      const noise=Math.sin(angle*5.7+origin[0]*12);
      const root=polar(...origin,r*.51,angle);
      root[1]-=h*.27;
      const fold=polar(...origin,r*.88,angle+.16);
      fold[1]-=h*(.21+.18*noise);
      const end=polar(...origin,r*(.82+.13*noise),angle-.12);
      end[1]-=h*(.61+.19*noise);
      face(a,fold,end,tint,root,k*.85);
      face(fold,end,b,tint,root,k*.93);
      face(a,end,root,tint,root,k*.71);
      face(root,end,b,tint,root,k*.78);
    }
    ends.push(vertices.length/13);
  }
  return {vertices:new Float32Array(vertices),ends};
}
function atlasGround(world,heights,u,v){
  const {w,h,c}=world;
  function sample(x,y){
    const l=x?x-1:c.wrap?w-1:0,r=x<w?x:c.wrap?0:w-1;
    const t=Math.max(0,y-1)*w,b=Math.min(h-1,y)*w;
    return (heights[t+l]+heights[t+r]+heights[b+l]+heights[b+r])*Math.min(11,w*.022)/1020;
  }
  const X=Math.floor(u),Y=Math.floor(v),dx=u-X,dy=v-Y,p=sample(X+1,Y),q=sample(X,Y+1);
  const back=dx+dy>1,H=sample(X+Number(back),Y+Number(back));
  const gx=back?H-q:p-H,gy=back?H-p:q-H;
  return {gx,gy,z:H+gx*(dx-Number(back))+gy*(dy-Number(back))};
}
// Deterministic subregions of the 32-cell terrain chunks. Keep placement
// independent of camera order, visibility, model detail and cache eviction.
function atlasPlantPatch(world,heights,ecology,seed,x0,y0){
  const {w,h,water,c,regions,ecology:{canopy,cover,biome,style}}=world;
  const rows=[];
  let state;
  function rand(){
    state=(Math.imul(state,1664525)+1013904223)|0;
    return (state>>>0)/4294967296;
  }
  for(let y=y0;y<Math.min(h,y0+8);y++)for(let x=x0;x<Math.min(w,x0+8);x++){
    const i=y*w+x,b=biome[i],wet=water.kind[i];
    const treeId=ecology.flora[world.ecology.stand[i]],herbId=ecology.flora[world.ecology.floor[i]];
    const lake=wet===2;
    if(lake?!herbId:(!cover[i]||b===4&&!herbId||wet&&wet!==3&&wet!==5))continue;
    state=Math.imul(seed^i,0x45d9f3b);
    state=Math.imul(state^(state>>>16),0x45d9f3b);
    const species=ecology.materials(world,i)[1],fraction=canopy[i]*.01;
    const woody=!!canopy[i]&&species.length>0;
    const count=lake?0:Math.floor((woody?fraction*(treeId==='bamboo'?2.64:4.2):species.length?cover[i]*.031:0)+rand());
    // Vary spacing inside the same stand. Bare gaps and denser tufts share
    // the same cover budget instead of making a regular row per hex.
    const density=herbId ? .23+1.54*rand():1;
    const herbs=lake?Math.floor(rand()+2.1*density):b===4?Number(rand()<.24):
      Math.floor(cover[i]*.03*(1-.76*fraction)*density+rand());
    // Reserve a margin for the curved shore. Water species and prop roots
    // of mangroves can still reach it. Neighbours follow the odd-row grid.
    const left=x?i-1:c.wrap?i+w-1:i,right=x<w-1?i+1:c.wrap?i-w+1:i;
    const side=y&1?right:left;
    const bank=!lake&&(!biome[left]||!biome[right]||
      y>0&&(!biome[i-w]||!biome[side-w])||
      y<h-1&&(!biome[i+w]||!biome[side+w]));
    const angle=rand()*6.283,first=rows.length;
    for(let n=0;n<count+herbs;n++){
      const small=n>=count;
      const ground=b===2?'moss':b===5||b===8?'dryGrass':'grass';
      const id=small?(herbId&&(lake||b===4||rand()<.72)?herbId:ground):
        species[rand()<(treeId ? .74:.62)?0:Math.floor(rand()*species.length)];
      const a=angle+n*(small?2.4:6.283/count)+rand()*.32;
      let r=lake ? .42*Math.sqrt(rand()):small ? .45*Math.sqrt(rand()):count===1 ? .26*rand():.239+.145*rand();
      if(bank&&id!=='mangrove')r*=.58;
      let u=x+.5+.5*(y&1)+Math.cos(a)*r;
      if(u>=w){if(!c.wrap)continue;u-=w}
      const v=y+.5+Math.sin(a)*r,{gx,gy,z}=atlasGround(world,heights,u,v);
      if(Math.abs(gx)+Math.abs(gy)>(lake ? .14:1.65))continue;
      const tree=!small&&woody;
      const size=(lake ? .66+.88*rand():.59+.67*rand())*(id==='reedBed'?1.68:id==='moss' ? .47:tree ? .93:1);
      const onset=tree?9+rand()*12:21+rand()*17;
      // Epiphytes follow the host trunk and inherit its lean and phase.
      if(id==='liana'){
        const host=rows[first];
        if(!host?.tree||n!==count)continue;
        rows.push({...host,id,tree:false,onset});
        continue;
      }
      const yaw=rand()*6.283;
      rows.push({id,u,v,z,gx,gy,tree,size,onset,angle:id==='traveller'?(yaw-3.142)*.33:yaw,
        width:.72+rand()*.51,tone:.84+.29*rand(),warmth:(rand()-.5)*.21+(style[regions[i]]-2)*.014});
    }
  }
  return rows;
}

function atlasForest(gl,ecology,hash){
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 anchor;
    layout(location=2) in vec3 normal;
    layout(location=3) in vec3 rgb;
    layout(location=4) in float level;
    layout(location=5) in vec4 site;
    layout(location=6) in vec4 variation;
    layout(location=7) in vec4 slope;
    uniform vec4 view;
    uniform vec3 screen;
    uniform bool shadow;
    uniform float seconds;
    uniform int motion;
    out vec4 paint;
    void main(){
      float zoom=view.z;
      float grow=smoothstep(slope.z,slope.z+8.,zoom);
      float tier=mod(level,4.);
      float detail=tier<.5?1.:tier<1.5?smoothstep(29.,47.,zoom):smoothstep(58.,88.,zoom);
      vec3 p=mix(anchor,point,detail);
      float facing=variation.x;
      vec2 drift=vec2(0.);
      if(motion==-2){
        p.z*=mix(1.,slope.y,clamp(p.x,0.,1.));
        p.y+=p.x*slope.x;
        p.x*=variation.y;
      }
      if(motion==-1){
        p.x*=variation.y;
        // Instance metadata controls the two end walls and foundation depth.
        int wall=int(floor(level*.25));
        if(!shadow&&wall<3&&(wall & int(slope.x))!=0){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(wall==3){
          if(p.y<0.)p.y*=1.+slope.y/.104;
        }else if(p.y<-.01)p.y-=slope.y;
      }
      if(motion==1){
        // A shared wind front with faster, weaker motion on the tips.
        float gust=sin(seconds*1.41+site.x*.79+site.y*.33+variation.x*.2);
        float tip=sin(seconds*2.7+variation.x+site.y*.43);
        float h=max(0.,p.y);
        p.x+=h*(.013+.015*h)*gust+.007*h*h*tip;
        p.z+=.008*h*tip;
      }else if(motion>=2){
        float phase=seconds*(.78+.22*variation.z)+variation.x*3.;
        float part=floor(level*.25);
        float pulse=sin(phase);
        if(motion==3){
          float swim=phase*.58+.18*sin(phase*.79);
          if(slope.w<0.){
            // A short downstream surge and recovery, never a full orbit.
            drift=.025*sin(swim)*vec2(cos(facing),sin(facing));
            facing+=.075*sin(phase*1.6);
          }else{
            facing+=swim;
            drift=.045*vec2(sin(facing),-cos(facing));
          }
          p.y+=.004*sin(phase*3.);
          if(part==3.)p.z*=1.+.11*sin(phase*3.+p.x*16.);
        }
        if(motion==6){
          // Alternate banks of wing beats with glides. The flight path and
          // wing span never grow past the radius used for placement.
          float orbit=phase*.93+.17*sin(phase*1.21);
          float beating=smoothstep(-.4,.51,sin(phase*1.42));
          float flap=sin(phase*8.6+.55*sin(phase*1.42));
          facing+=orbit;
          drift=.088*vec2(sin(facing),-cos(facing));
          p.y+=.049*sin(phase*1.65)+.016*beating*flap-.14*p.z;
          if(part==4.){
            p.y+=abs(p.z)*mix(.12,.64*flap,beating);
            p.z*=1.-beating*.21*abs(flap);
          }
        }
        if(part==4.){
          if(motion==7)p.x+=.053*p.y*sin(phase*1.6+p.z*8.);
          else if(motion==3)p.y+=.095*abs(p.z)*sin(phase*3.1);
          else if(motion!=6)p.z*=1.+.055*sin(phase*3.);
        }
        if(part==1.){
          bool wader=motion==8;
          vec2 joint=wader?vec2(.065,.205):vec2(.068,motion==4?.085:motion==3?.044:.16);
          float reach=motion==2?1.18:motion==4?.54:wader?1.66:.35;
          float lower=smoothstep(-.18,.59,pulse);
          // Pause to graze, nibble, then lift. Waders make shorter strikes.
          if(wader)lower=smoothstep(.72,.99,pulse);
          else lower*=.94+.06*sin(phase*9.1);
          float angle=-lower*reach;
          p.xy=joint+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p.xy-joint);
        }else if(part==2.)p.z+=.034*sin(phase*3.1)*max(0.,-p.x-.07)*5.;
        else if(part==5.){
          float yaw=.49*sin(phase*1.23)*smoothstep(-.82,.14,pulse);
          p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
          p.y+=.008*sin(phase*3.);
        }
      }
      float c=cos(facing),s=sin(facing);
      mat2 turn=mat2(c,s,-s,c);
      // Slight asymmetry and stem lean stay identical at all zoom levels.
      float asymmetry=motion>=2?0.:variation.w*.97;
      vec2 local=p.xz*vec2(1.+asymmetry,1.-asymmetry);
      local.x+=p.y*p.y*asymmetry*.56;
      vec2 offset=turn*local*(motion<0?1.:variation.y)*site.w*grow;
      float height=site.z+p.y*site.w*grow;
      vec2 n=turn*normal.xz;
      float light=.76+.29*abs(dot(n,vec2(-.5,-.35))+normal.y*.78);
      vec3 tint=vec3(1.+variation.w,1.,1.-variation.w);
      paint=vec4(rgb*tint*light*variation.z,1.);
      if(shadow){
        float a=float(gl_VertexID)*.78539816;
        vec2 disk=gl_VertexID==0?vec2(0.):vec2(cos(a),sin(a));
        offset=(disk*vec2(.34,.24)+vec2(.129,.092))*site.w*grow*max(0.,slope.w);
        height=site.z+(motion==-1?-slope.y*.5:dot(offset,slope.xy))+.008;
        paint=vec4(.041,.074,.042,gl_VertexID==0 ? .62:0.);
      }
      offset+=drift*grow;
      if(!shadow&&motion>=2)height+=dot(offset,slope.xy)*clamp(1.-p.y*9.,0.,1.);
      vec2 pos=site.xy+offset;
      vec2 pixel=view.xy+pos*view.zw-vec2(0.,height*zoom*.68);
      gl_Position=vec4((pixel/screen.xy*2.-1.)*vec2(1.,-1.),.85-1.6*pos.y/screen.z-height*.01,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    in vec4 paint;
    out vec4 result;
    void main(){result=paint;}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const loc=k=>gl.getUniformLocation(program,k);
  const view=loc('view'),screen=loc('screen'),shadow=loc('shadow');
  const models=new Map(),patches=new Map();
  const seconds=loc('seconds'),motion=loc('motion');
  let seed,lifeSeed;
  function model(id,row){
    if(models.has(id))return models.get(id);
    const {vertices,ends}=row.road?atlasRoadMesh(row.road,row.style):row.building?atlasArchitecture(row.kind,row.variant):row.animal||row.landmark||row.benthic?atlasLifeMesh(id):atlasPlantMesh(id);
    const mode=row.road?-2:row.building?-1:row.animal||row.benthic?wild.motion(id):
      (row.landmark&&!['giantFig','elderTree'].includes(id))||['cactus','lily','duckweed'].includes(id)?0:1;
    const vao=gl.createVertexArray(),instances=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for(let i=0;i<5;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i===4?1:3,gl.FLOAT,false,52,12*i);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    for(let i=5;i<8;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,16*(i-5));
      gl.vertexAttribDivisor(i,1);
    }
    const group={vao,instances,ends,mode,count:0,buffer:new Float32Array(12*64)};
    models.set(id,group);
    return group;
  }
  let lastView;
  function collect(world,heights,frame,W,H,stats,lift){
    for(const g of models.values())g.count=0;
    const {x,y,sx,sy,width}=frame,{w,h}=world;
    stats.seabed=stats.animals=stats.monuments=stats.trees=stats.plants=stats.plantTriangles=stats.batches=0;
    stats.buildings=stats.hiddenPlants=0;stats.hits=[];
    if(sx<=9&&!frame.lots?.occupied)return;
    const first=Math.max(0,Math.floor((-y/sy-2)/8)*8);
    const last=Math.min(h,(H-y)/sy+15);
    // Include crowns crossing the east/west seam, including the staggered
    // last column whose centre is at the next copy's first pixel.
    const wrap=world.c.wrap&&frame.repeat;
    for(let j=wrap?Math.floor((-x-2*sx)/width):0;j<=(wrap?Math.floor((W-x+2*sx)/width):0);j++){
      const left=x+j*width;
      const start=Math.max(0,Math.floor((-left/sx-2)/8)*8),end=Math.min(w,(W-left)/sx+2);
      for(let py=first;py<last;py+=8)for(let px=start;px<end;px+=8){
        const key=py*w+px;
        const lots=frame.lots;
        let patch=sx>9?patches.get(key):null;
        if(sx>9&&!patch){
          patch=atlasPlantPatch(world,heights,ecology,seed,px,py);
          patch=atlasLifePatch(world,heights,lifeSeed,px,py,patch);
          if(patches.size>=512)patches.delete(patches.keys().next().value);
        }else if(patch)patches.delete(key);
        if(lots)for(const p of lots.visible(key)){
          const cx=left+p.x*sx,cy=y+p.y*sy-(p.ground??p.viaduct?.z??p.z)*sx*.68;
          if(cx< -2*sx||cx>W+2*sx||cy< -2*sy||cy>H+3*sx)continue;
          if(p.road){
            for(const segment of lots.roads.segments(p)){
              const group=model('path:'+p.road.surface+segment.style,{road:p.road,style:segment.style});
              const i=group.count++*12;
              if(i===group.buffer.length){
                const next=new Float32Array(i*2);next.set(group.buffer);group.buffer=next;
              }
              group.buffer.set([p.x+j*w+(segment.ox||0),p.y+(segment.oy||0),segment.z,1,segment.angle,segment.length,1,0,segment.rise,segment.width,-8,0],i);
            }
            if(sx>9)stats.hits.push({p,cx,cy});
            continue;
          }
          const asset=atlasCatalogue.get(p.kind);
          if(asset.group&&!atlasModels[p.kind]){loadCulture(asset.group);continue}
          const variant=asset.group?0:p.row?(seed+p.id)&1:p.kind==='hunter-hut'?((seed+Math.imul(p.id,2654435761))>>>0)%3:0;
          const group=model('build:'+p.kind+variant,{building:true,kind:p.kind,variant});
          const i=group.count++*12;
          if(i===group.buffer.length){
            const next=new Float32Array(i*2);next.set(group.buffer);group.buffer=next;
          }
          group.buffer.set([p.x+j*w,p.y,p.z,1,p.angle,p.stretch||1,1,0,lots.joins(p),p.depth,1,p.row?2:p.kind==='hunter-hut'?1.5:.48],i);
          stats.buildings++;
          if(sx>9)stats.hits.push({p,cx,cy});
        }
        if(!patch)continue;
        patches.set(key,patch);
        lots?.observe(key,patch);
        const plants=lots?.occupied?lots.plants(key,patch):patch;
        stats.hiddenPlants+=patch.length-plants.length;
        for(const row of plants){
          if(row.onset>=sx)continue;
          const localX=row.u<px-1?row.u+w:row.u;
          const rise=lift(row.u,row.v);
          const cx=left+localX*sx,cy=y+row.v*sy-(row.z+rise)*sx*.68;
          if(cx< -sx||cx>W+sx||cy< -sy||cy>H+sx*2)continue;
          const group=model(row.id,row),i=12*group.count++;
          if(i===group.buffer.length){
            const next=new Float32Array(i*2);next.set(group.buffer);group.buffer=next;
          }
          const a=group.buffer;
          a[i]=localX+j*w;a[i+1]=row.v;a[i+2]=row.z+rise;a[i+3]=row.size*Math.max(.08,1-rise*.63);
          a[i+4]=row.angle;a[i+5]=row.width;a[i+6]=row.tone;a[i+7]=row.warmth;
          a[i+8]=row.gx;a[i+9]=row.gy;a[i+10]=row.onset;a[i+11]=row.river?-1:row.aquatic?0:row.animal? .44:row.landmark?1.3:row.tree?1:['lily','duckweed','lotus'].includes(row.id)?0:.5;
          if(row.animal)stats.animals++;else if(row.benthic)stats.seabed++;else if(row.landmark)stats.monuments++;else if(row.tree)stats.trees++;else stats.plants++;
        }
      }
    }
    stats.species={};
    for(const [id,g] of models)if(g.count)stats.species[id]=g.count;
    stats.cachedPatches=patches.size;
  }
  function draw(world,heights,frame,W,H,stats,lift){
    const {x,y,sx,sy,repeat}=frame;
    const lod=sx>58?2:sx>29?1:0;
    // With a stationary camera only time changes. Instance buffers already
    // contain the projected set, so keep them across idle animation ticks.
    const reuse=lastView&&lastView.assets===cultureVersion&&lastView.revision===frame.lots?.revision&&lastView.x===x&&lastView.y===y&&lastView.sx===sx&&
      lastView.W===W&&lastView.H===H&&lastView.repeat===repeat;
    if(!reuse){
      const counts={};
      collect(world,heights,frame,W,H,counts,lift);
      lastView={x,y,sx,W,H,repeat,counts,assets:cultureVersion,revision:frame.lots?.revision};
    }
    Object.assign(stats,lastView.counts);
    stats.reusedInstances=!!reuse;
    gl.useProgram(program);
    gl.uniform1f(seconds,frame.seconds||0);
    gl.uniform4f(view,x,y,sx,sy);gl.uniform3f(screen,W,H,world.h);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    gl.depthMask(false);gl.uniform1i(shadow,1);
    for(const g of models.values())if(g.count){
      gl.uniform1i(motion,g.mode);gl.bindVertexArray(g.vao);
      if(!reuse){
        gl.bindBuffer(gl.ARRAY_BUFFER,g.instances);
        gl.bufferData(gl.ARRAY_BUFFER,g.buffer,gl.STREAM_DRAW,0,g.count*12);
      }
      gl.drawArraysInstanced(gl.TRIANGLE_FAN,0,10,g.count);
    }
    gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1i(shadow,0);
    for(const g of models.values())if(g.count){
      gl.uniform1i(motion,g.mode);gl.bindVertexArray(g.vao);
      gl.drawArraysInstanced(gl.TRIANGLES,0,g.ends[lod],g.count);
      stats.plantTriangles+=g.count*(8+g.ends[lod]/3);stats.batches+=2;
    }
    gl.bindVertexArray(null);
    stats.cachedPatches=patches.size;
  }
  return {draw,reset(world){lastView=null;patches.clear();seed=hash(world.c.seed+'|forest');lifeSeed=hash(world.c.seed+'|wildlife')}};
}
if(typeof module!=='undefined')module.exports={atlasPlantPatch,atlasPlantMesh,atlasGround};
