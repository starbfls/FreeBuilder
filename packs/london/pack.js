// The gallery and editor use the same factories. No pack owns a scene or save.
const londonPack=(()=>{
  const {station,chapel,pub,florist,signboard,hip,windowAt,steps,arch}=londonArchitecture;
  const ivory=0xe6cfac, ink=0x223739, brass=0xcb994b, burgundy=0x852b34;
  function bigBen(p){
    const tower=group(p,-2.62,0,0);
    const sand=0xbf9358, light=0xe7c185, lead=0x354a4d;
    box(tower,sand,0,3.54,0,2.52,7.08,2.52);
    for(const y of [.24,1.04,5.08,5.38,7.54,7.82]){
      box(tower,light,0,y,0,2.92,.166,2.92);
    }
    for(let i=0;i<4;i++){
      const side=group(tower);
      side.rotation.y=i*Math.PI/2;
      for(let j=-3;j<=3;j++){
        box(side,light,j*.36,3.08,1.29,.108,3.9,.129);
        if(j<3)box(side,0x856535,j*.36+.18,3.16,1.27,.079,3.49,.045);
      }
      box(side,lead,0,6.45,1.27,2.38,2.06,.139);
      londonArchitecture.clockFace(side,6.46,1.38,1.007);
      for(const s of [-1,1]){
        box(side,light,s*1.21,6.46,1.32,.153,2.19,.166);
        round(side,brass,s*1.24,8.29,1.24,.104,.99,0);
      }
    }
    box(tower,sand,0,7.38,0,2.5,.9,2.5);
    function spire(p,y,w,h){
      const cap=round(p,lead,0,y+h/2,0,w*.71,h,w*.254,4);
      cap.rotation.y=Math.PI/4;
      box(p,light,0,y+h+.42,0,w*.38,.86,w*.38);
      for(let j=0;j<4;j++){
        const face=group(p);face.rotation.y=j*Math.PI/2;
        for(let i=-1;i<=1;i++)box(face,lead,i*w*.105,y+h+.42,w*.195,w*.052,.62,.045);
      }
      round(p,lead,0,y+h*1.5+.85,0,w*.37,h,.038,4).rotation.y=Math.PI/4;
      round(p,brass,0,y+2*h+1.12,0,.043,.66);
      stone(p,brass,0,y+2*h+1.43,0,.11);
    }
    spire(tower,7.9,3.04,1.57);
    box(p,sand,1.76,1.96,0,6.25,3.92,2.16);
    hip(p,1.76,3.93,0,6.56,2.42,.97,lead);
    for(const s of [-1,1]){
      const facade=group(p,0,0,s*1.1);
      for(let n=0;n<9;n++){
        const x=-.94+n*.64;
        box(facade,light,x,.5+1.45,0,.116,3.9,.19);
        arch(facade,x+.32,.94,s*.082,.34,2.31,ink);
        box(facade,light,x+.32,1.95,s*.16,.041,2,.046);
      }
      box(facade,light,1.73,3.65,0,6.31,.16,.3);
    }
    const end=group(p,4.2,0,0);
    box(end,sand,0,2.64,0,1.53,5.28,2.62);
    box(end,light,0,5.24,0,1.78,.16,2.81);
    spire(end,5.31,2,.93);
    for(const x of [-.54,0,.54])box(end,light,x,2.5,1.33,.102,5,.127);
  }
  function northStation(p){
    londonTransport.route(p,true,false,true);
    const hall=group(p,0,.29,-2.36);
    hall.scale.set(1.34,1.31,.602);
    station(hall);
    const steel=0x275356,stone=0xb6ab95,brick=0xa5523d;
    for(const s of [-1,1]){
      const wing=group(p,s*6.16,.31,-2.25);
      box(wing,brick,0,1.36,0,4.78,2.72,1.36);
      hip(wing,0,2.72,0,4.95,1.66,.74);
      for(const y of [.23,2.57])box(wing,ivory,0,y,0,4.96,.14,1.52);
      for(let j=-2;j<=2;j++){
        arch(wing,j*.887,.51,.701,.72,1.87,ivory);
        arch(wing,j*.887,.59,.78,.599,1.68,ink);
        windowAt(wing,j*.887,1.283,.839,.428,1.14,ink);
        const rear=group(wing,j*.887,1.38,-.7);rear.rotation.y=Math.PI;
        windowAt(rear,0,0,0,.531,1.28);
      }
      for(const x of [-2.267,2.267])masonry(wing,x,.708,.32,2.24,.146);
      box(wing,brick,1.52*s,3.54,0,.49,1.19,.47);
      box(wing,ivory,1.52*s,4.09,0,.61,.143,.61);
      for(const dx of [-.133,.133])round(wing,0x743c2e,s*1.52+dx,4.37,0,.097,.45);
      box(p,stone,0,.145,s*1.623,19.36,.29,1.053);
      for(let n=-20;n<=20;n++)box(p,ivory,n*.464,.319,s*1.202,.45,.071,.202);
      for(let n=-5;n<=5;n++){
        const x=n*1.73,z=s*1.714;
        round(p,steel,x,1.819,z,.067,3.06,.051,10);
        for(const y of [.49,2.93,3.294])round(p,brass,x,y,z,.119,.122,.119,10);
        for(const k of [-1,1])londonFinish.bar(p,steel,[x,2.648,z],[x+k*.628,3.32,z],.037);
      }
      box(p,steel,0,3.31,s*1.724,17.93,.164,.114);
      for(const x of [3.44,6.91]){
        const seat=group(p,x*s,.332,1.753);
        for(let j=0;j<3;j++)box(seat,0x845037,0,.264,j*.108-.12,1.22,.066,.094);
        for(const dx of [-.461,.461])box(seat,ink,dx,.133,0,.062,.27,.25);
        box(seat,0x754434,0,.494,.115,1.23,.216,.063);
      }
    }
    const arc=(x,j)=>[x,3.36+1.12*Math.sin(Math.PI*j/12),-1.74*Math.cos(Math.PI*j/12)];
    const panes=[];
    for(let j=0;j<=12;j++){
      const point=arc(0,j);
      box(p,steel,0,point[1],point[2],17.62,.056,.055);
      if(!j)continue;
      const a=arc(-8.8,j-1),b=arc(8.8,j-1),c=arc(8.8,j),d=arc(-8.8,j);
      panes.push(...a,...b,...c,...a,...c,...d);
      for(let k=-5;k<=5;k++){
        const x=k*1.73;
        londonFinish.bar(p,steel,arc(x,j-1),arc(x,j),.047);
        if(k%2&&j>1&&j<12)londonFinish.bar(p,steel,arc(x,j),[x,3.38,(j-6)*.268],.021);
      }
    }
    const glass=new THREE.BufferGeometry();
    glass.setAttribute('position',new THREE.Float32BufferAttribute(panes,3));glass.computeVertexNormals();
    p.add(new THREE.Mesh(glass,new THREE.MeshStandardMaterial({color:0x9dcacb,transparent:true,opacity:.45,
      roughness:.25,side:THREE.DoubleSide,depthWrite:false})));
    for(let k=-5;k<=5;k+=2)box(p,steel,k*1.73,3.38,0,.078,.084,3.49);
    for(const x of [-5.19,5.19]){
      const b=group(p,x,2.83,1.866);
      signboard(b,'NORTH  STATION',2.76,0,0,ink);
      for(const dx of [-.91,.91])box(b,brass,dx,.326,0,.038,.406,.035);
    }
    const clock=group(p,0,3.344,1.812);
    londonArchitecture.clockFace(clock,0,0,.56);
  }
  function bank(p){
    box(p,0xc7ab85,0,1.54,0,4.64,3.08,2.82);
    for(const x of [-1.62,-.54,.54,1.62]){
      round(p,ivory,x,1.59,1.88,.174,2.65,.135,12);
      for(const y of [.34,2.89])box(p,ivory,x,y,1.88,.48,.19,.53);
    }
    for(const s of [-1,1]){
      windowAt(p,s*1.08,1.58,1.42,.61,1.47);
      const side=group(p,s*2.33,1.5,0);
      side.rotation.y=s*Math.PI/2;
      for(const x of [-.72,.72])windowAt(side,x,0,0,.72,1.54);
    }
    box(p,ink,0,1.16,1.47,.84,2.18,.13);
    box(p,ivory,0,3.12,.33,5.04,.37,3.77);
    signboard(p,'C R O W N   B A N K',4.66,3.12,2.24,ink);
    const pediment=new THREE.Shape();
    pediment.moveTo(-2.51,0);pediment.lineTo(2.51,0);pediment.lineTo(0,1.04);
    mesh(p,new THREE.ExtrudeGeometry(pediment,{depth:3.74,bevelEnabled:false}),ivory,0,3.31,-1.55);
    for(const s of [-1,1])box(p,ink,1.29*s,3.89,.3,2.9,.12,3.99).rotation.z=-s*.394;
    round(p,brass,0,3.74,2.24,.27,.12,.27,20).rotation.x=Math.PI/2;
    steps(p,2.53,4.81);
  }
  function bakery(p){
    box(p,0xd19a62,0,1.27,0,3,2.54,2.39);
    hip(p,0,2.54,0,3.38,2.77,.97,0xa54e37);
    box(p,0x863a2d,-.86,3.35,-.3,.46,1.25,.46);
    box(p,ivory,-.86,3.97,-.3,.57,.15,.57);
    box(p,0x5d392c,-.87,1,1.24,.76,2,.15);
    windowAt(p,.52,1.16,1.24,1.51,1.21);
    signboard(p,'B R E A D  &  B U N S',3.09,2.27,1.36,0x633f31);
    for(let i=-5;i<=5;i++)box(p,i%2?ivory:0xc08231,i*.29,1.89,1.65,.29,.085,.93).rotation.x=.34;
    box(p,0x71442b,.61,.52,1.75,1.66,.25,.68);
    for(let n=0;n<5;n++)stone(p,n%2?0xe2a648:0xb86a29,.61+(n-2)*.3,.73,1.75,.16).scale.set(.8,.76,1.66);
    for(const s of [-1,1]){
      const face=group(p,s*1.51,1.23,0);
      face.rotation.y=s*Math.PI/2;
      windowAt(face,0,0,0,.9,1.09);
    }
  }

  function paving(p,street){
    round(p,0x645449,0,-.49,0,3.91,.6,4,6);
    round(p,0x9b9180,0,-.1,0,4,.2,4,6);
    const joints=new THREE.Group();
    for(let n=-6;n<=6;n++){
      const z=n*.54;
      const w=Math.min(3.43,(3.73-Math.abs(z))*1.732);
      if(street&&Math.abs(n)<3)continue;
      box(joints,0x827969,0,.006,z,2*w,.012,.022);
      for(let j=-2;j<=2;j++){
        const x=(j+(n%2)*.5)*1.27;
        if(Math.abs(x)<w-.2)box(joints,0x827969,x,.006,z+.27,.023,.012,.53);
      }
    }
    batchScenery(joints);p.add(joints);
    if(!street)return;
    box(p,0x56595a,0,.012,0,width,.036,2.77);
    for(const s of [-1,1]){
      box(p,ivory,0,.055,s*1.41,width,.13,.16);
      box(p,0x252f35,0,.045,s*.57,width,.06,.12);
      box(p,0xb8b8ac,0,.082,s*.57,width,.02,.045);
    }
    for(let n=-7;n<=7;n++)box(p,0x494544,n*.45,.032,0,.13,.019,1.66);
  }
  registerTree('autumn',(p,rng)=>londonStreet.tree(p,0,0,rng));
  function autumn(p,rng=randomSource(9)){treeSpecies.get('autumn')(p,rng)}
  function park(p,rng=randomSource(6)){
    buildTerrain(p,'grass');
    const count=2+Math.floor(rng()*3),angle=rng()*6.28;
    for(let n=0;n<count;n++){
      const a=angle+n*6.28/count,r=1.38+rng()*.91;
      autumn(group(p,Math.cos(a)*r,0,Math.sin(a)*r),rng);
    }
    const row=group(p);row.rotation.y=angle+.73;
    if(rng()<.7)hedge(row,0,2.52,1.42+1.09*rng());
    else for(const x of [-.79,.79])flowerBox(row,x,.12,2.39,1.26);
    for(let j=0;j<20;j++){
      const a=rng()*6.28,r=rng()*3.26;
      stone(p,j%3?0xc78632:0xab4a2d,r*Math.cos(a),.024,r*Math.sin(a),.063).scale.y=.25;
    }
  }
  variedPlots.set('park',park);
  function fence(p){
    for(let n=-5;n<=5;n++){
      round(p,ink,n*.28,.51,0,.034,1.02);
      round(p,brass,n*.28,1.08,0,.068,.15,0);
    }
    for(const h of [.22,.86])box(p,ink,0,h,0,2.89,.058,.068);
  }
  const one=[[0,0]],pair=[[0,0],[1,0]],triple=[[-1,0],[0,0],[1,0]];
  const ids=new Set();
  const labels={};
  function add(id,name,make,scale=1,cells=null,kind='prop'){
    const model=new THREE.Group();
    const content=group(model,cells===pair?width/2:0,0,0);
    content.scale.setScalar(scale);
    make(content);
    if(['towerBridge','northStation','bigBen','bank','chapel','pub','florist','bakery','bookshop','tea','guardhouse'].includes(id)){
      londonFinish.detail(id,content);
      londonFinish.bake(model);
    }
    library[id]=model;
    catalog[id]=name;
    ids.add(id);
    if(cells)footprints[id]=cells;
    if(kind==='land')terrain.push(id);
  }
  labels.square='街区地块';
  add('square','石铺广场',p=>paving(p,false),1,null,'land');
  add('tram','有轨街道',p=>paving(p,true),1,null,'land');
  add('park','秋日公园',park,1,null,'land');
  labels.avenue='马路与铁路';
  for(const [id,title,track,bend] of [
    ['avenue','马路直道',false,false],['avenueTurn','马路弯道',false,true],
    ['tracks','直铁轨',true,false],['trackTurn','弯铁轨',true,true]
  ]){
    add(id,title,p=>{
      if(track)buildTerrain(p,'grass');
      else paving(p,false);
      londonTransport.route(p,track,bend);
    },1,null,'land');
  }
  add('canal','石砌运河',p=>p.add(waterModel({q:0,r:0,type:'canal',rot:0},new Map()).clone()),1,null,'land');
  waters.push('canal');
  labels.towerBridge='地标与建筑';
  add('towerBridge','塔桥 · 3格',p=>londonBridge.build(p,p,1.46),1.46,triple);
  add('northStation','北岸站 · 3格',northStation,1,triple);
  // Retain the old footprint for previously saved, tightly packed streets.
  library.station=new THREE.Group();
  const old=group(library.station,width/2,0,0);
  old.scale.setScalar(1.54);
  station(old);
  londonFinish.bake(library.station);
  footprints.station=pair;
  add('bigBen','大本钟 · 2格',bigBen,.98,pair);
  add('bank','银行 · 2格',bank,1.48,pair);
  add('chapel','礼拜堂',chapel,1.16,one);
  add('pub','铜狐酒馆',pub,1.19,one);
  add('florist','五月花店',florist,1.24,one);
  add('bakery','面包房',bakery,1.29,one);
  add('bookshop','运河书店',p=>londonStreet.shop(group(p,0,0,1.02),0,2.24,3.3,0xa5523d,0x164941,'FOG & QUILL'),1.47,one);
  add('tea','茶室',p=>londonStreet.shop(group(p,0,0,1.02),0,1.8,2.91,0xc69457,0x593935,'TEA ROOM'),1.54,one);
  londonRows.register(ids,labels);
  function londonAsset(id,name,make,cells){
    const g=new THREE.Group();make(g);londonFinish.bake(g);
    library[id]=g;catalog[id]=name;ids.add(id);
    if(cells)footprints[id]=cells;
  }
  const capital=londonCapital,quad=[...pair,[0,1],[1,1]];
  labels.stPauls='都市地标';
  londonAsset('stPauls','圣保罗大教堂 · 4格',capital.cathedral,quad);
  londonAsset('crystalHall','水晶宫 · 4格',capital.palace,quad);
  londonAsset('gasWorks','煤气厂 · 3格',capital.gas,triple);
  londonAsset('royalStage','皇家剧院 · 2格',capital.theatre,pair);
  londonAsset('bakerHouse','侦探事务所',capital.agency,one);
  londonAsset('thamesDock','泰晤士码头 · 3格',capital.quay,[...pair,[0,1]]);
  labels.cityTram='城市交通';
  londonAsset('cityTram','老式电车',p=>capital.vehicle(p,true),one);
  londonAsset('blackCab','黑色出租车',p=>capital.vehicle(p,false),one);
  londonAsset('tug','河港拖船',p=>capital.boat(p,false),one);
  londonAsset('barge','货运驳船',p=>capital.boat(p,true),one);
  labels.tubeGate='街角与广场';
  londonAsset('tubeGate','地铁入口',capital.entrance,one);
  londonAsset('newsStand','报刊亭',capital.kiosk,one);
  londonAsset('parkFountain','铸铁喷泉',capital.fountain,one);
  londonAsset('pillarBox','皇家邮筒',p=>{
    round(p,ink,0,.19,0,.455,.38);
    round(p,0xb73228,0,1,0,.389,1.42,.389,16);
    round(p,0x972721,0,1.78,0,.483,.16,.414,16);
    box(p,ink,0,1.411,.392,.464,.112,.059);
    box(p,ivory,0,1.085,.392,.284,.319,.047);
    stone(p,brass,0,.68,.39,.099);
  });
  londonAsset('signal','铁路信号灯',p=>{
    round(p,ink,0,1.64,0,.083,3.28);
    box(p,ink,0,3.24,0,.54,1.26,.33);
    for(const s of [-1,1])round(p,s>0?0xc84334:0x65a878,0,3.24+s*.273,.21,.172,.143).rotation.x=Math.PI/2;
    for(let j=0;j<7;j++)box(p,ivory,0,.33+j*.308,-.17,.46,.039,.046);
  });
  londonAsset('fruitCart','水果摊',p=>{
    box(p,0x885735,0,.811,0,2.44,.47,1.41);
    for(const s of [-1,1]){
      round(p,ink,s*1.04,.421,0,.42,.14).rotation.z=Math.PI/2;
      round(p,ink,s*1.126,1.62,0,.051,1.78);
    }
    for(let j=-4;j<=4;j++){
      box(p,j%2?ivory:burgundy,j*.31,2.45,0,.312,.097,2.16).rotation.x=.18;
      for(let k=-2;k<=2;k++)stone(p,j< -1?0x88a846:j<2?0xc14732:0xf9aa33,j*.243,1.126,k*.235,.143);
    }
  });
  labels.engine='交通与街头物件';
  add('engine','蒸汽火车',londonTransport.engine,1,one);
  add('passengerCoach','火车厢',londonTransport.passengerCoach,1,one);
  add('carriage','马车',londonTransport.carriage,1,one);
  add('cultureBus','文化巴士',londonTransport.cultureBus,1,one);
  add('steamer','蒸汽窄船',p=>steamPacket(group(p,0,.042,0)),1,one);
  add('phone','电话亭',londonStreet.phone,1.12);
  add('gaslight','煤气灯',londonStreet.lamp,1.18);
  add('streetClock','街钟',londonBridge.streetClock,1.48);
  add('guardhouse','桥头小屋',p=>londonBridge.lodge(group(p,0,-.87,0),0,0),1.65);
  add('rail','铁栏杆',fence);
  add('autumn','秋树',autumn);
  return {ids,labels};
})();

// Axial rows share a continuous waterway with the surrounding landscape.
function starterLondon(){
  const rows=[
    ['tracks','square','square','square','trackTurn','square','square'],
    ['square','square','square','openWater','square','square','square'],
    ['avenue','square','openWater','square','avenueTurn','square','park'],
    ['square','square','openWater','park','avenueTurn','avenueTurn'],
    ['grass','lake','lake','grass','meadow']
  ];
  const out=[];
  rows.forEach((row,r)=>row.forEach((type,q)=>out.push(tile(q,r,type))));
  out.push(tile(2,0,'northStation'),tile(5,0,'bigBen'),tile(0,0,'engine'),tile(0,2,'carriage'),tile(0,1,'chapel'),
    tile(1,1,'pub'),tile(2,1,'bookshop'),tile(4,1,'tea'),tile(5,1,'bank'),
    tile(2,2,'towerBridge'),tile(0,3,'bakery'),tile(5,2,'florist'),
    tile(2,3,'steamer',2));
  function prop(q,r,type,x,z){out.push({...tile(q,r,type),x,z})}
  prop(0,2,'guardhouse',0,-2.36);
  prop(0,2,'streetClock',1.44,2.39);
  prop(5,2,'phone',-2.47,1.34);
  prop(3,3,'rail',0,-2.36);
  prop(3,3,'gaslight',-1.79,-2.33);
  prop(5,2,'autumn',2.52,-1.23);
  prop(1,3,'bench',0,0);
  out.find(t=>t.r===4&&t.q===1).type='canal';
  out.find(t=>t.type==='trackTurn').rot=1;
  for(const t of out)if(t.type==='avenueTurn' && (t.r===2||t.q===5))t.rot=3;
  return out;
}
