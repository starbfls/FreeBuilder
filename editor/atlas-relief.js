// A single instanced grid per view. Heights and surface colours are uploaded
// once per world/layer, never rebuilt on a pan. No individual tile objects.
function atlasRelief(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)throw Error('此设备不支持 WebGL 2');
  const setupSun=atlasSun(gl),program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    ${atlasProjectionShader}
    ${atlasSunVertex}
    uniform float baseX;
    uniform sampler2D terrain;
    uniform vec2 size,screen,origin,scale;
    uniform ivec3 chunks;
    uniform int divisions;
    uniform float morph;
    uniform bool flatView;
    out vec2 uv;
    out vec3 surface;
    const vec2 rim[7]=vec2[7](vec2(0),vec2(0,-2),vec2(.5,-1),vec2(.5,1),vec2(0,2),vec2(-.5,1),vec2(-.5,-1));
    float lineHeight(float x,float row){
      row=clamp(row,0.,size.y-1.);
      return textureLod(terrain,vec2(x-.5*mod(row,2.),row+.5)/size,0.).r;
    }
    void main(){
      int side=divisions+1;
      vec2 chunk=vec2(chunks.xy+ivec2(gl_InstanceID%chunks.z,gl_InstanceID/chunks.z));
      vec2 local=vec2(gl_VertexID%side,gl_VertexID/side)/float(max(1,divisions));
      vec2 pos=min((chunk+local)*32.,size);
      bool hex=divisions==0;
      if(hex){
        int i=gl_VertexID/7;
        vec2 cell=chunk*32.+vec2(i%32,i/32);
        if(any(greaterThanEqual(cell,size))){
          gl_Position=vec4(2.,2.,2.,1.);return;
        }
        vec2 offset=rim[gl_VertexID%7];
        pos=cell+vec2(.5+.5*mod(cell.y,2.)+offset.x,.5);
        // Integer sixths give both neighbours bit-identical shared corners.
        pos.y=(pos.y*6.+offset.y*2.)/6.;
      }
      uv=pos/size;
      float height=textureLod(terrain,uv,0.).r;
      // At a level boundary new vertices start on the old triangle edges.
      if(hex){
        float row=floor(pos.y-.5);
        float z=mix(lineHeight(pos.x,row),lineHeight(pos.x,row+1.),fract(pos.y-.5));
        height=mix(height,z,morph);
      }else if(morph<1.){
        vec2 delta=mod(local*float(divisions),2.)*(32./float(divisions));
        delta.y=-delta.y;
        vec2 a=clamp(pos-delta,vec2(0.),size)/size;
        vec2 b=clamp(pos+delta,vec2(0.),size)/size;
        float parent=.5*(textureLod(terrain,a,0.).r+textureLod(terrain,b,0.).r);
        height=mix(parent,height,morph);
      }
      float elevation=flatView?0.:height*min(11.,size.x*.022);
      surface=vec3(pos.x,elevation,pos.y*.866);
      gl_Position=projectScene(pos,elevation,origin,screen,scale.x);
      sunCoord=fromSun(pos+vec2((origin.x-baseX)/scale.x,0.),elevation);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    ${atlasSunFragment}
    uniform sampler2D paint,terrain;
    uniform float understory;
    uniform bool grid,wrapped;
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
      float sunlight=dot(n,normalize(vec3(-.73,1.,.416)));
      vec3 rgb=texture(paint,uv).rgb;
      // Replace the dark forest tint under individual crowns with forest floor.
      vec4 relief=texture(terrain,uv);
      vec4 pool=vec4(0.);
      if(natural)rgb=ground(rgb,relief,pool);
      float woods=relief.g;
      float land=1.-smoothstep(.01,.08,rgb.b-rgb.g);
      rgb+=understory*woods*land*vec3(.054,.031,-.018);
      if(natural&&paved&&zoom>9.)rgb=surroundings(rgb,uv*size,relief);
      if(!flatView){
        if(natural){
          float sun=max(0.,sunlight);
          rgb*=vec3(.71,.76,.85)+vec3(.46,.35,.19)*sun;
          rgb+=vec3(.041,.032,.016)*sun*(1.-rgb);
        }else rgb*=vec3(1.055,1.021,.954)*clamp(.65+.47*sunlight,.46,1.15);
        if(natural){
          rgb=mix(rgb,pool.rgb,pool.a);
          vec4 stream=texture(rivers,uv);
          vec3 farColor=mix(rgb,stream.rgb,stream.a);
          if(zoom>5.)rgb=mix(farColor,watercourse(rgb,vec2(wrapped?fract(uv.x):uv.x,uv.y)*size,relief),smoothstep(5.,14.,zoom));
          else rgb=farColor;
        }
      }
      if(grid&&zoom>=6.){
        vec2 p=uv*size;
        float nearest=3.;
        for(int i=-1;i<=1;i++){
          float row=floor(p.y)+float(i),shift=mod(row,2.)*.5;
          vec2 q=abs(vec2(fract(p.x-shift)-.5,p.y-row-.5));
          float edge=max(q.x,q.x*.5+.75*q.y);
          nearest=min(nearest,edge);
        }
        float line=1.-smoothstep(.0,.95/zoom,.5-nearest);
        rgb=mix(rgb,vec3(.17,.24,.14),.38*line*smoothstep(6.,16.,zoom));
      }else if(grid){
        vec2 p=uv*size/32.;
        vec2 edge=abs(fract(p+.5)-.5)/fwidth(p);
        rgb=mix(rgb,vec3(1.,.98,.85),.5*(1.-smoothstep(.15,.85,min(edge.x,edge.y))));
      }
      result=vec4(skyShade(rgb,shelter()),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u=name=>gl.getUniformLocation(program,name);
  const uniforms=Object.fromEntries('lens baseX size screen origin scale chunks divisions grid wrapped paved morph understory natural zoom flatView seconds'.split(' ').map(k=>[k,u(k)]));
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
  gl.activeTexture(gl.TEXTURE8);
  gl.bindTexture(target,gl.createTexture());
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(u('sod'),8);
  let lastPaving;
  const pavement=gl.createTexture();
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(target,pavement);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(target,0,gl.RG8,1,1,0,gl.RG,gl.UNSIGNED_BYTE,null);
  gl.uniform1i(u('lots'),9);
  function updatePaving(world,paving){
    gl.uniform1i(uniforms.paved,!!paving?.pixels);
    if(!paving?.pixels||lastPaving===paving&&!paving.dirty)return;
    const {w,h}=world;
    gl.activeTexture(gl.TEXTURE9);
    gl.bindTexture(target,pavement);
    if(lastPaving!==paving){
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texImage2D(target,0,gl.RG8,w,h,0,gl.RG,gl.UNSIGNED_BYTE,paving.pixels);
      lastPaving=paving;
    }else{
      const {x,y,r,b}=paving.dirty;
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH,w);
      gl.texSubImage2D(target,0,x,y,r-x+1,b-y+1,gl.RG,gl.UNSIGNED_BYTE,paving.pixels,2*(y*w+x));
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);
    }
    paving.dirty=null;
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
  // One reusable index buffer for 32 × 32 hexes per visible chunk.
  const fans=new Uint16Array(32*32*18);
  for(let i=0;i<1024;i++)for(let j=0;j<6;j++)
    fans.set([7*i,7*i+1+j,7*i+1+(j+1)%6],18*i+3*j);
  meshes.set(0,gl.createBuffer());
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,meshes.get(0));
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,fans,gl.STATIC_DRAW);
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
      gl.activeTexture(gl.TEXTURE8);
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,world.c.wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texImage2D(target,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,atlasSod(world));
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
    setupSun(frame);
    const stats={riverBytes,flowing:false,trees:0,plants:0};
    const natural=!flat&&layerName==='terrain';
    let drawRocks,drawModels;
    if(natural&&sx>6){
      landmarks??=atlasLandmarks(gl,world,heights,core.hash(world.c.seed+'|sculpt'));
      drawRocks=landmarks.prepare(frame,stats);
    }
    if(natural&&(sx>9||sx>1&&frame.lots?.occupied)){
      if(!forest){forest=atlasForest(gl,core.ecology,core.hash);forest.reset(world)}
      drawModels=forest.prepare(world,heights,frame,W,H,stats,landmarks?.lift);
    }else frame.sunBox[3]=0;
    gl.useProgram(program);
    frame.sun.bind(program,frame.sunBox);
    updatePaving(world,natural?frame.lots?.paving:null);
    gl.uniform4fv(uniforms.lens,frame.lens);gl.uniform1f(uniforms.baseX,x);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(uniforms.flatView,flat);
    gl.uniform1i(uniforms.natural,layerName==='terrain');
    if(!flat&&layerName==='terrain'&&sx>5&&makeIndex)uploadCurves(w,h);
    gl.uniform1f(uniforms.seconds,frame.seconds||0);
    gl.uniform1f(uniforms.zoom,sx);
    const hex=!flat&&sx>=6;
    const side=hex?0:flat||sx<1.6?8:sx<4?16:32;
    const count=hex?fans.length:side*side*6;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,meshes.get(side));
    gl.uniform1i(uniforms.divisions,side);
    const blend=hex?(sx-6)/2:side===8?1:side===16?(sx-1.6)/1.2:(sx-4)/2;
    gl.uniform1f(uniforms.morph,Math.min(1,blend));
    gl.uniform1i(uniforms.grid,grid);
    gl.uniform1i(uniforms.wrapped,world.c.wrap);
    gl.uniform1f(uniforms.understory,!flat&&layerName==='terrain'?Math.min(1,Math.max(0,(sx-10)/20)):0);
    gl.uniform2f(uniforms.size,w,h);gl.uniform2f(uniforms.screen,W,H);
    gl.uniform2f(uniforms.scale,sx,sy);
    const pad=hex?1:0;
    const {l:L,r:R,t:T,b:B}=frame.bounds;
    const l=L-pad,r=R+pad,t=T-pad,b=B+pad;
    const top=Math.max(0,Math.floor(t/32));
    const rows=Math.min(Math.ceil(h/32),Math.ceil(b/32))-top;
    let visible=0;
    for(let j=frame.repeat?Math.floor(l/w):0;j<=(frame.repeat?Math.floor(r/w):0);j++){
      const left=x+j*width;
      const start=Math.max(0,Math.floor((l-j*w)/32));
      const cols=Math.min(Math.ceil(w/32),Math.ceil((r-j*w)/32))-start;
      if(rows<=0||cols<=0)continue;
      gl.uniform2f(uniforms.origin,left,y);
      gl.uniform3i(uniforms.chunks,start,top,cols);
      gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0,rows*cols);
      visible+=rows*cols;
    }
    Object.assign(stats,{visible,riverBytes,flowing:natural&&sx>24&&riverVisible?.(frame),hex,triangles:visible*count/3});
    drawRocks?.();drawModels?.();
    return stats;
  }
  return {upload,draw,reset(){previous=null}};
}
