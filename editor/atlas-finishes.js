// Cached once per model variant. Two bytes per corner, independent of instance count.
const skyMaterial={paint:0,timber:1,masonry:2,tile:3,metal:4,window:5,canvas:6,leaf:7};
function skyFinish(vertices,ends,glass,kind,variant,tags){
  const v=new Float32Array(vertices),finish=new Uint8Array(2*v.length/13);
  const terrace=['victorian','edward','arcade'].includes(kind);
  const walls=new Map([[0xa85840,0xffdbad],[0x985038,0xffecce],[0xb86850,0xfacea2],
    [0x804030,0xecaf88],[0x904830,0xffdec0],[0xa87060,0xffe6be],[0x886048,0xeeb897],
    [0x984830,0xf5c299],[0x789088,0xb0d4c6],[0x884030,0xffdaad]]);
  const slate=kind==='edward'||(kind==='victorian'&&variant===1);
  const roof=slate?0x508998:0xd76242;
  function classify(c,n,y){
    if(terrace){
      if(walls.has(c))return [walls.get(c),0];
      if((c===0x384050||c===0x304050)&&y>.85)return [roof,3];
      if(kind==='arcade'&&y>.23&&y<.31){
        if(c===0xf0d8a8)return [0xfff1d4,6];
        if(c===0x385060)return [0x419caf,6];
        if(c===0x406048)return [0x58ab88,6];
        if(c===0x506050)return [0xffb640,6];
        if(c===0x904048)return [0xf46551,6];
      }
      if(c===0x203038&&y>.84)return [slate?0x325967:0x9b4436,4];
      if([0xe0c098,0xe0c898,0xe0c8a8,0xd0b890].includes(c))return [0xffefd1,2];
      if([0xf8c068,0xf8c880,0xf8c878,0x406060,0x506870].includes(c))return [c===0x406060?0x467687:c===0x506870?0x608896:0xffcb80,5];
    }
    const r=c>>16,g=c>>8&255,b=c&255;
    if(g>r+6&&g>b+10)return [c,7];
    if(n>.3&&n<.97&&y>.22&&(r>g*1.35||b>r*1.1))return [c,3];
    if(r>g*1.21&&g>b*1.14&&r<192)return [c,1];
    if(Math.max(r,g,b)<92)return [c,4];
    return [c,Math.abs(r-b)<38?2:0];
  }
  // Rasterise opaque surfaces into a small local occupancy volume. Sample
  // the outward hemisphere so a flat wall cannot shadow its own face.
  const N=48,S=N*N,grid=new Uint8Array(N*S);
  let extent=.43;
  for(let i=0;i<ends[2]*13;i+=13)extent=Math.max(extent,Math.abs(v[i]),Math.abs(v[i+2]),v[i+1]<0?-v[i+1]*5:v[i+1]*.5);
  const scale=18/extent;
  const index=(x,y,z)=>Math.round(x*scale)+24+(7+Math.round(y*scale))*N+(24+Math.round(z*scale))*S;
  for(let i=0;i<ends[2]*13;i+=39){
    const x=v[i],y=v[i+1],z=v[i+2],a=v[i+13]-x,b=v[i+14]-y,c=v[i+15]-z,
      d=v[i+26]-x,e=v[i+27]-y,f=v[i+28]-z;
    const steps=Math.ceil(Math.sqrt(Math.max(a*a+b*b+c*c,d*d+e*e+f*f))*scale*1.3)||1;
    for(let j=0;j<=steps;j++)for(let k=0;k<=steps-j;k++)
      grid[index(x+(a*j+d*k)/steps,y+(b*j+e*k)/steps,z+(c*j+f*k)/steps)]=1;
  }
  for(let i=0;i<v.length;i+=39){
    const tint=Math.round(v[i+9]*255)*65536+Math.round(v[i+10]*255)*256+Math.round(v[i+11]*255);
    const nx=v[i+6],ny=v[i+7],nz=v[i+8];
    const [color,type]=tags.has(i)?[tint,tags.get(i)]:classify(tint,ny,(v[i+1]+v[i+14]+v[i+27])/3);
    const axis=Math.abs(ny)>.58?N:Math.abs(nx)>Math.abs(nz)?1:S;
    const du=axis===1?N:1,dv=axis===S?N:S;
    for(let j=i;j<i+39;j+=13){
      const o=index(v[j]+1.45*nx/scale,v[j+1]+1.45*ny/scale,v[j+2]+1.45*nz/scale);
      const blockers=grid[o+du]+grid[o-du]+grid[o+dv]+grid[o-dv]
        +.5*(grid[o+2*du]+grid[o-2*du]+grid[o+2*dv]+grid[o-2*dv]);
      const floor=Math.max(0,1-Math.max(0,v[j+1])/.08);
      finish[j/13*2]=Math.round(255*Math.max(.64,1-.063*blockers-.14*floor));
      finish[j/13*2+1]=j>=ends[2]*13?5:type;
      v[j+9]=(color>>16)/255;v[j+10]=(color>>8&255)/255;v[j+11]=(color&255)/255;
    }
  }
  return {vertices:v,ends,glass,finish};
}

// Thin chamfers are real geometry. The six inset faces, twelve edges and
// eight corner triangles share one LOD anchor, including on pitched roofs.
function skyParts(face){
  const M=skyMaterial;
  function block(x,y,z,w,h,d,color,material,r=.003,tilt=0){
    const center=[x,y,z],co=Math.cos(tilt),si=Math.sin(tilt);
    r=Math.min(r,w*.24,h*.24,d*.24);
    function point(mask,axis){
      const a=(mask&1?1:-1)*(w/2-(axis===0?0:r));
      const b=(mask&2?1:-1)*(h/2-(axis===1?0:r));
      const c=(mask&4?1:-1)*(d/2-(axis===2?0:r));
      return [x+a,y+co*b-si*c,z+si*b+co*c];
    }
    const p=Array.from({length:8},(_,m)=>[0,1,2].map(a=>point(m,a)));
    function panel(a,b,c,d){
      const u=b.map((t,i)=>t-a[i]),v=c.map((t,i)=>t-a[i]);
      const dot=u.reduce((s,_,i)=>s+(a[i]-center[i])*(u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),0);
      if(dot<0)[a,c]=[c,a];
      face(a,b,c,d,color,center,material);
    }
    for(let i=0;i<3;i++){
      const j=(i+1)%3,k=(i+2)%3;
      for(const m of [0,1<<i])panel(p[m][i],p[m|1<<j][i],p[m|1<<j|1<<k][i],p[m|1<<k][i]);
      if(r)for(let m=0;m<8;m++)if(!(m&1<<k))panel(p[m][i],p[m][j],p[m|1<<k][j],p[m|1<<k][i]);
    }
    if(r)for(const corners of p)panel(...corners);
  }
  function windowBox(x,y,z,w,h){
    const trim=0xffe5b4;
    block(x,y,z,w,h,.015,0x674533,M.timber);
    block(x,y,z+.008,w-.018,h-.018,.008,0x79aec1,M.window,.001);
    for(const s of [-1,1]){
      block(x+s*(w-.011)/2,y,z+.012,.011,h,.012,trim,M.paint);
      block(x,y+s*(h-.011)/2,z+.012,w,.011,.012,trim,M.paint);
    }
    block(x,y,z+.014,.006,h,.006,trim,M.paint,0);
    block(x,y+.011,z+.014,w,.006,.006,trim,M.paint,0);
    block(x,y-h/2,z+.018,w+.024,.012,.044,0xf9d79c,M.masonry);
  }
  function planter(x,y,z,w){
    block(x,y,z,w,.032,.044,0xb55d39,M.timber);
    block(x,y+.013,z,w+.008,.008,.048,0xf7b775,M.paint);
    for(let i=0;i<7;i++){
      const a=x+w*(i-3)/7,b=y+.029+.006*Math.cos(i*4);
      block(a,b,z,.03,.023,.03,i%2?0x619339:0x83a948,M.leaf,.006);
      block(a,b+.012,z+.009,.016,.018,.018,[0xff6070,0xfff3c1,0xffb424][i%3],M.paint,.005);
    }
  }
  function chimney(x,y,z){
    block(x,y,z,.082,.29,.085,0xe0aa84,M.masonry,.006);
    block(x,y+.137,z,.105,.024,.109,0xffe4bc,M.masonry);
    block(x,y+.158,z,.06,.025,.06,0x99432b,M.tile);
    block(x,y+.172,z,.04,.004,.04,0x493937,M.metal,0);
  }
  function entry(x,y,z,w,h,wood){
    block(x,y,z,w,h,.018,wood,M.timber);
    for(const s of [-1,1])block(x+s*w/2,y,z+.01,.013,h,.024,0xf5c992,M.timber);
    block(x,y+h/2,z+.012,w+.032,.016,.03,0xffdcab,M.timber);
    block(x+w*.28,y,z+.02,.014,.014,.017,0xe9aa54,M.metal);
  }
  function awning(x,y,z,w,length,angle,color){
    block(x,y,z,w,.019,length,color,M.canvas,.004,angle);
    const front=z+Math.cos(angle)*length/2;
    block(x,y-Math.sin(angle)*length/2-.009,front,w,.022,.008,0xffe6bb,M.canvas);
    for(const s of [-1,1])block(x+s*(w/2-.014),y-.134,front-.01,.016,.27,.016,0x71412b,M.timber);
  }
  return {block,windowBox,planter,chimney,entry,awning};
}
