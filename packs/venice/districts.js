// Both halves use the same odd-row coordinates. X=0 / X=1 is the join.
function veniceRegion(east){
  const grid=new Map(),props=[],busy=new Set(),rng=randomSource(east?302:107);
  const xOf=(q,r)=>q+Math.floor(r/2),inside=(q,r)=>(xOf(q,r)>0)===east;
  function set(q,r,type){
    if(!inside(q,r))return;
    const i=tile(q,r,type);
    if(isWater(type))i.ground={type:type==='sea'?'sand':'vePave',rot:0};
    grid.set(hexKey(i),i);
  }
  // Irregular lagoon margin, wooded eastern fork and a separate Giudecca.
  for(let r=-10;r<=10;r++)for(let x=-32;x<=20;x++){
    const q=x-Math.floor(r/2),u=x+(r&1)*.5;
    const body=((u+1.54)/14.44)**2+((r+.53-1.47*Math.sin(u*.243))/7.146)**2;
    const tail=u>10&&u<19&&Math.abs(r-1)<1.76+(u-10)*.562&&Math.abs(r-1)>(u-14)*.718;
    const island=u>=-12&&u<3&&Math.abs(r-7.37-.88*Math.cos(u*.3))<1.04;
    const giorgio=(u-6.82)**2+(r-6.77)**2<3.52;
    const mainland=u<-26+Math.cos(r*.82)&&r<-1;
    if(x<-18&&(r> -2||r< -8)&&!mainland)continue;
    if(r===-10&&Math.abs(u)>12||r===10&&Math.abs(u)>12)continue;
    set(q,r,mainland?'veGarden':body<1||tail||island||giorgio?u>14?'veGarden':'vePave':'sea');
  }
  function put(q,r,type,rot=0){
    const i=tile(q,r,type,rot);
    for(const c of occupied(i)){
      const key=hexKey(c);
      if(!inside(c.q,c.r)||busy.has(key))throw Error('Venice footprint '+type+' '+key);
      busy.add(key);
      if((venicePack.boats[type]||type==='vePier')&&!isWater(grid.get(key)?.type))set(c.q,c.r,'sea');
      if(!venicePack.boats[type]&&!venicePack.bridges[type]&&!['vePosts','vePier'].includes(type))set(c.q,c.r,'vePave');
    }
    props.push(i);
  }
  function run(q,r,d,n,type){
    const [a,b]=directions[d];
    for(let j=0;j<n;j++){
      const u=q+j*a,v=r+j*b;
      if(grid.get(u+','+v)?.type!=='veGrand')set(u,v,type);
    }
  }
  run(-13,-4,0,11,'veGrand');
  run(-3,-4,4,8,'veGrand');
  run(-10,3,0,13,'veGrand');
  run(2,3,5,3,'veGrand');
  run(-12,-3,5,7,'veRio');run(-11,0,0,5,'veLane');
  run(-6,-7,5,4,'veRio');run(-9,-1,5,4,'veLane');
  run(-3,-1,0,11,'veRio');run(-1,-6,5,6,'veLane');
  run(4,-6,5,6,'veLane');run(10,-4,5,8,'veRio');
  run(11,2,0,5,'veLane');run(13,-3,5,5,'veLane');
  if(!east){
    for(let q=-29;q<=-11;q++){
      const i=tile(q,-6,'vePave');
      if(q<=-25||q>=-12)set(q,-6,'vePave');else set(q,-6,'sea');
      props.push(makePath(q,-6,'rail','straight',0));busy.add(hexKey(i));
    }
    for(let q=-14;q<=-8;q++)set(q,-5,'vePave');
    put(-9,-6,'veStation');put(-27,-7,'veFrari');put(-26,-4,'veCasa');
    put(-7,-3,'veGold',3);put(-10,-2,'veHotel',3);
    put(-5,0,'veMarket');put(-3,1,'veWell');put(-6,2,'vePalace');
    put(-14,1,'veFrari');put(-8,5,'veCypress');put(-6,5,'veTables');
    put(-10,7,'veKiln');put(-12,7,'veYard');put(-4,-6,'vePergola');put(-5,-6,'veClock');
  }else{
    for(let r=1;r<=4;r++)for(let q=4;q<=9;q++)set(q,r,'vePiazza');
    put(6,1,'veMarco');put(8,3,'veDoge');put(4,3,'veCampanile');
    for(const [q,r] of [[2,6],[1,5],[0,5],[0,6],[3,6],[6,5],[7,5],[8,5],[5,6],[6,6]])set(q,r,'sea');
    put(1,1,'veFenice');put(5,3,'veLion');
    put(4,1,'veClock');put(6,3,'vePigeons');put(6,4,'veLamp');
    put(4,5,'veSalute');put(3,7,'veGiorgio');put(5,7,'veCypress');
    put(11,0,'veArsenal');put(12,1,'veYard');
    put(6,-4,'veKiln');put(6,-2,'vePalace');put(7,-2,'veCafe');
    put(9,1,'veHotel');put(9,5,'vePier');put(8,6,'veRoyal');
  }
  const plan=planRoads([...grid.values(),...props]);
  const free=[...grid.values()].filter(i=>{
    const ports=plan.hydro.get(hexKey(i))?.ports;
    return ports?.length===2&&ports[1]-ports[0]===3;
  });
  function crossing(id,q,r,kind){
    const distance=i=>Math.hypot(i.q-q+(i.r-r)/2,i.r-r);
    const i=free.filter(i=>i.type===kind&&!busy.has(hexKey(i))).sort((a,b)=>distance(a)-distance(b))[0];
    if(!i)return;
    put(i.q,i.r,id);
    if(!venicePack.bridges[id])return;
    const d=plan.hydro.get(hexKey(i)).ports[0];
    for(let j=1;j<=5;j++)if(j!==3)busy.add(neighbour(i,d+j));
  }
  if(!east){
    crossing('veRialto',-7,0,'veGrand');crossing('veScalzi',-9,-4,'veGrand');
    crossing('veLiberty',-12,-4,'veGrand');crossing('veAcademy',-3,3,'veGrand');
    crossing('veBrick',-12,1,'veRio');crossing('veGondola',-5,-4,'veGrand');
    crossing('veFruit',-7,3,'veGrand');crossing('veVaporetto',-5,-2,'veGrand');
    put(-16,-7,'veSail');put(-17,5,'veFisher');
  }else{
    crossing('veSighs',10,3,'veRio');crossing('veBrick',3,-1,'veRio');
    crossing('veGondola',7,-1,'veRio');crossing('veGondola',1,3,'veGrand');
    crossing('veBrick',13,2,'veLane');
    put(1,6,'veSail');put(6,6,'veGondola');
  }
  const homes=['veCasa','veNarrow','veShop','veAltana','veCafe','veHotel','veCasa','veNarrow'];
  for(const i of grid.values()){
    const k=hexKey(i);
    if(i.type!=='vePave'||busy.has(k))continue;
    const shores=directions.map((_,d)=>grid.get(neighbour(i,d))?.type);
    const shore=shores.some(t=>venicePack.channels[t]);
    const v=rng();
    if(v<(shore?.17:.31)){
      if(v<.10){i.type='veGarden';continue}
      put(i.q,i.r,['veTables','veWell','veLinen','vePine','vePergola'][Math.floor(rng()*5)]);
      grid.get(k).type='vePiazza';continue;
    }
    const type=v>.82&&!shore?['veLamp','veLinen','veTables','veCypress','vePigeons'][Math.floor(rng()*5)]:
      homes[mod6(i.q+3*i.r)+Math.floor(rng()*3)];
    const rot=shores.slice(1,3).some(t=>isWater(t))?3:0;
    put(i.q,i.r,type,rot);
    if(buildingRows.has(type))props.at(-1).variant=Math.floor(rng()*24);
  }
  // Keep the piazza centre and the approaches clear. Furnish its perimeter.
  for(const i of grid.values()){
    const k=hexKey(i);
    if(i.type!=='vePiazza'||busy.has(k))continue;
    if(i.r===4||i.q===9)put(i.q,i.r,i.q%2?'veTables':'veLamp');
    else if(i.r===1)put(i.q,i.r,'vePergola');
    grid.get(k).type='vePiazza';
  }
  return [...grid.values(),...props];
}
function veniceWest(){return veniceRegion(false)}
function veniceEast(){return veniceRegion(true)}
function veniceAll(){return [...veniceWest(),...veniceEast()]}
