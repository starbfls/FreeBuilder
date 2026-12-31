const monuments=new Set(['iceFangs','windArch','elderTree','giantFig','graniteTor']);
const wild=typeof atlasWildlife==='undefined'?require('./atlas-wildlife.js'):atlasWildlife;
// Derive occupants only for cached 8x8 patches. Never advance the flora RNG.
function atlasLifePatch(world,heights,seed,x0,y0,plants){
  const {w,h,c,water}=world;
  const ground=typeof atlasGround==='function'?atlasGround:require('./atlas-forest.js').atlasGround;
  const hydro=(typeof atlasWaters==='function'?atlasWaters:require('./atlas-hydro.js'))(world);
  const occupied=new Set(),rows=[];
  for(let y=y0;y<Math.min(y0+8,h);y++)for(let x=x0;x<Math.min(x0+8,w);x++){
    const i=y*w+x,lake=water.kind[i]===2;
    let state=(seed^Math.imul(i+1,0x9e3779b1))>>>0;
    function roll(){
      state=(state+0x6d2b79f5)|0;
      let a=Math.imul(state^(state>>>15),1|state);
      a^=a+Math.imul(a^(a>>>7),61|a);
      return ((a^(a>>>14))>>>0)/4294967296;
    }
    const chance=roll();
    if(chance>.15)continue;
    if(water.kind[i]===1&&chance<.124&&world.temperature[i]>10&&!world.features.kind[i]){
      const cx=x+.5+(y&1)*.5,cy=y+.5;
      const a=hydro.channel(cx,cy);
      if(!a||a.falls||a.branch||a.width<.174)continue;
      const room=Math.min(.485-Math.hypot(a.x-cx,a.y-cy),a.width*.5-.035);
      if(room<.068)continue;
      const id=a.width<.33?'duck':world.temperature[i]>205&&roll()<.24?'croc':roll()<.5?'otter':'swan';
      const size=Math.min(.68+roll()*.24,(room-.028)/(id==='duck'? .18:.31));
      const u=c.wrap?(a.x+w)%w:a.x,v=a.y;
      if(u<0||u>=w||v<0||v>=h)continue;
      const {z,gx,gy}=ground(world,heights,u,v);
      if(Math.abs(gx)+Math.abs(gy)>.074)continue;
      rows.push({id,i,u,v,z,gx,gy,animal:true,aquatic:true,river:true,size,onset:32+roll()*9,
        angle:a.angle,width:1,tone:.89+roll()*.18,warmth:(roll()-.5)*.11});
      occupied.add(i);
      continue;
    }
    const id=wild.choose(world,i,x,y,chance,roll);
    if(!id)continue;
    const landmark=monuments.has(id)||wild.sites.has(id),benthic=wild.seabed.has(id),animal=!landmark&&!benthic;
    const aquatic=lake||world.elevation[i]<=0;
    const count=animal?wild.count(id,roll):1;
    const angle=['iceGate','hoodoo','windPine','nurseLog','windArch'].includes(id)?(roll()-.5)*1.45:roll()*Math.PI*2;
    const phase=roll()*Math.PI*2;
    const grouped=count>1;
    const factor=id==='whale'?1.1:wild.small.has(id)? .72:1;
    for(let n=0;n<count;n++){
      const radius=grouped?(count===2? .162:.212):0;
      const arc=count===2?angle+Math.PI*(.5+n):phase+n*Math.PI*2/count;
      let u=x+.5+(y&1)*.5+Math.cos(arc)*radius;
      const v=y+.5+Math.sin(arc)*radius;
      if(u>=w){if(!c.wrap)continue;u-=w}
      if(!aquatic&&(hydro.channel(u,v)?.edge??1)<(landmark? .32:.17))continue;
      const {z,gx,gy}=ground(world,heights,u,v);
      if(Math.abs(gx)+Math.abs(gy)>(aquatic? .032:animal? .22:.49))continue;
      // Worst case is the lateral sweep of antlers when grazing, plus
      // the orbit of a swimmer. Keep a margin even at maximum body width.
      const scale=grouped?(count===2? .80:.66):1;
      const size=animal?factor*scale*(n? .72+roll()*.24:.88+roll()*.11):.78+roll()*.32;
      rows.push({id,i,u,v,z,gx,gy,animal,landmark,benthic,aquatic,size,onset:(landmark?10:animal?22:27)+roll()*8,
        angle:angle+(grouped?(roll()-.5)*.8:0),width:animal? .93+.1*roll():1,
        tone:.89+roll()*.18,warmth:(roll()-.5)*.11});
      occupied.add(i);
    }
  }

  return plants.filter(p=>{
    const y=Math.floor(p.v),x=(Math.floor(p.u-(y&1)*.5)+w)%w;
    if(occupied.has(y*w+x))return false;
    const bank=hydro.channel(p.u,p.v);
    return !bank||bank.edge>(p.tree? .065:.018)||['lily','lotus','duckweed'].includes(p.id);
  }).concat(rows);
}

// Reuse the instanced plant vertex format. Integer multiples of four encode
// articulated parts independently of the three detail levels.
function atlasLifeMesh(id){
  const out=[],ends=[],tau=Math.PI*2;
  let lod=0,part=0;
  function tri(a,b,c,tint,anchor){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];
    const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x,len=Math.hypot(nx,ny,nz)||1;
    for(const p of [a,b,c])out.push(...p,...anchor,nx/len,ny/len,nz/len,(tint>>16)/255,(tint>>8&255)/255,(tint&255)/255,lod+4*part);
  }
  function oval(x,y,z,a,b,c,color,n=7){
    const o=[x,y,z];
    const ring=(j,s)=>[x+a*.84*Math.cos(tau*j/n),y+b*s*.5,z+c*.84*Math.sin(tau*j/n)];
    for(let j=0;j<n;j++){
      const p=ring(j,-1),q=ring(j+1,-1),r=ring(j,1),t=ring(j+1,1);
      tri(p,r,q,color,o);tri(q,r,t,color,o);
      tri(r,[x,y+b,z],t,color,o);tri(q,[x,y-b,z],p,color,o);
    }
  }
  function stem(a,b,r,s,color,n=6){
    const [x,y,z]=b.map((v,k)=>v-a[k]),d=Math.hypot(x,y,z)||1,l=Math.hypot(x,y);
    const u=l?[y/l,-x/l,0]:[1,0,0],v=[-z*u[1]/d,z*u[0]/d,(x*u[1]-y*u[0])/d];
    const p=(o,r,j)=>o.map((m,k)=>m+r*(u[k]*Math.cos(tau*j/n)+v[k]*Math.sin(tau*j/n)));
    for(let j=0;j<n;j++){
      const f=p(a,r,j),g=p(a,r,j+1),h=p(b,s,j),k=p(b,s,j+1);
      tri(f,g,h,color,a);tri(g,k,h,color,a);tri(h,k,b,color,a);
    }
  }
  const ivory=0xfff4db,black=0x302a29,horn=0x704831;
  function animal(){
    const bird=id==='swan'||id==='heron',tall=id==='heron',bull=id==='elephant';
    const fox=id==='fox'||id==='snowFox',hare=id==='hare',low=fox||hare;
    const fur=({fox:0xd06830,snowFox:0xe9eff5,hare:0xc9ae91,elephant:0x918686,
      ibex:0x93755a,oryx:0xe6d4ad,stag:0xb76f39,gazelle:0xd8a05b,heron:0xb6ccda})[id]||ivory;
    const y=bird?(tall? .18:.044):bull? .168:low? .085:.158;
    const x=hare? .065:bull? .143:fox? .116:.137;
    const head=bird?y+.176:low?y+.062:bull? .203:.282;
    if(!lod){
      oval(0,y,0,hare? .085:bull? .166:.131,bull? .115:low? .064:.078,bull? .098:.067,fur,9);
      if(id!=='swan')for(const s of [-1,1])for(const a of [-1,1]){
        if(bird&&a<0)continue;
        const t=[bird?-.014:a*x*.58,y-.013,s*(bull? .057:.031)];
        stem(t,[t[0]+s*.012,-.008,t[2]],bird? .007:bull? .036:.021,bird? .004:bull? .029:.011,bird?black:fur);
      }
      part=1;
      const joint=[x*.59,y,0],bend=[x*.48,y+(head-y)*.57,0];
      if(bird){stem(joint,bend,.03,.019,ivory);stem(bend,[x,head,0],.019,.017,ivory)}
      else stem(joint,[x,head,0],bull? .081:.052,bull? .06:.03,fur);
      oval(x,head,0,bird? .042:bull? .083:.057,bird? .032:bull? .074:.047,bull? .07:.043,bird?ivory:fur);
    }
    if(lod===1){
      part=1;
      if(bird)stem([x+.027,head,0],[x+.105,head-.012,0],.016,.002,0xec992d);
      else if(bull){
        stem([.2,.2,0],[.235,.078,0],.03,.016,fur);
        stem([.235,.078,0],[.27,.09,0],.016,.009,fur);
      }else oval(x+.041,head-.015,0,.042,.024,.027,ivory);
      for(const s of [-1,1]){
        if(bird){part=0;oval(-.024,y+.014,s*.048,.109,.058,.032,tall?0x728692:0xf9fcff);continue}
        if(bull)oval(.128,.218,s*.07,.062,.084,.024,0x736766);
        else stem([x-.017,head+.02,s*.024],[x-.048,head+(hare? .14:.08),s*.053],.023,.004,fur);
        if(['stag','ibex','gazelle','oryx'].includes(id)){
          const tip=[x-.058,head+.157,s*.064],base=[x-.01,head+.03,s*.017];
          stem(base,tip,id==='ibex'? .019:.01,.002,horn);
          if(id==='stag')for(const j of [1,2])stem([x-.01-.012*j,head+.03+.032*j,s*(.017+.012*j)],[x+.038,head+.07+.039*j,s*.061],.007,.001,horn,4);
        }
      }
      part=2;
      if(fox){
        stem([-.077,y,0],[-.196,y+.024,0],.025,.044,fur);
        stem([-.196,y+.024,0],[-.26,y+.072,0],.044,.006,ivory);
      }else if(!bird)oval(hare?-.074:-.124,y+.02,0,.026,.031,.023,ivory);
    }
    if(lod===2){
      if(id==='swan'){
        part=3;
        for(const s of [-1,1])for(let j=0;j<8;j++){
          const p=t=>[.105-.036*t,.007,s*(.064+.017*t-.00083*t*t)];
          stem(p(j),p(j+1),.005,.003,0xa7e0dc,3);
        }
      }
      part=1;
      for(const s of [-1,1]){
        oval(x+(bull? .054:.024),head+.009,s*(bird? .035:bull? .047:.033),.009,.01,.009,black,5);
        if(bull)stem([.185,.18,s*.033],[.267,.149,s*.041],.012,.002,ivory);
      }
      if(!bird&&!bull)oval(x+.078,head-.011,0,.012,.013,.017,black);
      part=0;
      if(id==='stag')for(const s of [-1,1])for(let j=0;j<5;j++)oval(-.084+j*.028,y+.028+(j%2)*.012,s*.049,.008,.008,.008,ivory,4);
    }
    part=0;
  }
  function elderTree(){
    // Blend lighting across the crown, retaining sharper folds at leaf tips.
    function foliage(a,b,c,tint,anchor,center){
      for(const p of [a,b,c]){
        const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];
        const len=Math.hypot(x,y,z)||1;
        out.push(...p,...anchor,x/len,y/len,z/len,(tint>>16)/255,(tint>>8&255)/255,(tint&255)/255,lod);
      }
    }
    const wood=0x63442e,base=[0,-.12,0],knee=[-.032,.23,.015],fork=[.032,.46,-.026];
    const offset=(p,a,r,h)=>[p[0]+r*Math.cos(a),p[1]+h,p[2]+r*Math.sin(a)];
    if(!lod){
      stem(base,knee,.147,.096,wood,9);
      stem(knee,fork,.098,.077,wood,8);
    }
    for(let j=0;j<10;j++){
      const a=j*2.4,r=.115+.23*Math.sqrt(j/9),y=.898-.66*r+.071*Math.sin(j*4.4);
      const head=offset([0,0,0],a,r,y);
      const joint=offset(fork,a-.31,r*.58,(y-fork[1])*.38);
      if(!lod){
        stem(fork,joint,.048,.032,wood,5);
        stem(joint,head,.033,.011,wood,5);
      }
      if(lod===1){
        const root=offset(base,a,.16,.17);
        stem(knee,root,.055,.036,wood,5);
        stem(root,offset(root,a+.26,.16,-.095),.037,.008,wood,4);
      }
      // Split each limb into staggered, overlapping fans. Keep the lightest
      // foliage on the outer shoots and a darker skirt below the branch.
      for(let k=0;k<4;k++){
        const d=a+k*2.39,bias=Math.sin(7.13*j+4.33*k);
        const p=k?offset(head,d,.121+.019*bias,.056*bias):head;
        const size=k ? .105+.014*bias:.16;
        const tint=(j+k)%3;
        const shade=[0x516e31,0x597733,0x648039][tint];
        const mid=[0x809739,0x97a543,0x788f36][tint];
        const sun=[0xb2bd55,0xa0b34a,0x9cad44][tint];
        if(lod===1&&k)stem(head,p,.012,.004,wood,3);
        const apex=offset(p,d,.19*size,size*.79),low=offset(p,d+.7,.13*size,-size*.58);
        const rim=i=>offset(p,d+i*tau/7,size*(.87+.16*Math.cos(i*4.3+d)),size*.19*Math.sin(i*3.1+d));
        for(let i=0;i<7;i++){
          const u=rim(i),v=rim((i+1)%7);
          if(lod===(k?1:0)){
            foliage(low,u,v,shade,p,p);
            foliage(u,apex,v,mid,p,p);
          }
          if(lod!==2)continue;
          const angle=d+(i+.5)*tau/7,f=Math.sin(i*7.9+d);
          const edge=offset(p,angle,size*(1.09+.18*f),size*(.32*f-.14));
          const crest=offset(p,angle+.19,size*.63,size*(.57+.15*f));
          const shoot=offset(crest,angle-.44,size*.41,size*(.16+.15*f));
          foliage(u,edge,crest,mid,u,p);
          foliage(crest,edge,v,mid,u,p);
          foliage(u,crest,apex,mid,u,p);
          foliage(crest,v,shoot,mid,u,p);
          foliage(crest,shoot,u,mid,u,p);
          for(const s of [-1,1]){
            const bud=offset(crest,angle+s*.94,.028,.018+.013*f);
            const blade=offset(bud,angle+s*.61,.023,.011*f);
            const lip=offset(bud,angle+s*2.15,.016,-.009);
            tri(crest,lip,bud,mid,crest);
            tri(lip,blade,bud,sun,crest);
          }
          const leaf=offset(edge,angle+.45,size*.23,-size*.23);
          tri(edge,leaf,v,mid,u);
        }
      }
    }
  }
  function monument(){
    const ice=id==='iceFangs',arch=id==='windArch',tree=id==='giantFig';
    if(tree){
      const wood=0x926041;
      if(!lod)stem([0,-.16,0],[.025,.61,0],.193,.119,wood,10);
      for(let j=0;j<9;j++){
        const a=j*2.4,r=.21+.14*Math.sin(j*3.74),x=r*Math.cos(a),z=r*Math.sin(a),y=.88-r*.6+.09*Math.sin(j*5);
        const tip=[x,y,z],leaf=[0x496a32,0x829342,0x617b34][j%3];
        if(!lod){
          stem([.02,.37,0],tip,.06,.021,wood);
          oval(x,y,z,.221,.164,.204,leaf);
        }else if(lod===1){
          stem([x,y,z],[x*.86,-.096,z*.91],.023,.012,wood,5);
          stem([x+.065,y,z],[x+.059,.19+.12*Math.sin(a),z],.009,.004,wood,4);
          stem([0,.22,0],[.32*Math.cos(a),-.08,.32*Math.sin(a)],.064,.014,wood);
          oval(x*.93,y+.093,z,.156,.095,.15,j%2?0xa9b54b:0x93a347);
        }else for(let k=0;k<4;k++)oval(x+.153*Math.cos(k*1.6),y+.074,z+.15*Math.sin(k*1.6),.089,.065,.09,leaf,5);
      }
    }else if(arch){
      // Horizontal bedding continues through the lintel and both eroded piers.
      const beds=[0xb55a31,0xc96a39,0xd8834b,0xc46b3c,0xcf7943,0xe29a62,0xc87848,0xe09b60];
      for(const s of [-1,1]){
        function rim(j,k){
          const a=k*tau/10,rough=.014*Math.sin(k*7.7+s*1.35+j*.59);
          const r=[.188,.161,.132,.117,.127,.148,.152,.106][j]+rough;
          const x=s*[.297,.309,.32,.294,.258,.203,.171,.153][j];
          return [x+r*Math.cos(a)*(1+s*.093),[-.158,.048,.118,.251,.323,.394,.477,.539][j]+.012*Math.sin(a)+x*.086,
            s*.034+(r+.025)*Math.sin(a)];
        }
        if(!lod)for(let j=0;j<7;j++)for(let k=0;k<10;k++){
          const a=rim(j,k),b=rim(j,k+1),c=rim(j+1,k),d=rim(j+1,k+1);
          tri(a,c,b,beds[j],a);tri(b,c,d,beds[j],a);
          if(j===6)tri(c,[s*.14,.55+s*.019,s*.034],d,beds[7],c);
        }
        if(lod===1)for(const j of [1,4,6]){
          const [x,y,z]=rim(j,2);
          oval(x-.036,y,z-.145,.164,.022,.184,beds[j+1],9);
        }
        if(lod===2)for(let j=0;j<9;j++)oval(s*(.19+j*.034),.013,.177*Math.cos(j*2.4),.065,.047,.061,beds[j%5]);
      }
      if(!lod){
        oval(.017,.441,.002,.327,.105,.174,0xcc7440,10);
        oval(-.033,.509,.014,.276,.061,.14,0xe19458,10);
      }
    }else for(let j=0;j<7;j++){
      const a=j*2.4,x=j? .261*Math.cos(a):0,z=j? .261*Math.sin(a):0;
      const top=(j? .26+.22*Math.sin(j*6.92):.62)*(ice?1.38:1);
      const palette=ice?[0xa5dfec,0x76b8ce,0xe4fdff]:[0x8e8477,0x776b62,0xaba493];
      if(ice){
        const foot=[x,-.082,z],rim=[x*1.14,top*.69,z*1.14];
        const tip=[x*1.52+.067,top,z*1.36];
        if(!lod){
          stem(foot,rim,.162,.117,palette[j%3],5);
          stem(rim,tip,.117,.052,palette[(j+1)%3],5);
        }else if(lod===1){
          stem(tip,[tip[0]-.028,top+.036,tip[2]],.056,.017,0xefffff,5);
          stem([x,-.02,z],[x*1.39,.128,z*1.4],.116,.047,0xc0e1e9,5);
        }else stem([x+.068,.026,z],[rim[0]+.077,rim[1],rim[2]],.034,.009,0xcaf2ff,4);
        continue;
      }
      if(!lod)stem([x,-.15,z],[x*1.27,top,z*.89],.154,.096,palette[j%3],7);
      if(lod===1)oval(x*1.27,top,z*.89,.121,.047,.118,0x929054);
      if(lod===2)oval(x*1.45,.036,z*1.42,.09,.11,.077,palette[(j+1)%3]);
    }
  }
  const make=typeof atlasFaunaModel==='function'?atlasFaunaModel:require('./atlas-fauna.js');
  const site=typeof atlasWildSite==='function'?atlasWildSite:require('./atlas-sites.js');
  for(;lod<3;lod++){
    if(id==='elderTree')elderTree();
    else if(wild.sites.has(id))site(id,lod,oval,stem);
    else if(monuments.has(id))monument();
    else if(wild.names[id]||wild.seabed.has(id))make(id,lod,oval,stem,p=>{part=p});
    else animal();
    ends.push(out.length/13);
  }
  return {vertices:new Float32Array(out),ends};
}
if(typeof module!=='undefined')module.exports={atlasLifeMesh,atlasLifePatch};

