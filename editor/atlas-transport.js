// Fit legacy vehicle meshes to the atlas road's actual rendered half-edges.
// The record stays at the hex centre so an edited bend never moves its cell.
function atlasTransport(world,roads,hydro){
  const {w,c}=world;
  function route(p,train){
    const main=roads.get(p.x,p.y,true),street=roads.get(p.x,p.y,false);
    return train?main:street||main;
  }
  function fit(p,info){
    const type=info.icon,train=railVehicles.has(type);
    const t=hydro.query(p.x,p.y);
    const vehicle={...p,vehicle:true,train,z:t?.z||0,depth:0,a:info.a,b:info.b,height:info.height,
      cells:[[0,0]],angle:p.turn*Math.PI/3,u:1,v:0};
    if(info.group==='vessels'){
      const seaOnly=['dinghy','schooner'].includes(type);
      const side=type==='dinghy';
      const q=hydro.boat(p.x,p.y,{length:2*(side?info.b:info.a),width:2*(side?info.a:info.b),
        angle:p.turn%3*Math.PI/3,reverse:p.turn>=3});
      vehicle.cells=null;vehicle.boat=true;
      const narrow=q?.type==='river'&&q.width<.32;
      const lakeOnly=type.startsWith('eg')||type.startsWith('si');
      if(!q||seaOnly&&q.type!=='sea'||q.type==='river'&&(lakeOnly||narrow))
        vehicle.error=seaOnly?'请放在开阔海面':'水面不足，请避开浅滩、瀑布和狭窄支流';
      else Object.assign(vehicle,{x:c.wrap?(q.x+w)%w:q.x,y:q.y,z:q.z,angle:q.angle+(side?Math.PI/2:0)});
    }else{
      const path=route(p,train);
      const i=Math.floor(p.y)*w+(Math.floor(p.x-.5*(Math.floor(p.y)&1))+w)%w;
      const ports=path&&roads.ports(path);
      vehicle.routeId=path?.id;
      vehicle.error=transportError(type,path&&{ports,i:{surface:path.road.surface,shape:path.road.form},
        bridge:path.deck||path.viaduct},{snow:world.ecology?.snow?.[i]>40,
        open:t?.type==='land'&&world.landform.form[i]!==3});
      if(!path&&t?.type!=='land')vehicle.error='请先铺设道路';
      if(path?.tunnel==='bore')vehicle.error='隧道内不能停放车辆';
      if(path&&!vehicle.error){
        const pieces=roads.segments(path);
        if(!pieces.length||train&&pieces.length!==2)vehicle.error='线路不完整';
        else pose(vehicle,path,ports,pieces);
      }
    }
    vehicle.u=Math.cos(vehicle.angle);vehicle.v=Math.sin(vehicle.angle);
    return vehicle;
  }
  function pose(p,path,ports,parts){
    const a=parts[0],b=parts[1],train=p.train;
    const facing=vehicleDirection(p.turn,ports[0])===ports[0];
    const turn=b?.bend?Math.abs(Math.abs(ports[0]-ports[1])-3):0;
    function at(s,i){
      const [x,y]=s.line?s.line[i]:[s.length*(1-i/8),0];
      const u=Math.cos(s.angle),v=Math.sin(s.angle);
      return [(s.ox||0)+u*x-v*y,(s.oy||0)+v*x+u*y];
    }
    const pair=parts.length===2;
    const left=at(a,train?4:7),right=pair?at(b,train?4:7):[0,0];
    const x=pair?(left[0]+right[0])/2:0,y=pair?(left[1]+right[1])/2:0;
    p.dx=x;p.dy=y;
    p.angle=Math.atan2(left[1]-right[1],left[0]-right[0])+(facing?0:Math.PI);
    p.z=a.z+(train?.034:.024);
    const slope=pair?(a.rise-b.rise)/(a.length+b.length):0;
    p.pitch=Math.atan(slope)*(facing?1:-1);
    p.scale=train?1:Math.min(pair?vehicleLength(turn,false):.8,path.road.b/.146);
    p.stretch=train?vehicleLength(turn,true)*(turn?1:a.length+b.length):1;
    p.width=train&&turn===2?.86:1;
    if(train&&turn){
      p.bars=[a,b].map((s,i)=>{
        const [u,v]=at(s,0),sign=(i===0)===facing?1:-1;
        const sx=x+sign*Math.cos(p.angle)*p.stretch*.41,sy=y+sign*Math.sin(p.angle)*p.stretch*.41;
        return {x:(u+sx)/2,y:(v+sy)/2,z:p.z+.124,length:Math.hypot(u-sx,v-sy),angle:Math.atan2(v-sy,u-sx)};
      });
    }
  }
  return {fit};
}
