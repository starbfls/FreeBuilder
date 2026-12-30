// Interpolate snow cover from hex centres and shared corners. Noise stays in
// world space, including on rotated tiles and beneath tree canopies.
const snowSurface=(()=>{
  const levels={knifeRidge:1,windSlope:1,snowLip:1,highSnow:1,rimeWood:1,iceMeadow:1,snowHill:1,snowRange:1,pineClearing:1,winterHeath:.85,drift:1,winterFir:1,birches:.94,thaw:.48,rowanWood:.48,deadGrove:.48,permafrost:.23};
  const mat=new THREE.MeshStandardMaterial({color:0xffffff});
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute float snowDepth; varying vec3 snowPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsnowPoint=vec3((modelMatrix*vec4(position,1.)).xz,snowDepth);');
    s.fragmentShader=`
      varying vec3 snowPoint;
      float grain(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float driftNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
                   mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=snowPoint.xy;
      vec2 uv=mat2(.79,.61,-.61,.79)*p;
      float wave=driftNoise(uv*vec2(.48,.97));
      float ripple=driftNoise(uv*vec2(1.46,3.8)+wave);
      float detail=driftNoise(p*10.3);
      float dust=grain(floor(p*49.));
      float h=snowPoint.z-.53+.56*(wave-.5)+.28*(ripple-.5)+.14*(detail-.5)+.052*(dust-.5);
      float mask=smoothstep(-.075,.035,h);
      vec3 soil=vec3(.171,.155,.152)*(.67+.42*wave+.27*detail+.18*dust);
      vec3 ice=mix(vec3(.39,.50,.63),vec3(.87,.914,.958),
        clamp(.11+.58*wave+.23*ripple+.09*detail+.055*dust,0.,1.));
      diffuseColor.rgb=mix(soil,ice*(.78+.22*smoothstep(-.04,.135,h)),mask);`);
  };
  function apply(model,i,bases){
    const value=levels[i.type];
    if(value===undefined)return;
    const top=model.children[2],geo=top.geometry=top.geometry.clone();
    const pos=geo.attributes.position,depth=[];
    const near=[];
    for(const [q,r] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){
      const other=bases.get(hexKey({q:i.q+q,r:i.r+r}));
      const adjacent=other?.ground?.type||other?.type;
      if(levels[adjacent]!==undefined)near.push([centre(q,r).applyAxisAngle(new THREE.Vector3(0,1,0),-i.rot*step),levels[adjacent]]);
    }
    for(let n=0;n<pos.count;n++){
      let total=value,count=1;
      for(const [v,d] of near)if(v.x*pos.getX(n)+v.z*pos.getZ(n)>23.99){total+=d;count++}
      depth.push(total/count);
    }
    // Hide the vertical rim inside a continuous snowfield.
    const index=geo.index;
    for(let n=0;n<geo.groups[0].count;n+=3){
      const ids=[0,1,2].map(k=>index.getX(n+k));
      if(near.some(([v])=>ids.every(k=>v.x*pos.getX(k)+v.z*pos.getZ(k)>23.99))){
        index.setX(n+1,ids[0]);index.setX(n+2,ids[0]);
      }
    }
    geo.setAttribute('snowDepth',new THREE.Float32BufferAttribute(depth,1));
    top.material=mat;top.userData.bakedSurface=true;
  }
  return {apply,mat};
})();
