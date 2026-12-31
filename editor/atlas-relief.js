// A single instanced grid per view. Heights and surface colours are uploaded
// once per world/layer, never rebuilt on a pan. No individual tile objects.
function atlasRelief(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)throw Error('此设备不支持 WebGL 2');
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    uniform sampler2D terrain;
    uniform vec2 size,screen,origin,scale;
    uniform ivec3 chunks;
    uniform int divisions;
    uniform float morph;
    uniform bool flatView;
    out vec2 uv;
    out vec3 surface;
    void main(){
      int side=divisions+1;
      vec2 chunk=vec2(chunks.xy+ivec2(gl_InstanceID%chunks.z,gl_InstanceID/chunks.z));
      vec2 local=vec2(gl_VertexID%side,gl_VertexID/side)/float(divisions);
      vec2 pos=min((chunk+local)*32.,size);
      uv=pos/size;
      float height=textureLod(terrain,uv,0.).r;
      // At a level boundary new vertices start on the old triangle edges.
      if(morph<1.){
        vec2 delta=mod(local*float(divisions),2.)*(32./float(divisions));
        delta.y=-delta.y;
        vec2 a=clamp(pos-delta,vec2(0.),size)/size;
        vec2 b=clamp(pos+delta,vec2(0.),size)/size;
        float parent=.5*(textureLod(terrain,a,0.).r+textureLod(terrain,b,0.).r);
        height=mix(parent,height,morph);
      }
      float elevation=flatView?0.:height*min(11.,size.x*.022);
      surface=vec3(pos.x,elevation,pos.y*.866);
      vec2 pixel=origin+pos*scale-vec2(0.,elevation*scale.x*.68);
      gl_Position=vec4((pixel/screen*2.-1.)*vec2(1.,-1.),.85-1.6*uv.y-elevation*.01,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    uniform sampler2D paint,terrain;
    uniform float understory;
    uniform bool grid;
    uniform vec2 size;
    in vec2 uv;
    in vec3 surface;
    out vec4 result;
    ${atlasSurfaceShader}
    ${atlasRiverShader}
    void main(){
      vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
      if(natural&&!flatView){
        // Use the continuous height field for light, not the diagonal of each triangle.
        vec2 stepUV=vec2(.61)/size;
        float dx=texture(terrain,uv-vec2(stepUV.x,0.)).r-texture(terrain,uv+vec2(stepUV.x,0.)).r;
        float dz=texture(terrain,uv-vec2(0.,stepUV.y)).r-texture(terrain,uv+vec2(0.,stepUV.y)).r;
        float rise=min(11.,size.x*.022);
        n=normalize(vec3(dx*rise,1.22,dz*rise/.866));
      }
      float sunlight=dot(n,normalize(vec3(-.6,.85,-.45)));
      vec3 rgb=texture(paint,uv).rgb;
      // Replace the dark forest tint under individual crowns with forest floor.
      vec4 relief=texture(terrain,uv);
      if(natural)rgb=ground(rgb,relief);
      float woods=relief.g;
      float land=1.-smoothstep(.01,.08,rgb.b-rgb.g);
      rgb+=understory*woods*land*vec3(.18,.115,-.04);
      if(!flatView){
        rgb*=clamp(.65+.47*sunlight,.46,1.15);
        if(natural){
          vec4 stream=texture(rivers,uv);
          vec3 farColor=mix(rgb,stream.rgb,stream.a);
          if(zoom>5.)rgb=mix(farColor,watercourse(rgb,uv*size,relief),smoothstep(5.,14.,zoom));
          else rgb=farColor;
        }
      }
      if(grid){
        vec2 p=uv*size/32.;
        vec2 edge=abs(fract(p+.5)-.5)/fwidth(p);
        rgb=mix(rgb,vec3(1.,.98,.85),.5*(1.-smoothstep(.15,.85,min(edge.x,edge.y))));
      }
      result=vec4(rgb,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u=name=>gl.getUniformLocation(program,name);
  const uniforms=Object.fromEntries('size screen origin scale chunks divisions grid morph understory natural zoom flatView seconds'.split(' ').map(k=>[k,u(k)]));
  const target=gl.TEXTURE_2D;
  for(const [unit,name] of ['terrain','paint','fields','grain','rivers','riverIndex','riverLines'].entries()){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(target,gl.createTexture());
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(unit>=5){
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texImage2D(target,0,gl.RGBA32F,1,1,0,gl.RGBA,gl.FLOAT,null);
    }
    gl.uniform1i(u(name),unit);
  }
  const meshes=new Map();
  for(const side of [8,16,32]){
    const buffer=gl.createBuffer(),indices=new Uint16Array(side*side*6);
    let at=0;
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const a=y*(side+1)+x,b=a+side+1;
      indices.set([a,b,a+1,b,b+1,a+1],at);at+=6;
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    meshes.set(side,buffer);
  }
  gl.enable(gl.DEPTH_TEST);
  const map=document.createElement('canvas'),ctx=map.getContext('2d');
  let previous=null,layerName,heights,forest,landmarks,makeIndex,riverVisible,riverBytes=0;
  function uploadCurves(w,h){
    const {cells,lines,visible}=makeIndex();riverVisible=visible;
    gl.activeTexture(gl.TEXTURE5);
    gl.texImage2D(target,0,gl.RG32F,w,h,0,gl.RG,gl.FLOAT,cells);
    gl.activeTexture(gl.TEXTURE6);
    gl.texImage2D(target,0,gl.RGBA32F,1024,lines.length/4096,0,gl.RGBA,gl.FLOAT,lines);
    riverBytes=cells.byteLength+lines.byteLength;
    makeIndex=null;
  }
  function upload(world,paper,waterways,layer){
    const {w,h,water,elevation}=world;
    if(previous!==elevation){
      makeIndex=waterways.index;riverVisible=null;riverBytes=0;
      heights=new Uint8Array(w*h);
      for(let i=0;i<heights.length;i++){
        const z=water.kind[i]===2?water.surface[i]:elevation[i];
        heights[i]=Math.round(255*Math.min(1,Math.max(0,z)/4800));
      }
      waterways.hydro.setHeights(heights);
      forest?.reset(world);
      landmarks?.dispose();landmarks=null;
      gl.activeTexture(gl.TEXTURE0);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
      const relief=new Uint8Array(w*h*4);
      for(let i=0;i<heights.length;i++){
        relief[i*4]=heights[i];
        relief[i*4+1]=Math.round(world.ecology.canopy[i]*2.55);
        relief[i*4+2]=Math.round(world.ecology.snow[i]*2.55);
        relief[i*4+3]=elevation[i]<=0&&water.kind[i]!==2?255:0;
      }
      gl.texImage2D(target,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,relief);
      gl.activeTexture(gl.TEXTURE2);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texImage2D(target,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,atlasSurfaceFields(world));
      gl.activeTexture(gl.TEXTURE3);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(target,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,atlasSurfaceGrain(core.hash(world.c.seed+'|surface')));
      gl.generateMipmap(target);
      map.width=2*w;map.height=2*h;
      waterways(ctx,'terrain',0,0,2,2,map.width,map.height,world.c.wrap);
      gl.activeTexture(gl.TEXTURE4);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
    }
    if(previous===elevation&&layerName===layer)return;
    map.width=2*w;map.height=2*h;
    ctx.drawImage(paper,0,0,map.width,map.height);
    if(layer!=='terrain')waterways(ctx,layer,0,0,2,2,map.width,map.height,false);
    gl.activeTexture(gl.TEXTURE1);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
    previous=elevation;layerName=layer;
  }
  function draw(world,frame,grid,flat=false){
    const {w,h}=world,{x,y,sx,sy,width}=frame,W=frame.W,H=frame.H;
    gl.useProgram(program);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(uniforms.flatView,flat);
    gl.uniform1i(uniforms.natural,layerName==='terrain');
    if(!flat&&layerName==='terrain'&&sx>5&&makeIndex)uploadCurves(w,h);
    gl.uniform1f(uniforms.seconds,frame.seconds||0);
    gl.uniform1f(uniforms.zoom,sx);
    const side=flat||sx<1.6?8:sx<4?16:32;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,meshes.get(side));
    gl.uniform1i(uniforms.divisions,side);
    const blend=side===8?1:side===16?(sx-1.6)/1.2:(sx-4)/2;
    gl.uniform1f(uniforms.morph,Math.min(1,blend));
    gl.uniform1i(uniforms.grid,grid);
    gl.uniform1f(uniforms.understory,!flat&&layerName==='terrain'?Math.min(1,Math.max(0,(sx-10)/20)):0);
    gl.uniform2f(uniforms.size,w,h);gl.uniform2f(uniforms.screen,W,H);
    gl.uniform2f(uniforms.scale,sx,sy);
    const top=Math.max(0,Math.floor(-y/sy/32));
    const rows=Math.min(Math.ceil(h/32),Math.ceil(((H-y)/sy+14)/32))-top;
    let visible=0;
    for(let j=frame.repeat?Math.floor(-x/width):0;j<=(frame.repeat?Math.floor((W-x)/width):0);j++){
      const left=x+j*width;
      const start=Math.max(0,Math.floor(-left/sx/32));
      const cols=Math.min(Math.ceil(w/32),Math.ceil((W-left)/sx/32))-start;
      if(rows<=0||cols<=0)continue;
      gl.uniform2f(uniforms.origin,left,y);
      gl.uniform3i(uniforms.chunks,start,top,cols);
      gl.drawElementsInstanced(gl.TRIANGLES,side*side*6,gl.UNSIGNED_SHORT,0,rows*cols);
      visible+=rows*cols;
    }
    const stats={visible,riverBytes,flowing:!flat&&layerName==='terrain'&&sx>24&&riverVisible?.(frame),triangles:visible*side*side*2,trees:0,plants:0};
    if(!flat&&layerName==='terrain'&&sx>6){
      landmarks??=atlasLandmarks(gl,world,heights,core.hash(world.c.seed+'|sculpt'));
      landmarks.draw(frame,stats);
    }
    if(!flat&&layerName==='terrain'&&(sx>9||sx>1&&frame.lots?.occupied)){
      if(!forest){
        forest=atlasForest(gl,core.ecology,core.hash);
        forest.reset(world);
      }
      forest.draw(world,heights,frame,W,H,stats,landmarks?.lift);
    }
    return stats;
  }
  return {upload,draw,reset(){previous=null}};
}
