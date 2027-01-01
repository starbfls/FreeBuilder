// Atlas units: horizontal spacing 1, row spacing sqrt(3)/2. Camera space
// is shared by terrain, instanced meshes, labels and construction tools.
const atlasProjectionShader=`
  uniform vec4 lens;
  vec4 projectScene(vec2 ground,float z,vec2 origin,vec2 screen,float zoom){
    vec2 d=(origin-screen*.5)/zoom+ground*vec2(1.,.866*lens.z);
    d.y/=lens.z;
    vec2 v=mat2(lens.x,lens.y,-lens.y,lens.x)*d;
    vec2 xy=vec2(v.x,v.y*lens.z-z*lens.w);
    float depth=v.y*lens.w+z*lens.z;
    return vec4(xy*zoom/screen*vec2(2.,-2.),-depth/(40.+screen.y/zoom),1.);
  }`;
function atlasCamera(frame,angle,pitch){
  const {x,y,W,H,sx,sy}=frame;
  const c=Math.cos(angle),s=Math.sin(angle),sin=sy/(sx*.866),cos=Math.cos(pitch);
  const midX=(W*.5-x)/sx,midY=(H*.5-y)/sy;
  const flat=(u,v)=>[c*u-s*v*.866,s*u/.866+c*v];
  const unturn=(u,v)=>[c*u+s*v*.866,-s*u/.866+c*v];
  function project(u,v,z=0){
    const [a,b]=flat(u-midX,v-midY);
    return [W*.5+a*sx,H*.5+b*sy-z*sx*cos];
  }
  function ray(px,py,z=0){
    const [u,v]=unturn((px-W*.5)/sx,(py-H*.5+z*sx*cos)/sy);
    return [midX+u,midY+v];
  }
  const corners=[];
  for(const a of [0,W])for(const b of [0,H])corners.push(ray(a,b,0),ray(a,b,15));
  const us=corners.map(v=>v[0]),vs=corners.map(v=>v[1]);
  const bounds={l:Math.min(...us),r:Math.max(...us),t:Math.min(...vs),b:Math.max(...vs)};
  return {angle,pitch,lens:[c,s,sin,cos],project,ray,unturn,flat,bounds,midX,midY};
}
