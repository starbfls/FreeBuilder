// Continuous terrain material weights. Coordinates are expressed in world
// cells so adjacent chunks and the repeating meridian sample identical detail.
function atlasSurfaceFields(world){
  const {w,h,elevation,ecology,landform,water,features,temperature,rainfall}=world;
  const fields=new Uint8Array(w*h*4);
  const unit=v=>Math.min(1,Math.max(0,v));
  for(let i=0;i<elevation.length;i++){
    const sea=elevation[i]<=0&&water.kind[i]!==2;
    const wet=sea||water.kind[i]===2;
    const b=ecology.biome[i],f=features.kind[i];
    const dry=unit((410-rainfall[i])/310)*unit((temperature[i]-42)/100);
    const bare=1-ecology.cover[i]*.01;
    const frost=unit((42-temperature[i])/94);
    const cliff=unit((landform.blend[i]-84)/114);
    const stone=f===1||f===2?1:f===4 ? .88:cliff*(.62+.38*bare);
    // Cold steppe is not sand. River banks and wetlands retain their greens.
    const sand=b===4?1:b===5&&!water.kind[i]?dry*bare*.67:0;
    fields[i*4]=wet?0:255;
    fields[i*4+1]=Math.round(255*sand);
    fields[i*4+2]=Math.round(255*(wet?0:stone));
    fields[i*4+3]=Math.round(255*(wet?0:b===2?Math.max(.63,frost):frost));
  }
  return fields;
}

// A small repeatable texture replaces fragment-by-fragment noise generation.
// R/G: warped value noise, B: distance to a pebble, A: distance to a fissure.
function atlasSurfaceGrain(seed){
  const n=256,out=new Uint8Array(n*n*4);
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  const table=Float32Array.from({length:64*64},random);
  const smooth=t=>t*t*(3-2*t);
  function value(x,y,p){
    const u=x*p/n,v=y*p/n,i=u|0,j=v|0;
    const a=smooth(u-i),b=smooth(v-j),k=(i+1)%p,l=((j+1)%p)*64;
    return (1-b)*((1-a)*table[i+j*64]+a*table[k+j*64])+b*((1-a)*table[i+l]+a*table[k+l]);
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=4*(y*n+x),u=x/16,v=y/16;
    let d1=9,d2=9;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
      const i=(u|0)+a,j=(v|0)+b,t=(i&15)+64*(j&15);
      const dx=i+.1+.8*table[t]-u,dy=j+.1+.8*table[t+32]-v;
      const d=dx*dx+dy*dy;
      if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d;
    }
    out[k]=255*(.57*value(x,y,4)+.27*value(x,y,8)+.16*value(x,y,32));
    out[k+1]=255*(.58*value(y,x,16)+.28*value(x,y,32)+.14*value(y,x,64));
    out[k+2]=255*Math.min(1,Math.sqrt(d1));
    out[k+3]=255*Math.min(1,Math.sqrt(d2)-Math.sqrt(d1));
  }
  return out;
}

// Per-biome turf pigment. Alpha controls how much of the map tint remains.
function atlasSod({w,h,ecology:{biome,canopy,cover,snow}}){
  const palette=[0,0,0x939958,0x90ae52,0,0xc3b565,0xacbf59,0x92a551,0xb7af50,
    0x7d9952,0x80a448,0x92ad4d,0xaca84b,0x79a747,0x82aa48,0x619940,0x8fae58];
  const out=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++){
    const b=biome[i],p=palette[b];
    if(!p)continue;
    const k=.90+cover[i]*.00083-canopy[i]*.001;
    out[i*4]=(p>>16)*k;out[i*4+1]=(p>>8&255)*k;out[i*4+2]=(p&255)*k;
    out[i*4+3]=(b===2?120:b===5?142:213)*(1-snow[i]*.008);
  }
  return out;
}
const atlasSurfaceShader=`
  uniform sampler2D sod,fields,grain,rivers;
  uniform bool natural,flatView;
  uniform float zoom;
  uniform float seconds;
  // Short highlights with staggered lifetimes. Move their centres along
  // the local current, not the camera axes or the river's segment IDs.
  float glints(vec2 p,vec2 dir,float speed){
    vec2 g=p*4.,cell=floor(g);
    // Permute the highlight samples to avoid parallel rows on open sea.
    vec2 noise=textureLod(grain,(mat2(31.,13.,-23.,27.)*cell+.5)/128.,0.).ga;
    float t=fract(seconds*speed+noise.g*9.+noise.r*5.);
    vec2 d=fract(g)-.5-(noise-.5)*.54-dir*(t-.5)*.24;
    vec2 q=vec2(dot(d,dir),dot(d,vec2(-dir.y,dir.x)));
    float a=abs(q.x)*(4.7+noise.g*2.)+abs(q.y)*16.;
    return (1.-smoothstep(.39,1.,a))*sin(t*3.14159)*smoothstep(.48,.71,noise.r)*smoothstep(27.,78.,zoom);
  }
  vec3 freshWater(float depth,float snow){
    vec3 teal=mix(vec3(.475,.832,.757),vec3(.143,.592,.735),depth);
    return mix(teal,vec3(.28,.49,.59),snow*.64);
  }
  // Interpolate the staggered rows in their own coordinates before blending.
  vec4 fieldAt(vec2 p){
    float row=floor(p.y-.5),f=fract(p.y-.5);
    float odd=mod(clamp(row,0.,size.y-1.),2.);
    vec2 a=vec2(p.x-.5*odd,row+.5);
    vec2 b=vec2(p.x-.5*mod(clamp(row+1.,0.,size.y-1.),2.),row+1.5);
    return mix(texture(fields,a/size),texture(fields,b/size),f);
  }
  uniform sampler2D lots;
  uniform bool paved;
  vec3 surroundings(vec3 land,vec2 p,vec4 relief){
    vec2 g=p+(.055*texture(grain,p/3.).rg-.0275);
    float row=floor(g.y-.5),f=fract(g.y-.5);
    vec2 a=vec2(g.x-.5*mod(row,2.),row+.5);
    vec2 b=vec2(g.x-.5*mod(row+1.,2.),row+1.5);
    vec2 useMask=mix(texture(lots,a/size).rg,texture(lots,b/size).rg,f);
    if(useMask.r+useMask.g<.13)return land;
    // Running bond in world coordinates continues across adjoining plots.
    vec2 tile=p*vec2(4.,8.);
    tile.x+=mod(floor(tile.y),2.)*.5;
    vec2 id=floor(tile);
    float tint=textureLod(grain,(id+.5)/128.,0.).g-.5;
    vec2 edge=.5-abs(fract(tile)-.5);
    float seam=1.-smoothstep(.0,.053+2./zoom,min(edge.x,edge.y*.5));
    float speck=textureLod(grain,p*1.6,0.).g-.5;
    vec3 slabs=vec3(.633,.579,.50)+.107*tint+.021*speck;
    slabs-=seam*.115*smoothstep(23.,75.,zoom);
    vec3 gravel=vec3(.715,.633,.477)+speck*.13;
    float rim=fieldAt(p).r*smoothstep(9.,31.,zoom);
    float yard=smoothstep(.22,.62,useMask.g+.19*speck);
    float town=smoothstep(.145,.345,useMask.r+.045*speck);
    vec3 paving=mix(gravel,slabs,town);
    paving=mix(paving,vec3(.834,.847,.816),relief.b*.62);
    return mix(land,paving,rim*max(yard*.78,town));
  }
  vec3 ground(vec3 base,vec4 relief,out vec4 waterTint){
    waterTint=vec4(0.);
    vec2 p=uv*size;
    float closeup=smoothstep(2.,11.,zoom);
    float fine=smoothstep(12.,56.,zoom);
    // All horizontal periods divide every supported world width.
    vec4 macro=texture(grain,p/32.);
    // The skewed samples break up the shorter periods without breaking the seam.
    vec2 skew=mat2(7.,3.,-3.,7.)*p/32.;
    vec4 secondary=texture(grain,skew+.37*macro.rg);
    vec4 local=texture(grain,p/4.+.39*macro.gr);
    vec4 dust=texture(grain,p+.29*local.gr);
    vec2 warp=((macro.rg-.5)*.81+(local.rg-.5)*.36+(secondary.rg-.5)*.41+(dust.rg-.5)*.11)*closeup;
    vec4 m=fieldAt(p+warp);
    float land=smoothstep(.43,.57,m.r);
    float rock=smoothstep(.17,.95,m.b);
    float frozen=smoothstep(.1,.78,m.a);
    float snow=relief.b;
    float noise=.55*local.r+.45*secondary.r-.5,grit=dust.g-.5;
    float flecks=(.065*noise+.049*grit+.035*(dust.r-.5))*closeup;
    vec3 col=mix(base,texture(paint,uv+warp/size).rgb,.74)+flecks*land;
    // Windward slopes and narrow slip faces. The ridge phase repeats at X=0.
    if(m.g>.01){
      float phase=p.x*2.35619449+p.y*1.89+macro.r*10.+local.r*1.78+secondary.r*3.1;
      float crest=sin(phase)+.28*sin(phase*2.+.72);
      float lee=smoothstep(.22,.96,crest);
      float ripple=sin((p.x*24.347343+p.y*19.7)+local.g*5.+dust.r)*.013*fine;
      float ridge=exp(-abs(fract(phase/6.2831853+.82)-.5)*39.);
      float exposed=smoothstep(.19,.62,macro.g*.57+secondary.r*.43);
      vec3 dune=mix(vec3(.83,.593,.349),vec3(.984,.832,.567),.46+.33*crest+.19*noise);
      dune+=ripple+exposed*(.082*ridge-.118*lee*max(0.,-cos(phase)));
      float gravel=smoothstep(.58,.8,macro.g+.36*noise);
      float salt=smoothstep(.73,.88,macro.r+.16*noise)*(1.-rock);
      vec3 desert=mix(dune,vec3(.696,.554,.408)+flecks*2.7,gravel);
      desert=mix(desert,vec3(.925,.851,.714)-.08*(1.-smoothstep(.0,.08,local.a)),salt);
      col=mix(col,desert,smoothstep(.03,.94,m.g)*(.56+.44*closeup));
    }
    // Fractured outcrops and debris on exposed shoulders.
    float fissure=1.-smoothstep(.012,.076,local.a);
    float pebble=1.-smoothstep(.16,.29,dust.b+.24*grit);
    // Small ledges have a lit upper lip and an occluded underside.
    vec4 shifted=texture(grain,p/4.+.39*macro.gr-vec2(.007,.009));
    float ledge=(local.a-shifted.a)*.55+(local.b-shifted.b)*.32;
    float chips=pebble*(.13+.14*noise)-.064*(1.-smoothstep(.07,.34,dust.a));
    if(rock>.001){
      float bedding=sin(p.x*1.57079633+p.y*5.4+3.*local.r+macro.r*6.);
      vec3 shale=mix(vec3(.38,.354,.334),vec3(.655,.62,.544),.5+.25*bedding+noise*.63);
      shale+=closeup*(.18*(local.g-.5)-.135*fissure+.056*(secondary.g-.5))+fine*(ledge+chips);
      col=mix(col,shale,rock*(1.-snow)*.73);
    }
    if(frozen>.001||snow>.01){
      float thaw=clamp(.53+.81*noise+.66*(macro.g-.5),0.,1.);
      vec3 tundra=mix(vec3(.407,.384,.342),vec3(.667,.687,.547),thaw);
      tundra+=flecks*1.7-.048*fissure*closeup;
      col=mix(col,tundra,frozen*(1.-rock*.55)*.76);
      float drift=.65*noise+.21*grit+.43*(macro.r-.5)+.22*(secondary.g-.5);
      float crust=smoothstep(.41,.72,snow+(drift-.18*rock)*closeup);
      col=mix(col,vec3(.895,.935,.96)+flecks*.62,crust*.91);
    }
    // Broad patches of warm grass, cooler under trees. Suppress the
    // satellite-like grain without washing out rock, sand or snow.
    vec4 turf=texture(sod,(p+warp)/size);
    float meadow=turf.a*(1.-rock)*(1.-m.g)*land*closeup;
    float dapples=.084*(macro.r-.5)+.064*noise+.031*grit;
    float tufts=smoothstep(.47,.72,local.g*.62+dust.r*.38);
    vec3 grass=turf.rgb*vec3(.975,1.034,.96)+dapples;
    grass+=fine*(tufts-.39)*vec3(.092,.069,.018);
    grass+=fine*smoothstep(.68,.85,dust.b)*vec3(.048,.047,.015);
    col=mix(col,grass,meadow);
    // The sea channel is distinct from inland lakes. Keep lake vegetation
    // and river mouths clear of the white line of surf.
    float ocean=smoothstep(.01,.43,relief.a);
    float band=1.-smoothstep(.155,.5,abs(m.r-.5));
    float tide=0.;
    if(m.r<.61&&fine>0.){
      vec2 waveUV=p*vec2(.125,.375);
      float chop=textureLod(grain,waveUV+vec2(.012,-.018)*seconds,0.).g;
      tide=sin(seconds*1.65+p.y*4.+noise*4.)*.019+.034*(chop-.5);
      if(ocean>.0){
        vec3 blue=mix(col,vec3(.115,.536,.733),.38);
        blue+=.092*(chop-.5)+.048*noise+glints(p,vec2(.96,.28),.41)*.53;
        col=mix(col,blue,ocean*fine*(1.-land));
      }
    }
    if(band>.001){
      float rugged=smoothstep(.31,.71,rock+relief.r*6.+macro.g*.57+noise*.32);
      vec3 sand=mix(vec3(.883,.755,.544),vec3(.976,.901,.735),macro.r);
      vec3 shingle=mix(vec3(.52,.497,.451),vec3(.237,.254,.269),smoothstep(.55,.79,macro.r+.28*noise));
      vec3 beach=mix(sand,shingle+flecks*2.4+(ledge+chips)*fine,rugged);
      beach=mix(beach,vec3(.775,.827,.838),frozen);
      beach*=.82+.18*smoothstep(.55,.75,m.r);
      vec3 shelf=mix(vec3(.286,.647,.69),vec3(.334,.76,.699),ocean);
      shelf=mix(shelf,vec3(.34,.565,.64),max(frozen,rock));
      vec3 edge=mix(shelf,beach,land);
      float foam=1.-smoothstep(.004,.056,abs(m.r-.455+tide*fine));
      edge=mix(edge,vec3(.929,.975,.936),foam*ocean*(.49+.44*local.g)*closeup);
      col=mix(col,edge,band*mix(.55,1.,ocean));
      float wash=1.-smoothstep(.004,.027,abs(m.r-.28+.10*noise+tide*fine));
      col+=.081*ocean*wash*closeup;
    }
    float lake=(1.-ocean)*(1.-smoothstep(.475,.55,m.r));
    if(lake>.001){
      float depth=1.-smoothstep(.16,.51,m.r);
      vec3 pool=freshWater(depth,snow)+.052*noise+.022*grit;
      pool+=vec3(.63,.64,.56)*glints(p,vec2(.97,.24),.32);
      float lip=1.-smoothstep(.0,.052,abs(m.r-.461+tide*.52));
      pool=mix(pool,vec3(.86,.97,.899),lip*fine*(.23+.46*local.g));
      pool+=fine*(noise*.05+tide*.47);
      waterTint=vec4(pool,lake*smoothstep(.85,3.8,zoom));
    }
    return mix(base,col,smoothstep(.85,3.8,zoom));
  }
`;
if(typeof module!=='undefined')module.exports={atlasSurfaceFields,atlasSurfaceGrain};
