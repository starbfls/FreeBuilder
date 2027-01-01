// The saved feature mask stays authoritative. Index only occupied patches,
// then build a continuous relief function for the visible part of each site.
function atlasSculpt(world,heights,seed){
  const {w,h,c,features:{kind},water,elevation,ecology}=world;
  const patches=new Map(),sites=[],visited=new Uint8Array(kind.length);
  const axis=typeof atlasRiverAxis==='function'?atlasRiverAxis:require('./atlas-rivers.js');
  const hash=typeof core==='undefined'?require('./atlas-core.js').hash:core.hash;
  const river=axis(world,hash(c.seed+'|meander'));
  const wrap=x=>c.wrap?(x%w+w)%w:x;
  const X=i=>i%w+.5+(((i/w)|0)&1)*.5,Y=i=>Math.floor(i/w)+.5;
  const delta=x=>c.wrap?x-w*Math.round(x/w):x;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
  function rand(i){
    let k=Math.imul(seed^i,0x45d9f3b);
    k=Math.imul(k^(k>>>16),0x45d9f3b);
    return ((k^(k>>>16))>>>0)/4294967296;
  }
  // Periodic value noise. All octaves have integral periods at the meridian.
  function grain(x,y,frequency){
    const u=x*frequency,v=y*frequency,a=Math.floor(u),b=Math.floor(v);
    const s=smooth(0,1,u-a),t=smooth(0,1,v-b);
    const span=w*frequency,i=(a+span)%span,j=(i+1)%span;
    const k=b*span,l=k+span;
    return 2*((1-t)*(rand(i+k)*(1-s)+rand(j+k)*s)+t*(rand(i+l)*(1-s)+rand(j+l)*s))-1;
  }
  function at(x,y){
    const row=Math.floor(y);
    if(row<0||row>=h)return -1;
    const col=wrap(Math.floor(x-(row&1)*.5));
    return col<0||col>=w?-1:row*w+col;
  }
  function stamp(type,i,x,y,rise,r,dx=0,dy=0){
    const rad=r+Math.max(Math.abs(dx),Math.abs(dy))+.02;
    const left=Math.floor((x-rad)/4)*4,right=Math.floor((x+rad)/4)*4;
    const top=Math.max(0,Math.floor((y-rad)/4)*4),bottom=Math.min(h-4,Math.floor((y+rad)/4)*4);
    for(let b=top;b<=bottom;b+=4)for(let a=left;a<=right;a+=4){
      const u=wrap(a);
      if(u<0||u>=w)continue;
      const key=b*w+u;
      let patch=patches.get(key);
      if(!patch)patches.set(key,patch={x:u,y:b,forms:[],desert:false});
      if(type===9)patch.desert=true;
      else patch.forms.push({type,x:x+u-a,y,rise,r,dx,dy,phase:rand(i+311)*6.283});
    }
  }
  function volcano(first,type){
    const queue=[first];visited[first]=1;
    let peak=first;
    for(let n=0;n<queue.length;n++){
      const i=queue[n],x=X(i),y=Y(i);
      if(elevation[i]>elevation[peak])peak=i;
      for(let d=-1;d<=1;d++)for(const s of [-1,1]){
        const j=at(x+s*(d ? .5:1),y+d);
        if(kind[j]===type&&!visited[j]){visited[j]=1;queue.push(j)}
      }
    }
    const r=Math.max(1.13,Math.sqrt(queue.length/Math.PI)*1.12);
    stamp(type,peak,X(peak),Y(peak),Math.min(3.2,1.12+r*.39),r);
    sites.push({type,i:peak,r});
  }
  const banks=new Set();
  for(let i=0;i<kind.length;i++){
    const type=kind[i];
    if(!type){
      if(ecology.biome[i]===4)stamp(9,i,X(i),Y(i),0,1.5);
      continue;
    }
    if(type<3){if(!visited[i])volcano(i,type);continue}
    const x=X(i),y=Y(i),v=rand(i),q=rand(~i);
    if(type===3){
      if(v<.52)stamp(type,i,x+.59*(q-.5),y+.58*(rand(i+91)-.5),.96+v*3.94,.69+.63*q);
    }else if(type===4||type===5){
      const j=water.to[i];
      if(type===4&&!water.kind[i])continue;
      const linked=j>=0&&(kind[j]===type||type===4&&water.kind[j]);
      if(type===4){
        const u=river.x(i),v=river.y(i);
        stamp(type,i,u,v,1.26,2.38,linked?delta(river.x(j)-u):0,linked?river.y(j)-v:0);
      }else stamp(type,i,x,y,.49,1.04,linked?delta(X(j)-x):0,linked?Y(j)-y:0);
    }else if(type===6){
      // Lift only adjoining shores, never put a ridge across the shipping channel.
      for(let d=-2;d<=2;d++)for(let a=-2;a<=2;a++){
        const j=at(x+a,y+d);
        if(j<0||banks.has(j)||elevation[j]<=0||water.kind[j]||kind[j])continue;
        banks.add(j);
        stamp(type,j,X(j),Y(j),1.1+rand(j)*1.58,1.33);
      }
    }else{
      stamp(type,i,x,y,type===7 ? .19+q*.21:.22+q*.19,type===7 ? .79:1.04);
    }
  }

  const groundHeight=typeof atlasGround==='function'?atlasGround:require('./atlas-forest.js').atlasGround;
  function base(x,y){return groundHeight(world,heights,x,y).z}
  function field(x,y,mode){
    const row=Math.floor(y-.5),t=y-.5-row;
    function line(b){
      b=Math.max(0,Math.min(h-1,b));
      const u=x-.5-(b&1)*.5,j=Math.floor(u);
      function get(a){
        const i=b*w+Math.min(w-1,Math.max(0,wrap(a)));
        if(mode===9)return +(ecology.biome[i]===4);
        return +(elevation[i]>0&&water.kind[i]!==2);
      }
      return get(j)*(1-u+j)+get(j+1)*(u-j);
    }
    return line(row)*(1-t)+line(row+1)*t;
  }
  // Rasterise each analytic footprint only inside its bounds. The winner
  // is the tallest surface, so adjoining spires have a shared foot.
  function build(patch,n){
    const stride=n+1,count=stride*stride,step=4/n;
    const rise=new Float32Array(count),shade=new Uint8Array(count*4);
    const put=(k,h,r,g,b,alpha=1)=>{
      if(h<=rise[k])return;
      rise[k]=h;
      shade[k*4]=Math.min(255,r);shade[k*4+1]=Math.min(255,g);shade[k*4+2]=Math.min(255,b);
      shade[k*4+3]=255*clamp(alpha);
    };
    if(patch.desert)for(let j=0;j<=n;j++)for(let a=0;a<=n;a++){
      const x=patch.x+a*step,y=patch.y+j*step,area=field(x,y,9);
      if(!area)continue;
      const bend=Math.sin(x*.785398+y*.51)+.43*Math.sin(x*1.374447-y*1.12);
      const phase=2.35619449*x+y*1.89+2.13*bend+.18*Math.sin(x*3.14159265+y*2.5);
      const ridge=.5+.5*Math.sin(phase+.54*Math.cos(phase));
      const crest=1-Math.sqrt(Math.max(0,1-ridge));
      const h=area*area*(.24+.085*Math.sin(x*.58904862-y*.42))*(.12+crest);
      put(j*stride+a,h,230+23*crest,179+35*crest,111+34*crest,.42*area);
    }
    let valley;
    for(const f of patch.forms){
      const {x,y,r,dx,dy,type,phase}=f;
      const l=Math.max(0,Math.ceil((x+Math.min(0,dx)-r-patch.x)/step));
      const t=Math.max(0,Math.ceil((y+Math.min(0,dy)-r-patch.y)/step));
      const right=Math.min(n,Math.floor((x+Math.max(0,dx)+r-patch.x)/step));
      const bottom=Math.min(n,Math.floor((y+Math.max(0,dy)+r-patch.y)/step));
      for(let j=t;j<=bottom;j++)for(let a=l;a<=right;a++){
        const k=j*stride+a,u=patch.x+a*step,v=patch.y+j*step;
        const along=clamp(((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy||1));
        const sx=u-x-dx*along,sy=v-y-dy*along;
        const d=Math.sqrt(sx*sx+sy*sy)/r;
        if(d>=1)continue;
        if(type===4){
          valley??=new Float32Array(count).fill(1);
          valley[k]=Math.min(valley[k],d);
          continue;
        }
        const px=wrap(u);
        const noise=grain(px,v,2),grit=grain(px,v,6);
        const fade=1-smooth(.68,1,d);
        const land=field(u,v,0);
        const edge=type>=7?1-smooth(.15,.55,land):smooth(.43,.88,land);
        if(edge<=0)continue;
        const z=fade*edge*f.rise;
        if(type<=2){
          const angle=Math.atan2(sy,sx);
          const flute=Math.sin(angle*12+noise)+.46*Math.cos(angle*23+phase);
          const dist=d*(1+.072*noise+.027*flute);
          const wall=smooth(.11,.285,dist),flank=Math.pow(clamp((1-dist)/.715),1.76);
          const rim=wall*flank;
          const h=z*(.051+rim*(1+.044*flute+.029*grit+.035*noise));
          const hot=(1-smooth(.09,.195,dist))*(type===1 ? .58:1);
          const ash=89+flute*12+noise*14+grit*7;
          const frost=type===2?0:clamp((base(u,v)-5.8)*.35+.32*noise)*smooth(.27,.44,d);
          const green=type===2?smooth(.47,.87,d+.08*noise):0;
          put(k,h,ash+hot*147+frost*122,ash*.87-hot*16+frost*138+green*41,ash*.82-hot*39+frost*151,.93*fade);
        }else if(type===3){
          const radius=d+.086*noise+.038*grit+.055*Math.cos(phase+Math.atan2(sy,sx)*3);
          const cap=1-smooth(.18+.069*Math.sin(phase),.62,radius);
          const h=z*(.31*(1-d)+cap*(.68+.037*noise)+.042*(1+grit));
          const green=smooth(.56,.89,cap)+smooth(.58,.88,d)*.78;
          const c=161+noise*19+grit*16;
          put(k,h,c-78*green,c+4-47*green,c-8-83*green,.94*fade);
        }else if(type===5){
          const crack=Math.abs(grain(px+noise*.085,v,3)+.21*grit);
          const ice=smooth(.012,.205,crack);
          const h=z*(1-d*d)*(.67+.17*ice+.12*noise+.039*grit);
          put(k,h,82+126*ice+noise*24,164+67*ice,210+35*ice,.98*fade);
        }else if(type===6){
          const cliff=smooth(.43,.71,land+.074*noise);
          const h=z*(.48+.5*cliff)*(1-.48*d+.09*noise+.037*grit);
          const snow=smooth(.76,1,h/f.rise+noise*.15);
          const stone=102+21*noise+grit*14;
          put(k,h,stone+124*snow,stone+12+118*snow,stone+23+113*snow,.94*fade*smooth(.42,.64,land));
        }else{
          // Submerged shelves, irregular knolls and pale sand on the highest rims.
          const grainFine=grain(px,v,11);
          const cluster=grain(px+.093*noise,v+.074*grit,4);
          const heads=smooth(.03,.54,cluster+.28*noise+.19*grainFine);
          const lumps=clamp(.43+.49*noise+.18*grit);
          const h=z*(1-d*d)*(.24+.62*lumps+.49*heads+.11*grainFine);
          const sand=type===8?smooth(.128,.25,h):0;
          const coral=type===7?smooth(.38,.93,heads+.18*lumps):0;
          const fleck=grainFine*16+heads*9;
          put(k,h,39+184*sand+159*coral+fleck,157+55*sand-46*coral+fleck,156+16*sand-64*coral+fleck,.93*fade);
        }
      }
    }
    if(valley)for(let k=0;k<count;k++){
      const d=valley[k];
      if(d>=1)continue;
      const u=patch.x+(k%stride)*step,v=patch.y+Math.floor(k/stride)*step;
      const noise=grain(u,v,1),grit=grain(u,v,4);
      const fade=1-smooth(.52,1,d);
      const band=smooth(.121,.43,d+noise*.047+grit*.014);
      const shelf=band*4.6;
      const ledges=(Math.floor(shelf)+smooth(.24,.56,shelf%1))/4.6;
      const h=fade*smooth(.48,.91,field(u,v,0))*(.16*ledges+.84*band)*(1.26+.26*noise+.067*grit);
      // Narrow strata alias on a coarse grid. Shade bands per fragment instead.
      const stripe=noise*9+grit*7;
      put(k,h,184+stripe,86+stripe+31*band,54+stripe*.68+14*band,.97*fade*smooth(.09,.24,d+noise*.047+grit*.014)*smooth(.46,.69,field(u,v,0)));
    }
    return {rise,shade};
  }
  return {patches,sites,build,base};
}
if(typeof module!=='undefined')module.exports=atlasSculpt;

// Separate, sparse relief pass. New vertices start on their parent edges.
// Both sides of a patch boundary use the same world coordinates and LOD.
function atlasLandmarks(gl,world,heights,seed){
  const sculpt=atlasSculpt(world,heights,seed),cache=new Map();
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    layout(location=0) in vec4 site;
    layout(location=1) in vec4 color;
    layout(location=2) in vec4 parent;
    layout(location=3) in float previous;
    ${atlasProjectionShader}
    ${atlasSunVertex}
    uniform vec4 view;
    uniform vec3 screen;
    uniform float morph,baseX;
    out vec3 surface;
    out vec4 paint;
    void main(){
      float up=mix(previous,site.w,morph);
      float height=site.z+up+.002;
      gl_Position=projectScene(site.xy,height,view.xy,screen.xy,view.z);
      sunCoord=fromSun(site.xy+vec2((view.x-baseX)/view.z,0.),height);
      surface=vec3(site.x,height,site.y*.866);
      paint=mix(parent,color,morph);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    ${atlasSunFragment}
    uniform sampler2D rockGrain;
    in vec3 surface;
    in vec4 paint;
    out vec4 result;
    void main(){
      if(paint.a<.004)discard;
      // Interpolate coverage and premultiplied pigments together at the shore.
      vec3 pigment=paint.rgb/paint.a;
      vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
      float sunlight=dot(n,normalize(vec3(-.73,1.,.416)));
      vec2 uv=surface.xz+surface.y*vec2(.31,.77);
      vec4 texel=texture(rockGrain,uv*.5);
      float vein=1.-smoothstep(.012,.116,texel.a);
      float detail=.124*(texel.g-.5)-.048*vein;
      float red=smoothstep(.19,.32,pigment.r-pigment.g)*smoothstep(.13,.5,pigment.r);
      float beds=surface.y*36.+sin(surface.x*1.57+surface.z*1.36)+texel.r;
      float layers=cos(beds)*(1.-smoothstep(.85,3.14,fwidth(beds)));
      float light=clamp(.887+.148*sunlight+detail+red*.093*layers,.57,1.13);
      result=vec4(skyShade(pigment*light*vec3(1.04,1.018,1.),shelter()),paint.a);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const loc=k=>gl.getUniformLocation(program,k);
  gl.useProgram(program);gl.uniform1i(loc('rockGrain'),3);
  const view=loc('view'),screen=loc('screen'),morph=loc('morph');
  const vao=gl.createVertexArray();
  const visible=new Map();
  let n=0,blend=0;
  function free(g){
    gl.deleteBuffer(g.vertices);gl.deleteBuffer(g.indices);
  }
  function compile(patch){
    const {rise,shade}=sculpt.build(patch,n);
    const stride=n+1,points=new Float32Array(stride*stride*13);
    const cells=new Uint16Array(n*n*6);
    let at=0;
    // Bake low-frequency lighting into vertices; only a small facet component
    // remains per fragment so ridges do not reveal the index-buffer diagonals.
    const tint=new Float32Array(rise.length);
    for(let i=0;i<rise.length;i++){
      if(!rise[i])continue;
      const a=i%stride,b=(i/stride)|0;
      const dx=(rise[i-Number(a>0)]-rise[i+Number(a<n)])*n/(a&&a<n?8:4);
      const dz=(rise[i-stride*Number(b>0)]-rise[i+stride*Number(b<n)])*n/(b&&b<n?6.928:3.464);
      tint[i]=.79+.34*(.82-.57*dx-.38*dz)/Math.sqrt(1+dx*dx+dz*dz);
    }
    function pigment(i,j){
      const alpha=shade[i*4+3]/255;
      return j===3?alpha:shade[i*4+j]*tint[i]*alpha/255;
    }
    for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){
      const i=b*stride+a,o=i*13;
      const u=patch.x+a*4/n,v=patch.y+b*4/n;
      const d=(a&1)-(b&1)*stride;
      const prev=n===4?0:(rise[i+d]+rise[i-d])*.5;
      points[o]=u;points[o+1]=v;points[o+2]=sculpt.base(u,v);
      points[o+3]=rise[i];points[o+12]=prev;
      for(let j=0;j<4;j++){
        points[o+4+j]=pigment(i,j);
        points[o+8+j]=n===4?0:(pigment(i-d,j)+pigment(i+d,j))*.5;
      }
      if(a&&b){
        const j=i-stride-1;
        if(!rise[i]&&!rise[j]&&!rise[i-1]&&!rise[j+1]&&!prev&&!points[j*13+12]&&!points[(i-1)*13+12]&&!points[(j+1)*13+12])continue;
        cells[at++]=j;cells[at++]=j+stride;cells[at++]=j+1;
        cells[at++]=j+stride;cells[at++]=i;cells[at++]=j+1;
      }
    }
    const vertices=gl.createBuffer(),indices=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,cells.subarray(0,at),gl.STATIC_DRAW);
    return {vertices,indices,at,rise,n,points:points.byteLength+at*2+rise.byteLength};
  }
  let bytes=0;
  function prepare(frame,stats){
    const {x,y,W,H,width,sx,sy,repeat}=frame;
    visible.clear();
    stats.sculpted=stats.extraTriangles=0;
    if(sx<=6)return;
    n=sx<9?4:sx<15?8:sx<31?16:sx<74?32:64;
    const t=n===4?(sx-6)/3:n===8?(sx-9)/5:n===16?(sx-15)/13:n===32?(sx-31)/22:(sx-74)/37;
    const f=Math.min(1,t);blend=f*f*(3-2*f);
    const {l,r,t:north,b}=frame.bounds;
    const top=Math.max(0,Math.floor(north/4)*4),bottom=Math.min(world.h,b+3);
    const draws=[];
    for(let j=repeat?Math.floor(l/world.w):0;j<=(repeat?Math.floor(r/world.w):0);j++){
      const left=x+j*width;
      const start=Math.max(0,Math.floor((l-j*world.w)/4)*4),end=Math.min(world.w,r-j*world.w);
      for(let py=top;py<bottom;py+=4)for(let px=start;px<end;px+=4){
        const key=py*world.w+px,patch=sculpt.patches.get(key);
        if(!patch)continue;
        if(patch.min===undefined){
          patch.min=12;patch.max=0;
          for(let b=py;b<=py+4;b++)for(let a=px;a<=px+4;a++){
            const h=sculpt.base(a,b);
            patch.min=Math.min(patch.min,h);patch.max=Math.max(patch.max,h);
          }
          patch.max+=patch.forms.reduce((m,f)=>Math.max(m,f.rise*1.35),.45);
        }
        if(!frame.angle&&(y+py*sy-patch.max*sx*.68>H+sx*2||y+(py+4)*sy-patch.min*sx*.68< -sx))continue;
        const id=key*128+n;
        let g=cache.get(id);
        if(g)cache.delete(id);
        else{
          g=compile(patch);bytes+=g.points;
          while(bytes>24*1024*1024||cache.size>=512){
            const old=cache.keys().next().value,entry=cache.get(old);
            free(entry);bytes-=entry.points;cache.delete(old);
          }
        }
        cache.set(id,g);
        if(!g.at)continue;
        visible.set(key,g);draws.push({g,left});
      }
    }
    return ()=>{
      gl.useProgram(program);gl.bindVertexArray(vao);
      frame.sun.bind(program,frame.sunBox);
      gl.uniform4fv(loc('lens'),frame.lens);gl.uniform1f(loc('baseX'),x);
      gl.uniform3f(screen,W,H,world.h);gl.uniform1f(morph,blend);
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      for(const {g,left} of draws){
        gl.uniform4f(view,left,y,sx,sy);
        gl.bindBuffer(gl.ARRAY_BUFFER,g.vertices);
        for(let l=0;l<4;l++){
          gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,l===3?1:4,gl.FLOAT,false,52,l*16);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.indices);
        gl.drawElements(gl.TRIANGLES,g.at,gl.UNSIGNED_SHORT,0);
        stats.extraTriangles+=g.at/3;stats.sculpted++;
      }
      stats.sculptBytes=bytes;
      gl.disable(gl.BLEND);gl.bindVertexArray(null);
    };
  }
  function lift(x,y){
    if(!visible.size)return 0;
    const left=Math.floor(x/4)*4,top=Math.floor(y/4)*4;
    const g=visible.get(top*world.w+left);
    if(!g)return 0;
    const u=(x-left)*n/4,v=(y-top)*n/4,a=Math.floor(u),b=Math.floor(v);
    function sample(i,j){
      const k=j*(n+1)+i,d=(i&1)-(j&1)*(n+1);
      const p=n===4?0:(g.rise[k-d]+g.rise[k+d])*.5;
      return p+(g.rise[k]-p)*blend;
    }
    const s=u-a,t=v-b,p=sample(a+1,b),q=sample(a,b+1);
    return s+t<=1?sample(a,b)*(1-s-t)+s*p+t*q:sample(a+1,b+1)*(s+t-1)+(1-s)*q+(1-t)*p;
  }
  function dispose(){
    for(const entry of cache.values())free(entry);
    gl.deleteProgram(program);gl.deleteVertexArray(vao);
  }
  return {prepare,lift,dispose};
}
