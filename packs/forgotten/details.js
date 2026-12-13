// Object-space wear follows the building when moved or rotated.
const winterDetails=(()=>{
  const {iron,brick,stoneGrey,teal,pale,snow,amber,rod}=frost;
  const aged=bankMaterial.clone();
  aged.customProgramCacheKey=()=> 'forgotten-masonry-v1';
  aged.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 localWall;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlocalWall=position;');
    shader.fragmentShader=`
      varying vec3 localWall;
      float grain(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float worn(vec2 p){
        vec2 a=floor(p),u=smoothstep(0.,1.,fract(p));
        return mix(mix(grain(a),grain(a+vec2(1.,0.)),u.x),
                   mix(grain(a+vec2(0.,1.)),grain(a+vec2(1.)),u.x),u.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 face=abs(normalize(cross(dFdx(localWall),dFdy(localWall))));
      vec2 wall=face.y>.65?localWall.xz:vec2(face.x>face.z?localWall.z:localWall.x,localWall.y);
      vec3 base=diffuseColor.rgb;
      float nearDetail=1.-smoothstep(.055,.185,length(fwidth(wall)));
      float fleck=grain(floor(wall*39.))-.5;
      float stain=worn(wall*2.7)+fleck*.38;
      float drip=worn(wall*vec2(16.,1.5));
      float frostMask=smoothstep(.57,.74,base.b);
      if(base.r>.26 && base.r<.36 && base.g<.13 && face.y<.3){
        vec2 cell=wall*vec2(2.75,6.6);
        cell.x+=.5*mod(floor(cell.y),2.);
        vec2 uv=abs(fract(cell)-.5);
        float mortar=smoothstep(.408,.495,max(uv.x,uv.y));
        base=mix(base*(.76+.4*grain(floor(cell))),vec3(.39,.292,.23),.46*mortar);
      }
      if(base.b<.57 && base.r<.8 && max(base.r,base.g)>.072){
        float chips=smoothstep(.78,.97,stain);
        base=mix(base,vec3(.36,.245,.173),.35*chips);
        base*=.98+.13*fleck-.22*smoothstep(.68,.95,drip);
        base*=.71+.29*smoothstep(0.,.9,localWall.y+.23*stain);
      }
      base*=1.-frostMask*(.036+.095*stain);
      diffuseColor.rgb=mix(diffuseColor.rgb,base,.22+.78*nearDetail);
    `);
  };
  function gutter(p,x,z,h){
    const g=group(p,x,0,z);
    round(g,0x626561,0,h*.53,0,.065,h*.9);
    for(let i=0;i<4;i++)round(g,0x704b38,0,h*(.18+i*.23),0,.085,.074);
    round(g,iron,0,h-.09,0,.078,.18,.142);
    rod(g,iron,[0,.08*h,0],[0,.14,.23],.06);
  }
  function rail(p,w){
    for(const y of [.23,.47])box(p,iron,0,y,0,w,.034,.036);
    const n=Math.ceil(w/1.26);
    for(let i=0;i<=n;i++)box(p,iron,w*(i/n-.5),.24,0,.043,.5,.043);
  }
  function icicles(p,w,seed){
    const rng=randomSource(seed);
    for(let i=0;i<w*2;i++){
      const h=.08+rng()*.29;
      round(p,0xc0d4dd,(rng()-.5)*w,-h*.5,0,.007,h,.047,5);
    }
  }
  function fixture(p){
    box(p,iron,0,.13,.11,.056,.055,.32);
    round(p,amber,0,0,.23,.093,.198,.103);
    round(p,iron,0,.104,.23,.171,.098,.067);
  }
  function housing(p,rng){
    for(const s of [-1,1]){
      gutter(p,s*3.13,1.687,4.87);
      rail(group(p,0,4.99,-.17+s*1.6),6.21);
      const side=group(p,s*3.268,0,-.17);
      side.rotation.y=s*Math.PI/2;
      for(const y of [.38,1.68,3.2,4.71])box(side,0x665f57,0,y,0,3.54,.038,.023);
      if(s===1){
        // Faded ceramic sunrise on the blind end wall.
        const panel=group(side,0,.57,.021);
        box(panel,0x637e83,0,1.92,0,2.95,3.87,.031);
        for(let j=0;j<7;j++){
          const x=-1.44+j*.427;
          suCraft.plate(panel,j%2?0xb7aa8b:0x859d9d,[[0,.79,.023],[x,3.84,.023],[x+.276,3.84,.023],[.06,.79,.023]]);
        }
        round(panel,0xcc934b,0,.94,.045,.63,.039,.63,24).rotation.x=Math.PI/2;
        for(let j=0;j<3;j++)box(panel,j%2?teal:0x394f57,0,.3+j*.19,.085,2.96,.21,.03);
      }
      for(let j=0;j<2;j++)box(p,iron,s*1.72,5.63+j*.104,-.79,.79,.052,.59);
      for(let n=1;n<3;n++){
        const g=group(p,s*1.18,.47+n*1.52,1.96);
        for(const k of [-1,1])box(g,iron,k*.595,.328,0,.053,.51,.698);
        if(rng()<.43){
          box(g,0x53646a,0,.814,.318,1.173,.526,.052);
          for(let j=-2;j<=2;j++)box(g,pale,j*.29,.83,.365,.039,.601,.038);
          box(g,snow,0,1.14,0,1.32,.081,.801);
        }else for(let j=0;j<4;j++)box(g,0x8e573f,rng()-.5,.23+rng()*.229,.387,.094,.045,.017);
      }
    }
    const aerial=group(p,-2.36,5,.59);
    round(aerial,iron,0,.77,0,.029,1.54);
    for(let j=0;j<3;j++)box(aerial,iron,0,1+j*.21,0,1.28-j*.21,.034,.042);
    box(p,iron,0,.99,1.788,.035,1.17,.027);
    box(p,0x33474a,0,1.34,1.79,.69,.34,.028);
    box(p,0xb59967,.24,.84,1.83,.046,.183,.048);
    icicles(group(p,0,1.66,2.39),1.37,7);
  }
  function plant(p){
    rail(group(p,-1.48,4.25,1.39),10.21);
    for(let j=0;j<6;j++){
      const x=-5.75+j*1.66;
      for(const k of [-1,1])box(p,iron,x+k*.353,2.48,1.72,.043,2.39,.043);
      for(let k=-2;k<=2;k++)box(p,iron,x,2.48+k*.447,1.72,1.31,.043,.044);
      box(p,brick,x+.819,2.02,1.671,.193,4.02,.21);
    }
    for(const x of [5.51,7.81]){
      const h=x>6?8:9.58;
      for(const s of [-1,1])rod(p,iron,[x+s*.165,0,.729],[x+s*.165,h,.489],.029);
      for(let i=1;i<6;i++)round(p,iron,x,i*h/6,0,.761-.045*i,.066,.761-.045*i,16);
    }
    for(const x of [-6.6,6.6]){
      round(p,stoneGrey,x,.84,2.19,.204,1.68);
      for(const y of [.48,1.13,1.69])stone(p,0x67483d,x,y,2.19,.26);
    }
    const side=group(p,3.79,0,-.2);side.rotation.y=Math.PI/2;
    for(const x of [-.39,.39])box(side,iron,x,2.25,.214,.05,4.51,.05);
    for(let j=1;j<=14;j++)box(side,iron,0,j*.309,.216,.79,.046,.056);
  }
  return {aged,gutter,rail,icicles,fixture,housing,plant};
})();
