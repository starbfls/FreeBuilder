// Neighbour samples use a compact kernel. Second-ring centres are at least
// eight units away, so both sides of any edge see exactly the same samples.
const alpineTerrain=(()=>{
  const levels={knifeRidge:10.45,windSlope:1.93,snowLip:6.25,thawRidge:6.08,snowHill:2.55,snowRange:6.8,firHill:2.28,greenRange:5.76};
  const landmarks=new Set(['twinPeaks','blueCave','iceFall','snowArch','glacierRift']);
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const smooth=THREE.MathUtils.smoothstep;
  // Snow settles on ledges, leaving steep, windward facets exposed.
  // Evaluate the break on the fragment instead of interpolating grey colours.
  const strata=new THREE.MeshStandardMaterial({flatShading:true,roughness:.94});
  strata.customProgramCacheKey=()=> 'alpine-rock-v1';
  strata.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cliffPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncliffPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=`
      varying vec3 cliffPoint;
      float stoneHash(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1071,.113,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float stoneNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(stoneHash(i),stoneHash(i+vec2(1,0)),f.x),
                   mix(stoneHash(i+vec2(0,1)),stoneHash(i+1.),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=cliffPoint;
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      vec2 ridge=p.xz+vec2(.21,-.14)*p.y;
      float seam=stoneNoise(ridge*1.29);
      float frost=stoneNoise(ridge*6.8);
      float bed=p.y+.33*p.x-.21*p.z+.32*seam;
      float vein=stoneNoise(vec2(ridge.x+ridge.y,bed*4.3));
      float layer=floor(bed*2.7);
      float tint=stoneHash(vec2(layer,floor(seam*2.)));
      vec3 rock=mix(vec3(.053,.068,.106),vec3(.267,.3,.38),
        clamp(.34+.4*n.x+.16*seam+.18*vein,0.,1.));
      rock*=.78+.32*tint+.081*frost;
      float cover=abs(n.y)+.08*n.z+.128*(seam-.5)+.029*(frost-.5)+.023*(vein-.5);
      float mask=smoothstep(.542,.558,cover);
      mask=max(mask,1.-smoothstep(.15,.55,p.y));
      vec3 snow=mix(vec3(.432,.539,.685),vec3(.804,.861,.922),
        clamp(.05+.72*abs(n.y)+.22*seam+.07*frost,0.,1.));
      diffuseColor.rgb=mix(rock,snow,mask);`);
  };
  const frostWhite=new THREE.Color(frost.snow);
  // Landmarks participate in the height field. A rotated cut in front
  // keeps the cave floor and the waterfall basin open to the valley.
  function connections(i,bases){
    const ports=[];
    for(const local of [4,5]){
      const d=mod6(i.rot+local),target=neighbour(i,d),type=bases.get(target)?.type;
      if(i.type==='pfFalls'&&relief.level(bases.get(target))!==relief.level(bases.get(hexKey(i))))continue;
      if(['river','wide','bend','lake','openWater'].includes(type)){
        ports.push({target,port:mod6(d+3),radius:waterRadius[type]||1.18,type});
      }
    }
    if(i.type==='pfFalls'&&ports.length===2&&ports.every(o=>['lake','openWater'].includes(o.type))){
      for(const outlet of ports)outlet.radius=2.34;
    }
    return ports;
  }
  function terrainPlan(data,bases){
    const seats=new Map(),cuts=[],outlets=new Map();
    for(const i of data){
      if(i.type==='pfFalls'){
        for(const outlet of connections(i,bases))outlets.set(outlet.target+':'+outlet.port,outlet);
        continue;
      }
      if(!landmarks.has(i.type))continue;
      for(const cell of occupied(i))seats.set(hexKey(cell),i);
      if(i.type==='twinPeaks')continue;
      const origin=centre(i.q,i.r),c=Math.cos(i.rot*step),s=Math.sin(i.rot*step);
      cuts.push({origin,c,s,type:i.type,cave:i.type==='blueCave'});
      if(i.type!=='iceFall')continue;
      for(const outlet of connections(i,bases))outlets.set(outlet.target+':'+outlet.port,outlet);
    }
    return {seats,cuts,outlets};
  }
  function basin(i,plan,g){
    const sockets=[];
    for(let d=0;d<6;d++){
      const target=neighbour(i,d),out=plan.outlets.get(target+':'+mod6(d+3));
      if(out)sockets.push([...axes[d],out.radius]);
    }
    const winter=winterBank(i,plan,{type:'drift'});
    const rot=plan.seats.get(hexKey(i)).rot*step;
    const geo=waterGrid(axes,(x,z)=>{
      const u=x*Math.cos(rot)-z*Math.sin(rot),v=x*Math.sin(rot)+z*Math.cos(rot);
      let depth=1.09-Math.hypot(u*.49,v-1.63);
      for(const [a,b,r] of sockets){
        const dist=width/2-a*x-b*z;
        const channel=r-Math.abs(x*b-z*a);
        depth=Math.max(depth,channel-Math.max(0,dist-1.82));
        if(dist<.54)depth=THREE.MathUtils.lerp(channel,depth,smooth(dist,0,.54));
      }
      if(depth<-.35)return [-.04,new THREE.Color(frost.snow)];
      return winter.shade(x,z,depth,shoreColor(depth),shoreHeight(depth));
    });
    const m=new THREE.Mesh(geo,bankMaterial);
    m.userData.bakedSurface=true;m.receiveShadow=true;g.add(m);
  }
  strata.userData.overviewRock='snow';
  // Snow cover and crest sharpness are blended at the same sample positions as height.
  const transition=strata.clone();
  transition.userData.overviewRock='spring';
  transition.customProgramCacheKey=()=> 'spring-snowline-v1';
  transition.onBeforeCompile=shader=>{
    strata.onBeforeCompile(shader);
    shader.vertexShader='attribute float snowLine; varying float ice; varying float peak;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nice=snowLine;peak=position.y;');
    shader.fragmentShader='varying float ice; varying float peak;\n'+shader.fragmentShader
      .replace('smoothstep(.542,.558,cover)','max(smoothstep(.605,.714,cover+.09*(vein-.5)),smoothstep(7.5,10.2,peak+1.8*seam))')
      .replace('vec3(.804,.861,.922)','vec3(.687,.76,.855)')
      .replace('mix(rock,snow,mask)',`
      mix(mix(rock*vec3(1.29,1.14,.86),mix(vec3(.096,.191,.047),vec3(.328,.443,.103),.59*stoneNoise(p.xz*.124)+.27*seam+.14*frost),
        smoothstep(.57,.84,cover)),mix(rock,snow,mask),
        smoothstep(.45,.65,ice+smoothstep(2.4,6.8,peak)*.097+.21*(stoneNoise(p.xz*.19)-.5)+.095*(seam-.5)+.032*(frost-.5)+.036*(vein-.5)))`);
  };
  const crest={knifeRidge:1,windSlope:.29,snowLip:.84,thawRidge:.62};
  // Low shoulders and peaks share one sampler. Each centre's influence reaches
  // one hex spacing, so edge samples see the same centres from either tile.
  const rolling=new Set(['passMeadow','passTalus','highSnow','pfMeadow','pfFlowers','pfSpruces',
    'pfLarches','pfBeeches','pfClearing','pfLogging','pfPasture']);
  const winterCover=type=>type==='thawRidge'?.52:
    type==='highSnow'||type==='snowRange'||type==='snowHill'||crest[type]?1:0;
  function sampler(i,plan){
    const base=relief.height(i);
    const height=cell=>{
      const key=hexKey(cell),seat=plan?.seats.get(key);
      if(seat)return seat.type==='twinPeaks'?3.26:4.08;
      if(!rolling.has(cell.type))return levels[cell.type]||0;
      if(plan?.blocked.has(key)||plan?.routes.has(key)||cell.type==='pfPasture'||cell.type==='pfLogging')return 0;
      const n=variantFor(cell);
      return (cell.type==='highSnow'?.34:cell.type==='passTalus'?1.26:.78)*(.52+.74*Math.sin(1.34*n)**2);
    };
    const h=height(i),pad=plan?.pads?.get(hexKey(i));
    const samples=axes.map(([u,v],d)=>{
      const other=plan?.bases.get(neighbour(i,d));
      return [u*width,v*width,other?height(other):0,crest[other?.type]||0,other?relief.height(other):0,winterCover(other?.type)];
    });
    if(!h){
      const flat=()=>0;
      flat.cover=winterCover(i.type);return flat;
    }
    const X=width*(i.q+i.r/2),Z=6*i.r;
    const rail=plan?.routes.get(hexKey(i));
    // Both sides of a tile boundary must see the same portal shoulders.
    const shoulders=[];
    for(const p of plan?.routes.values()||[]){
      if(p.tunnel!=='bore'||relief.height(plan.bases.get(hexKey(p.i)))!==relief.height(i))continue;
      const origin=centre(p.i.q,p.i.r);
      if(Math.hypot(X-origin.x,Z-origin.z)>10)continue;
      for(const d of p.ports)shoulders.push({x:origin.x,z:origin.z,axis:axes[d],mouth:p.mouths.includes(d)});
    }
    const cuts=plan?.cuts.filter(({origin})=>Math.hypot(X-origin.x,Z-origin.z)<23)||[];
    const lone=crest[i.type]&&samples.every(s=>!s[2]);
    const enhanced=rolling.has(i.type)||crest[i.type]||i.type==='greenRange'||i.type==='firHill'||samples.some(s=>s[3]);
    // Blend each contour independently. The lower cell receives each
    // missing level once, even where three different elevations meet.
    const steps=new Float32Array(Math.max(0,...samples.map(s=>(s[4]-base)/1.5)));
    function elevation(x,z){
      steps.fill(0);
      let sum=0,weight=0,margin=7;
      let spine=0,lift=0,ice=0;
      function accumulate(d,y,k,datum,snow){
        if(!y){margin=Math.min(margin,d);return}
        const w=Math.max(0,1-d*d/48)**2;
        sum+=w*y;weight+=w;spine+=k*w;ice+=snow*w;
        if(enhanced&&datum>base&&d<width){
          const w=1-smooth(d,4,width);
          for(let j=0;j<(datum-base)/1.5;j++)steps[j]=Math.max(steps[j],w);
        }
      }
      accumulate(Math.hypot(x,z),h,crest[i.type]||0,base,winterCover(i.type));
      for(const [a,b,y,k,datum,snow] of samples)accumulate(Math.hypot(x-a,z-b),y,k,datum,snow);
      const u=x+X,v=z+Z;
      const ridge=Math.abs(Math.sin(.64*u+.23*v+Math.sin(.69*v)));
      const crags=Math.sin(u*2.7+v)*Math.sin(v*1.41-u*.73);
      let opening=1;
      for(const {origin,c,s,cave,type} of cuts){
        const dx=u-origin.x,dz=v-origin.z;
        const side=Math.abs(c*dx-s*dz-(cave?width*.75:0));
        const forward=s*dx+c*dz;
        if(type==='snowArch'||type==='glacierRift'){
          const u=c*dx-s*dz;
          const arch=type==='snowArch';
          const offset=u-width*(arch?.5:.75);
          const edge=arch?Math.max(Math.abs(offset)-2.69,Math.abs(forward)-4.12):
            Math.max(Math.abs(offset)-4.96,Math.abs(forward-3-offset*.34)-1.38);
          opening=Math.min(opening,smooth(edge,0,arch?2.36:2.99));
          continue;
        }
        const edge=Math.max(side-(cave?3.12:3.37),(cave?3:.04)-forward,forward-(cave?6.6:4));
        opening=Math.min(opening,smooth(edge,0,2.77));
      }
      if(rail?.tunnel){
        for(const d of rail.ports){
          const [a,b]=axes[d],along=x*a+z*b,side=Math.abs(z*a-x*b);
          const cut=smooth(side,1.12,2.29);
          if(rail.tunnel==='cut')opening*=cut;
          else if(rail.mouths.includes(d))opening*=Math.max(cut,1-smooth(along,1.68,2.18));
        }
      }
      let ridgeHeight=sum/weight*smooth(margin,4,6.95)*(.91+.14*Math.cos(.58*u-.53*v)-.29*ridge+.058*crags);
      elevation.cover=ice/weight;
      if(enhanced){
        const mean=sum/weight;
        const roll=1.04+.26*Math.cos(.184*u+.066*v)+.28*Math.sin(.28*v-.113*u);
        // Warp the folds at two scales so outcrops break into unequal ribs.
        const warp=1.21*Math.sin(.078*u+.14*v)+.57*Math.sin(.19*v-.157*u);
        const fold=Math.abs(Math.sin(.127*v-.16*u+warp*.45));
        const spur=Math.abs(Math.sin(.18*u+.156*v+warp*.41));
        const cutter=.51*u-.29*v+.72*warp+.61*Math.sin(.71*v+.34*u);
        const rib=Math.abs(Math.sin(cutter))*.54+Math.abs(Math.sin(.83*v+.28*u+.61*fold))*.46;
        const crown=Math.max(0,1-1.08*fold-.77*spur);
        const mass=.99-.32*fold-.168*spur-.118*rib+.36*crown+.013*crags+.092*Math.cos(.31*u-.19*v);
        const factor=smooth(mean,1.12,5.9);
        const profile=THREE.MathUtils.lerp(roll,mass,factor);
        const scarp=.77+.23*Math.cos(.143*u-.161*v);
        const flank=spine/weight;
        const prominence=1+flank*.28+Math.min(1,mean/2.5)*.17;
        ridgeHeight=mean*profile*prominence*smooth(margin,4,6.92);
        elevation.cover+=flank*(scarp-.74)*.42;
      }
      if(lone){
        const flank=Math.abs(z+.27*x+.17*Math.sin(1.7*x));
        const profile=Math.max(0,1-.092*x*x-.047*flank*flank-.13*flank);
        const ledge=i.type==='snowLip'?.94+.087*Math.tanh(-3*z):1;
        ridgeHeight= Math.min(5.35,h)*profile*ledge*(1+.059*crags)*smooth(margin,4,5.71);
        if(i.type==='thawRidge')elevation.cover+=.25*profile;
      }
      for(let j=0;j<steps.length;j++)lift+=1.5*steps[j];
      ridgeHeight+=lift;
      for(const {x:ox,z:oz,axis:[a,b],mouth} of shoulders){
        const along=(u-ox)*a+(v-oz)*b,side=Math.abs((v-oz)*a-(u-ox)*b);
        const ridgeWidth=1-smooth(side,1.56,3.43);
        const cap=(1-smooth(along,mouth?1.67:3.47,mouth?2.45:5.48))*smooth(along,-1,0);
        ridgeHeight=Math.max(ridgeHeight,cap*ridgeWidth*(4.17+.28*crags+.22*Math.sin(v)));
      }
      if(pad!==undefined){
        const edge=Math.max(Math.abs(x),.5*Math.abs(x)+Math.sqrt(.75)*Math.abs(z));
        return THREE.MathUtils.lerp(pad,ridgeHeight*opening,smooth(edge,2.77,width/2-.001));
      }
      return ridgeHeight*opening;
    }
    return elevation;
  }
  function range(i,plan){
    const g=new THREE.Group(),elevation=sampler(i,plan);
    const green=i.type==='firHill'||i.type==='greenRange';
    if(green){
      round(g,0x64584a,0,-.46,0,3.98,.66,4,6);
      round(g,0x669561,0,-.07,0,4,.14,4,6);
    }else frost.plot('drift',g,randomSource(3));
    // Jitter interior samples only. Edge vertices must coincide in both tiles.
    const detailed=green||!!crest[i.type]||axes.some((_,d)=>crest[plan?.bases.get(neighbour(i,d))?.type]);
    const resolution=detailed?16:11;
    const spacing=width/(2*resolution),seed=randomSource(variantFor({...i,x:0,z:0}));
    const geo=waterGrid(axes,()=>[0,frostWhite],resolution);
    const cover=[];
    const pos=geo.attributes.position;
    const offsets=new Map();
    for(let n=0;n<pos.count;n++){
      const x=pos.getX(n),z=pos.getZ(n);
      const rim=Math.max(Math.abs(x),.5*Math.abs(x)+.86602540378*Math.abs(z));
      const key=Math.round(x*1000)+','+Math.round(z*1000);
      if(!offsets.has(key)){
        const amp=rim>width/2-.001?0:spacing*(detailed?.31:.58);
        offsets.set(key,[(seed()-.5)*amp,(seed()-.5)*amp]);
      }
      const [dx,dz]=offsets.get(key);
      pos.setXYZ(n,x+dx,elevation(x+dx,z+dz)+.007,z+dz);
      if(detailed)cover.push(elevation.cover);
    }
    geo.userData.detailGrid=resolution;
    if(detailed)geo.setAttribute('snowLine',new THREE.Float32BufferAttribute(cover,1));
    geo.deleteAttribute('color');
    geo.computeVertexNormals();

    const m=new THREE.Mesh(geo,detailed?transition:strata);
    m.userData.slope=true;m.userData.bakedSurface=true;m.receiveShadow=m.castShadow=true;g.add(m);
    if(plan?.seats.get(hexKey(i))?.type==='iceFall'&&hexKey(plan.seats.get(hexKey(i)))===hexKey(i))basin(i,plan,g);
    return g;
  }
  return {sampler,levels,landmarks,range,terrainPlan,connections,rolling,transition};
})();

// The same edit is used for one click and an interpolated drag stroke.
function mountainStroke(positions){
  const next=items.slice();
  for(const [key,pos] of positions){
    const n=next.findIndex(t=>isTile(t)&&hexKey(t)===key);
    const cell=tile(pos.q,pos.r,tool);
    if(next[n]?.altitude!==undefined)cell.altitude=next[n].altitude;
    if(n<0)next.push(cell);
    else if(isWater(next[n].type))next[n]={...next[n],ground:{type:tool,rot:0}};
    else next[n]=cell;
  }
  return next;
}
function previewMountain(positions){
  const next=mountainStroke(positions),candidate=planRoads(next);
  const error=placementError(next,candidate),plan=error?null:candidate;
  clearPreview();
  preview=group(scene);preview.userData.mountain=true;
  for(const [key,pos] of positions){
    const loop=new THREE.LineLoop(outline,lines[error?1:0]);
    loop.position.copy(centre(pos.q,pos.r));loop.renderOrder=11;
    footprintOverlay.add(loop);
    if(!plan)continue;
    const i=plan.bases.get(key);
    if(isWater(i.type))continue;
    const model=landforms.names[i.type]?landforms.model(i,plan):alpineTerrain.range(i,plan);
    model.position.copy(loop.position);model.position.y=.12+relief.height(i);
    model.traverse(m=>{if(m.isMesh){m.material=ghost(m.material);m.castShadow=false}});
    preview.add(model);
  }
  $('hint').textContent=error||(catalog[tool]+' · '+positions.size+' 格 · 拖动连铺，右键平移');
  draw();return error?null:next;
}
