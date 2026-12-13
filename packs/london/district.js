function londonDistrict(){
  const data=[],land=new Map();
  for(let r=0;r<9;r++)for(let x=0;x<15;x++){
    const q=x-Math.floor(r/2);
    const type=q===5?(r===4||r>=7?'openWater':'canal'):r>=7&&q>=3&&q<=4?'openWater':'square';
    const cell=tile(q,r,type);
    land.set(hexKey(cell),cell);data.push(cell);
  }
  function put(q,r,type,rot=0,x=0,z=0){
    data.push({...tile(q,r,type,rot),x,z});
  }
  function road(r,a,b,surface){
    for(let q=a;q<=b;q++)data.push(makePath(q,r,surface));
  }
  put(2,0,'northStation');road(0,0,0,'rail');road(0,4,10,'rail');
  put(0,0,'engine');put(7,0,'passengerCoach');put(8,0,'passengerCoach');
  put(12,0,'gasWorks');put(0,1,'stPauls');put(9,1,'crystalHall');
  put(3,1,'chapel');put(4,1,'pub');put(6,1,'bigBen');put(11,1,'bank');
  road(2,2,4,'tram');road(2,6,8,'tram');put(3,2,'cityTram');put(7,2,'cityTram',3);
  put(0,3,'parkFountain');
  for(let q=2;q<=4;q++)put(q,3,'victorianRow');
  for(const q of [8,10])put(q,3,'fogArcade');
  put(12,3,'florist');put(5,3,'steamer',2);
  put(5,4,'towerBridge');road(4,-2,3,'asphalt');road(4,7,12,'asphalt');
  put(2,4,'cultureBus');put(8,4,'blackCab');put(11,4,'carriage');
  put(0,5,'royalStage');put(2,5,'bakerHouse');put(4,5,'newsStand');
  put(6,5,'bookshop');put(7,5,'tea');put(8,5,'bakery');
  put(3,6,'thamesDock');put(5,6,'steamer',2);
  put(-1,6,'tubeGate');put(9,6,'tubeGate',3);
  for(let q=-3;q<=-1;q++)put(q,7,'edwardFlats');
  road(7,6,10,'asphalt');put(7,7,'blackCab',3);
  for(const [q,r] of [[6,3],[-1,3],[1,3],[1,6],[0,7],[1,7],[-2,5],[-1,5],[0,6],[2,6],[8,6],[10,6],[11,6],[12,2],[9,5],[11,5],[2,7],[1,8],[6,8],[10,8]])
    land.get(q+','+r).type='park';
  for(const q of [-1,1,3,7,9,11])put(q,4,'gaslight',0,0,-2.36);
  put(0,4,'phone',0,.6,2.52);put(10,4,'streetClock',0,0,-2.65);
  put(1,5,'pillarBox',0,1.56,2.61);put(3,5,'fruitCart');put(10,5,'fruitCart',2);
  put(0,0,'signal',0,1.86,2.17);put(9,0,'signal',3,1.36,-2.08);
  for(const q of [-3,-2,-1])put(q,8,'bench',3);
  put(4,8,'tug',3);put(5,7,'barge',2);
  return data;
}
