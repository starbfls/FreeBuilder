const atlasSunVertex=`
  uniform vec4 sunBox;
  out vec3 sunCoord;
  vec3 fromSun(vec2 p,float h){
    return vec3(.5+(p+vec2(.73,-.48)*h-sunBox.xy)*sunBox.z,.96-h/22.);
  }`;
const atlasSunFragment=`
  uniform highp sampler2DShadow sunDepth;
  uniform vec4 sunBox;
  in vec3 sunCoord;
  // Light and shadow colours are shared by terrain, architecture and rock.
  vec3 skyShade(vec3 color,float strength){
    return color*(vec3(1.)-strength*vec3(.36,.29,.17))+vec3(.014,.019,.036)*strength;
  }
  float shelter(){
    if(sunBox.w<=0.)return 0.;
    vec2 d=abs(sunCoord.xy-.5);
    float bias=.0004+min(.0025,.65*fwidth(sunCoord.z));
    vec3 sc=sunCoord-vec3(0.,0.,bias);
    float lit=texture(sunDepth,sc);
    if(sunBox.z>.023){
      vec2 stepUV=vec2(.86,.38)/float(textureSize(sunDepth,0).x);
      vec2 side=vec2(-stepUV.y,stepUV.x);
      float soft=texture(sunDepth,sc+vec3(stepUV,0.))+texture(sunDepth,sc-vec3(stepUV,0.))
                +texture(sunDepth,sc+vec3(side,0.))+texture(sunDepth,sc-vec3(side,0.));
      lit=mix(lit,.2*(lit+soft),smoothstep(.023,.037,sunBox.z));
    }
    return (1.-lit)*sunBox.w*(1.-smoothstep(.46,.5,max(d.x,d.y)));
  }`;
// Light-space depth, sampled with hardware PCF. The fallback stays bound
// when writing the map, so a framebuffer never samples its own attachment.
function atlasSun(gl){
  let map,fbo;
  const locations=new WeakMap(),T=gl.TEXTURE_2D;
  function texture(n){
    gl.activeTexture(gl.TEXTURE7);
    const t=gl.createTexture();gl.bindTexture(T,t);
    gl.texStorage2D(T,1,gl.DEPTH_COMPONENT24,n,n);
    for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,field,gl.LINEAR);
    gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    return t;
  }
  const fallback=texture(1);
  function bind(program,box,writing=false){
    if(!locations.has(program))locations.set(program,[gl.getUniformLocation(program,'sunBox'),gl.getUniformLocation(program,'sunDepth')]);
    const [bounds,depth]=locations.get(program);
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(T,writing?fallback:map||fallback);
    gl.uniform4fv(bounds,box);gl.uniform1i(depth,7);
  }
  const size=Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  function render(frame,draw){
    if(!map){
      map=texture(size);fbo=gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,map,0);
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fbo);fbo=null;
      }
    }
    if(!fbo){frame.sunBox[3]=0;return}
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.viewport(0,0,size,size);gl.clear(gl.DEPTH_BUFFER_BIT);
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  }
  return frame=>{
    const {l,r,b,t}=frame.bounds;
    const span=Math.max(r-l,b-t)+12;
    const snap=v=>Math.round(v*size/span)*span/size;
    frame.sunBox=[snap((l+r)/2+4),snap((b+t)/2-2),1/span,Math.min(1,Math.max(0,(frame.sx-24)/22))];
    frame.sun={bind,render};
  };
}
