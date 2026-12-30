const venicePack=(()=>{
  const {ivory,stoneC,brick,terra,rose,gold,green,glass,ink,oak,slate,beam,arc,roof,column,windowArch,rail,medallion,dome,basilica,tower,doge,bridge,row}=veniceCraft;
  const ids=new Set(),labels={},one=[[0,0]],pair=[[0,0],[1,0]],ring=[...one,...directions];
  const channels={veLane:.82,veRio:1.32,veGrand:1.96};
  const bridges={veRialto:'里亚托商桥',veAcademy:'学院木桥',veScalzi:'斯卡尔齐白石桥',veLiberty:'宪法桥',veSighs:'叹息廊桥',veBrick:'红砖巷桥'};
  const boats={veGondola:'黑漆贡多拉',veRoyal:'金篷礼舟',veVaporetto:'水上巴士',veFruit:'蔬果驳船',veFisher:'彩色渔船',veSail:'三角帆船'};
  function add(id,name,make,cells=one){
    ids.add(id);catalog[id]=name+(cells.length>1?' · '+cells.length+'格':'');footprints[id]=cells;
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(id==='veCypress'||id==='vePine')registerProp(id,build);
    assets.build(id,build);
  }
  labels.veLane='水巷与运河';
  for(const [id,name] of Object.entries({veLane:'贴水窄巷',veRio:'石岸运河',veGrand:'威尼斯大运河'})){
    ids.add(id);catalog[id]=name;terrain.push(id);waters.push(id);waterTools.push(id);waterRadius[id]=channels[id];
    assets.build(id,g=>{
      const i={...tile(0,0,id),ground:{type:'vePave',rot:0}};
      const bases=new Map([[hexKey(i),i]]),routes=new Map(),outlets=new Map();
      g.add(hydro.model(i,{bases,routes,outlets,blocked:new Set(),hydro:waterGraph(bases,routes,outlets)}));
    });
  }
  labels.vePave='广场与岛岸';
  for(const [id,name,c] of [['vePave','伊斯特拉石岸',0xbba996],['vePiazza','几何纹样广场',0x998e84],['veGarden','潟湖花园',0x84965c],['veMarsh','盐沼芦苇滩',0x9d9f63],['veDock','船坞红砖地',0xbd8e72]]){
    ids.add(id);catalog[id]=name;terrain.push(id);shoreSoils[id]=c;
    const build=(g,rng)=>{
      round(g,0x64584d,0,-.58,0,3.94,.39,4,6);
      round(g,stoneC,0,-.31,0,4,.2,4,6);round(g,c,0,-.105,0,4,.21,4,6);
      const p=group(g);
      if(id==='vePiazza'){
        for(let j=0;j<3;j++){const f=group(p);f.rotation.y=j*step;box(f,ivory,0,.013,0,width,.018,.116)}
        round(p,ivory,0,.031,0,1.416,.019,1.416,6);round(p,brick,0,.046,0,1.262,.018,1.262,6);
        round(p,c,0,.06,0,.996,.016,.996,6);
      }
      if(id==='veMarsh')for(let j=0;j<31;j++)round(p,j%2?0x778347:0xbdb15b,rng()*5-2.5,.386,rng()*4-2,.092,.62+rng()*.51,0,5).rotation.z=rng()*.53;
      batchScenery(p);
    };
    if(id==='veGarden'||id==='veMarsh')variedPlots.set(id,build);
    assets.build(id,build);
  }
  labels.veMarco='圣马可与大运河';
  add('veMarco','圣马可大教堂',g=>basilica(g,false),ring);
  add('veSalute','安康圣母圣殿',g=>basilica(g,true),ring);
  add('veDoge','总督宫',doge,ring);
  add('veCampanile','圣马可钟楼',g=>tower(g));
  add('veClock','摩尔人时钟塔',g=>tower(g,true));
  add('veGiorgio','圣乔治马焦雷教堂',g=>{
    const p=group(g,width/2);
    box(p,ivory,0,2.035,0,7.877,4.07,5.25);
    roof(group(p,0,4.14),8.389,5.69,1.96);
    dome(group(p,0,5.414,-.997),1.79,green);
    for(const x of [-2.4,-1.62,1.62,2.4])column(p,x,3,4.256,.214);
    windowArch(group(p,0,0,2.637),0,0,1.797,3.166,false,stoneC,oak);
    medallion(p,0,3.693,2.764,.329,gold);
    roof(group(p,0,4.26,2.68),6,1.4,.74,ivory);
  },pair);
  add('veFrari','砖红修道院',g=>{
    box(g,brick,3,1.991,0,8,3.982,4.335);
    roof(group(g,3,4.036),8.569,4.66,1.325);
    for(let j=0;j<5;j++)windowArch(group(g,0,0,2.17),j*1.49,.424,.846,2.88,true);
    groupTower(g,7.473,-.851,.716);
  },pair);
  function groupTower(p,x,z,s){const a=group(p,x,0,z);a.scale.setScalar(s);tower(a)}
  add('veArsenal','军械库双塔水门',g=>{
    const p=group(g,width/2);
    for(const s of [-1,1]){
      const a=group(p,s*3.085);
      round(a,brick,0,2.874,0,1.525,5.748,1.408,12);
      round(a,ivory,0,5.796,0,1.647,.242,1.647,12);
      round(a,terra,0,6.937,0,1.724,2.136,.069,12);
      for(let j=0;j<8;j++){
        const f=group(a);f.rotation.y=j*Math.PI/4;
        windowArch(group(f,0,0,1.409),0,3.875,.443,1.077,true);
      }
    }
    arc(p,stoneC,0,1.623,-.607,2.19,2.13,.418,1.214);
    box(p,brick,0,4.097,0,4.13,.954,1.367);
    medallion(p,0,4.074,.714,.392,gold);
  },pair);
  add('veStation','圣卢西亚临水总站',g=>{
    for(let j=-1;j<=1;j++){
      const p=group(g,width*j);
      for(let k=-8;k<=8;k++)box(p,oak,k*width/17,.076,0,.168,.088,1.639);
      for(const s of [-1,1]){
        box(p,slate,0,.135,s*.58,width,.081,.114);
        box(p,stoneC,0,.187,s*1.97,width,.369,1.278);
      }
      for(let k=-2;k<=2;k++){
        const f=group(p,k*width/5);f.rotation.y=Math.PI/2;
        for(const s of [-1,1])column(f,s*2.319,0,2.731,.101,green);
        arc(f,green,0,2.728,-.086,2.419,1.642,.134,.172);
      }
      const canopy=group(p);canopy.rotation.y=Math.PI/2;
      arc(canopy,0x98b5b5,0,2.68,-width/2,2.342,1.593,.063,width);
      box(p,rose,0,1.787,2.576,width,3.574,1.222);
      for(let x=-2;x<=2;x++)windowArch(group(p,0,0,3.198),x*1.327,.162,.884,2.736,false,ivory,j?glass:oak);
      roof(group(p,0,3.65,2.574),width,1.701,.567);
    }
    box(g,ivory,width+2.826,1.759,0,.494,3.486,4.526);
    medallion(g,0,3.247,3.346,.639,gold);medallion(g,0,3.247,3.404,.501,glass);
    beam(g,ivory,[0,3.25,3.49],[.251,3.472,3.49],.059);
  },[[0,0],[-1,0],[1,0]]);
  add('veFenice','凤凰歌剧院',g=>{
    const p=group(g,width/2);
    box(p,ivory,0,2.573,0,9.689,5.17,4.173);
    roof(group(p,0,5.22),10.18,4.719,1.176);
    const f=group(p,0,0,2.108);
    for(let j=-3;j<=3;j++){
      windowArch(f,j*1.345,.103,.872,1.94,false,stoneC,oak);
      windowArch(f,j*1.345,2.68,.741,1.702,true);
    }
    for(let j=-2;j<=2;j++)column(f,j*1.27,1.13,2.409,.163);
    box(f,stoneC,0,2.432,.636,5.746,.164,1.669);
    rail(group(f,0,2.503,1.468),5.725);
    medallion(f,0,4.769,.116,.372,gold);
    for(const s of [-1,1])for(let n=0;n<6;n++)
      beam(f,gold,[s*.243,4.718,.183],[s*(1.16+n*.206),4.724+n*.117,.183],.072);
  },pair);
  add('veLion','圣马可翼狮柱',g=>{
    for(let j=0;j<3;j++)box(g,stoneC,0,.147+j*.242,0,2.311-j*.395,.269,2.311-j*.395);
    column(group(g,0,.733),0,0,4.427,.433,stoneC);
    box(g,ivory,0,5.248,0,1.73,.248,1.43);
    const p=group(g,0,5.872);
    stone(p,green,0,0,0,.42).scale.x=1.784;
    stone(p,0x36665a,.531,.267,0,.446);
    stone(p,green,.796,.212,0,.275);
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)beam(p,green,[.25,.04,s*.255],[-1.16+j*.176,.697+j*.118,s*.667],.155);
      for(const x of [-.54,.48])beam(p,green,[x,0,s*.188],[x+.129,-.513,s*.296],.148);
    }
  });
  add('veYard','贡多拉修船坞',g=>{
    for(const s of [-1,1]){
      box(g,brick,s*2.319,1.427,-.532,.289,2.87,4.582);
      for(let j=0;j<4;j++)column(g,s*2.321,-2+j*1.44,2.862,.117,oak);
    }
    roof(group(g,0,2.976),5.543,5.825,1.483);
    for(let j=-6;j<=6;j++){
      const p=group(g,0,.924,j*.392);p.rotation.z=Math.PI;
      arc(p,oak,0,0,-.071,1.049-j*j*.021,.713,.136,.142,false,8);
    }
    box(g,oak,0,.206,0,.15,.187,5.593);
  });
  add('vePergola','紫藤庭院廊架',(g,rng)=>{
    for(const x of [-2,0,2])for(const z of [-1,1])column(g,x,z,2.414,.122);
    for(let j=-5;j<=5;j++){
      box(g,oak,j*.471,2.523,0,.162,.126,2.957);
      for(let k=0;k<6;k++){
        stone(g,0x577544,j*.49,2.657,k*.478-1.153,.39).scale.y=.597;
        if(rng()<.64)stone(g,0xa27bb9,j*.492,2.388,k*.478-1.153,.146).scale.y=2.65;
      }
    }
  });
  add('veKiln','砖窑与玻璃工场',g=>{
    box(g,brick,0,1.48,0,4.61,2.956,3.988);
    roof(group(g,0,3.048),5.22,4.341,1.01);
    round(g,brick,1.315,3.159,-.687,.492,6.311,.313,10);
    for(const y of [5.82,6.217])round(g,stoneC,1.315,y,-.687,.38,.115,.38,10);
    for(const x of [-1.452,0,1.452])windowArch(group(g,0,0,2),x,.042,1.044,2.371,false,stoneC,x?glass:0xe37c32);
  });
  labels.veNarrow='临水连排与商铺';
  for(const [id,name] of Object.entries({veNarrow:'三联窄面民居',veCasa:'百叶窗双宅',veAltana:'屋顶木露台',veGold:'黄金宫',vePalace:'哥特商人府邸',veHotel:'运河旅馆',veCafe:'水岸咖啡馆',veShop:'玻璃工坊'})){
    ids.add(id);catalog[id]=name;
    buildingRows.register(id,1,({body,left,right},rng)=>{
      row(body,rng,id);batchScenery(body);
      for(const [p,s] of [[left,-1],[right,1]]){
        for(let j=0;j<3;j++)box(p,glass,s*width/2,1.74+j*1.172,0,.065,.713,.531);
        batchScenery(p);
      }
    },'venice');
  }
  labels.veRialto='运河桥梁';
  for(const [id,name] of Object.entries(bridges))add(id,name,g=>bridge(g,id));
  labels.veGondola='船只与码头';
  for(const [id,name] of Object.entries(boats))add(id,name,g=>{
    const long=['veRoyal','veGondola'].includes(id),c=long?ink:id==='veFisher'?green:brick;
    for(let j=-10;j<=10;j++){
      const t=j/10,y=.144+.55*t**4,b=(long?.53:.751)*(1-.91*t*t);
      box(g,c,j*.264,y,0,.285,.289,b*2);
      for(const s of [-1,1])box(g,long?gold:ivory,j*.264,y+.179,s*b,.292,.071,.061);
    }
    if(long){
      beam(g,stoneC,[2.62,.663,0],[2.827,1.369,0],.082);
      for(let j=0;j<5;j++)box(g,ivory,2.88,.932+j*.099,0,.266,.046,.057);
      for(const x of [-.69,.67])box(g,0x972d32,x,.456,0,.557,.24,.897);
      const o=group(g,-1.62,.626,.364);o.userData.motion='veOar';
      beam(o,oak,[.49,.247,-.425],[-.65,-.53,.783],.064);
      if(id==='veRoyal')awning(g,1.91,1.08,1.501,brick);
    }else if(id==='veVaporetto'){
      box(g,ivory,0,.827,0,3.713,1.11,1.37);
      for(let j=-3;j<=3;j++)box(g,glass,j*.479,1,0,.393,.51,1.41);
      box(g,green,0,1.429,0,3.957,.164,1.63);
    }else if(id==='veSail'){
      round(g,oak,0,2.628,0,.057,5.177);
      for(const s of [-1,1])for(let j=0;j<13;j++){
        const w=(13-j)*.144;
        box(g,s<0?ivory:brick,s*(w/2+.1),.946+j*.31,.203*Math.sin(j*.24),w,.32,.052);
      }
    }else for(let j=0;j<7;j++){
      box(g,oak,(j-3)*.51,.462,0,.478,.356,.963);
      for(let k=-1;k<=1;k++)stone(g,id==='veFruit'?[gold,brick,green][j%3]:slate,(j-3)*.51,.673,k*.294,.187);
    }
  });
  function awning(p,w,d,h,c){
    for(const s of [-1,1])for(const t of [-1,1])round(p,oak,s*w*.476,h/2,t*d*.462,.045,h);
    for(let k=-4;k<=4;k++)box(p,k%2?ivory:c,k*w/9,h,0,w/9+.008,.103,d+.17);
  }
  add('veMarket','里亚托鲜鱼市集',g=>{
    for(const x of [-.31,3.45,7.21]){
      const a=group(g,x);
      awning(a,3.637,3.788,2.674,x>2?brick:green);
      box(a,oak,0,.653,.516,3.407,1.326,1.527);
      for(let j=0;j<7;j++)for(let k=0;k<3;k++)stone(a,x<2?slate:j%2?gold:brick,(j-3)*.449,1.418,.049+k*.431,.196).scale.z=1.38;
    }
  },pair);
  add('vePier','木栈停船台',g=>{
    for(let j=-8;j<=8;j++)box(g,j%2?oak:0xa07451,0,.426,j*.33,2.49,.162,.322);
    for(const s of [-1,1])for(const z of [-2.57,0,2.57])post(g,s*1.168,z);
  });
  function post(p,x,z){
    for(let j=0;j<12;j++)round(p,j%2?brick:ivory,x,j*.178,z,.118,.181,.118);
    round(p,gold,x,2.187,z,.164,.243,.021);
  }
  add('vePosts','彩绘系船桩',g=>{for(let j=-1;j<=1;j++)post(g,j*.656,j*.374)});
  labels.veWell='广场与庭院';
  add('veWell','古井与石阶',g=>{
    for(let j=0;j<3;j++)round(g,stoneC,0,.095+j*.163,0,1.822-j*.254,.174);
    nileCraft.loft(group(g,0,.484),ivory,[[0,.96],[.23,.81],[.769,.76],[1,.93],[1.183,.969]],8);
    round(g,glass,0,1.676,0,.733,.033);
  });
  add('veTables','露天咖啡座',g=>{
    for(const x of [-1.46,1.46]){
      round(g,oak,x,1.219,0,.051,2.428);round(g,ivory,x,.869,0,.748,.105);
      round(g,x>0?brick:green,x,2.43,0,1.414,.6,.07,10);
      for(const z of [-1,1]){
        box(g,oak,x,.449,z,.61,.144,.559);box(g,oak,x,.756,z*1.235,.604,.712,.104);
        for(const s of [-1,1])round(g,ink,x+s*.203,.219,z,.045,.434);
      }
    }
  });
  add('veLamp','粉晶三头街灯',g=>{
    round(g,green,0,1.502,0,.157,3,.073);
    for(let j=-1;j<=1;j++){
      const y=j?2.89:3.47;
      beam(g,green,[0,2.27,0],[j*.557,y,0],.08);
      round(g,0xffc7aa,j*.557,y+.283,0,.178,.564,.255,6);
      round(g,green,j*.557,y+.695,0,.31,.29,.037,6);
    }
  });
  add('veLinen','巷间晾衣绳',g=>{
    for(const x of [-2.68,2.68])round(g,oak,x,1.55,0,.063,3.109);
    box(g,oak,0,3,0,5.48,.036,.038);
    for(let j=-2;j<=2;j++){
      const a=group(g,j*.93,3);a.userData.motion='veCloth';
      box(a,[ivory,rose,green,ivory,slate][j+2],0,-.52,0,.771,1.071,.033);
    }
  });
  function cypress(parent,rng=randomSource(7)){
    const p=group(parent),spread=.72+.41*rng();
    p.scale.set(spread,.71+.53*rng(),spread);
    p.rotation.y=6.28*rng();p.rotation.z=(rng()-.5)*.13;
    round(p,oak,0,.99,0,.186,1.98);
    nileCraft.loft(p,0x325941,[[.68,.329],[1.449,.717],[3.32,.587],[4.927,.298],[5.562,.018]],9);
    for(let j=0;j<23;j++){
      const a=group(p),t=j/23;
      a.rotation.y=j*2.4;
      const r=.805*(1-t*t);
      nileCraft.loft(a,[0x234937,0x426644,0x52734a][j%3],
        [[.83+3.82*t,.12,.17,r*.58],[1.22+3.82*t,.31-t*.16,.27,r*.83],[2.29+3.21*t,.012,.02,r*.9]],5);
    }
  }
  function pine(parent,rng=randomSource(7)){
    const p=group(parent),spread=.72+.41*rng();
    p.scale.set(spread,.71+.53*rng(),spread);
    p.rotation.y=6.28*rng();p.rotation.z=(rng()-.5)*.13;
    round(p,oak,0,1.724,0,.226,3.457,.114);
    for(let j=0;j<9;j++){
      const a=group(p);a.rotation.y=j*2.4;
      const z=1.28+.32*Math.sin(j*4),y=3.45+.26*Math.cos(j*2.7);
      beam(a,oak,[0,1.42+j%3*.25,0],[0,y-.65,z*.78],.154);
      for(let k=0;k<5;k++){
        const tip=group(a,(k-2)*.24,y+.22+.14*Math.sin(k*2+j),z+.78);
        tip.rotation.y=k*2.4;
        nileCraft.loft(tip,k%2?0x527948:0x71924e,[[0,.25,.29],[.22,.31,.23],[.41,.016,.018,.14]],5);
      }
      for(const s of [-1,1]){
        beam(a,oak,[0,y-.68,z*.78],[s*.54,y,z+.23],.078);
        stone(a,j%2?0x395b3b:0x426c41,s*.46,y,z,.94).scale.set(.91,.55,1);
        stone(a,j%3?0x60884a:0x819749,s*.38,y+.32,z+.09,.71).scale.set(1,.51,1.1);
      }
    }
    stone(p,0x658449,0,3.98,0,1.26).scale.y=.45;
  }
  add('veCypress','意大利柏树',cypress);add('vePine','地中海伞松',pine);
  add('vePigeons','广场鸽群',g=>{
    for(let j=0;j<8;j++){
      const p=group(g,Math.sqrt(j)*Math.sin(j*2.4),.192,Math.sqrt(j)*Math.cos(j*2.4));p.rotation.y=j;
      stone(p,j%2?slate:ivory,0,0,0,.197).scale.x=1.65;
      const head=group(p,.193,.094);head.userData.motion='vePeck';
      stone(head,green,0,.142,0,.113);box(head,gold,.12,.12,0,.116,.049,.043);
    }
  });
  let landing;
  function fit(m,i,plan){
    const link=plan.hydro.get(hexKey(i));
    if(buildingRows.has(i.type)&&ids.has(i.type)){
      const sides=[4,5].map(d=>plan.bases.get(neighbour(i,i.rot+d)));
      if(sides.every(t=>t&&t.type==='veGrand')){
        m.position.x+=1.386*Math.sin(i.rot*step);
        m.position.z+=1.386*Math.cos(i.rot*step);
        if(!landing){
          landing=new THREE.Group();
          for(const x of [-1.4,1.4])post(landing,x,3.073);
          box(landing,oak,0,.231,2.62,2.973,.187,1.176);
          batchScenery(landing);
        }
        m.add(landing.clone());
      }
    }
    if(!link||!bridges[i.type]&&!boats[i.type])return;
    if(link.ports.length===2){
      if(bridges[i.type]&&i.type!=='veSighs'){
        const r=channels[plan.bases.get(hexKey(i)).type];
        m.scale.z=(r+1.636)/(i.type==='veRialto'?4.52:3.85);
      }
      const a=link.ports[0];
      m.rotation.y=(a+(mod6(i.rot-a)>=2&&mod6(i.rot-a)<=4?3:0))*step;
      if(boats[i.type])m.scale.setScalar(plan.bases.get(hexKey(i)).type==='veLane'?.65:.86);
    }
  }
  const banks=new assets.Pool('rioHouses',16);
  function houses(p,i,plan){
    if(i.type!=='veLane'||plan.routes.has(hexKey(i))||plan.blocked.has(hexKey(i)))return;
    const link=plan.hydro.get(hexKey(i));
    if(link.ports.length!==2||link.ports[1]-link.ports[0]!==3||link.radii.some(r=>r>1.01))return;
    const a=group(p);a.rotation.y=step*link.ports[0];
    for(const s of [-1,1]){
      const seed=variantFor(i);
      if(seed%4===0&&s===1||seed%4===1&&s===-1)continue;
      const k=(variantFor(i)+(s>0?5:0))%12;
      if(!banks.has(k)){
        const b=new THREE.Group();
        row(b,randomSource(357+k),k%3?'veCasa':'veNarrow');batchScenery(b);banks.set(k,b);
      }
      const m=banks.get(k).clone();m.rotation.y=s>0?Math.PI:0;
      m.position.set(0,.151,s*1.98);m.scale.set(.76,.53+.055*(k%6),.428);a.add(m);
    }
  }
  return {ids,labels,channels,bridges,boats,fit,houses,pine,cypress};
})();