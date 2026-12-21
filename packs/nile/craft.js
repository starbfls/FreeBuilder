// Local +Z faces the processional court.
const nileCraft=(()=>{
  const {beam}=shioCraft;
  const sand=0xe1b473,lime=0xf5d69c,red=0xad5836,blue=0x246072,gold=0xe9a530,
    dark=0x49332b,ochre=0xc38a51,rock=0xaa6641,wood=0x73432a;
  function block(g,c,x,y,z,w,h,d,top=.88){
    const m=round(g,c,x,y+h/2,z,1,h,top,4);
    m.geometry.rotateY(Math.PI/4);m.scale.set(w/Math.SQRT2,1,d/Math.SQRT2);
    return m;
  }
  function disk(g,c,x,y,z,r){
    round(g,c,x,y,z,r,.07,r,16).rotation.x=Math.PI/2;
  }
  // Loft a sequence of cross-sections. Coordinates are half-widths and
  // half-depths, with optional offsets for the profile of a carved figure.
  function loft(p,c,rows,n=12){
    const v=[],idx=[];
    for(const [j,[y,w,d=w,z=0,x=0]] of rows.entries()){
      for(let k=0;k<n;k++){
        const a=2*Math.PI*k/n;
        v.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
        const i=j*n+k,b=j*n+(k+1)%n;
        if(j)idx.push(i-n,b-n,i,i,b-n,b);
      }
    }
    const last=n*(rows.length-1);
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,last,last+i,last+i+1);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);
    return mesh(p,geo,c,0,0,0);
  }
  function oval(p,c,x,y,z,w,h,d){
    return mesh(p,new THREE.SphereGeometry(1,10,7),c,x,y,z).scale.set(w,h,d);
  }
  function relief(p,c,z,xy,depth=.038){
    const path=new THREE.Shape(xy.map(([x,y])=>new THREE.Vector2(x,y)));
    return mesh(p,new THREE.ExtrudeGeometry(path,{depth,bevelEnabled:false}),c,0,0,z);
  }
  function cord(p,c,points,r){
    const path=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a)));
    mesh(p,new THREE.TubeGeometry(path,points.length*2,r,5,false),c,0,0,0);
  }
  // Concave cavetto with a rounded roll at the foot and painted fillets.
  function cornice(p,w,d,y,h){
    const bands=[[0,0,ochre],[.09,.043,lime],[.17,.029,blue],[.26,.033,red],
      [.35,.041,lime],[.54,.088,sand],[.72,.19,lime],[.86,.34,ochre],[.91,.37,lime],[1,.37,lime]];
    for(let i=1;i<bands.length;i++){
      const [a,u,c]=bands[i-1],[b,v]=bands[i];
      const geo=new THREE.CylinderGeometry(1,1,1,4).rotateY(Math.PI/4),pos=geo.attributes.position;
      for(let k=0;k<pos.count;k++){
        const grow=(pos.getY(k)>0?v:u)*h;
        pos.setXYZ(k,pos.getX(k)*(w+2*grow)/Math.SQRT2,(a+(pos.getY(k)+.5)*(b-a))*h,pos.getZ(k)*(d+2*grow)/Math.SQRT2);
      }
      mesh(p,geo,c,0,y,0);
    }
  }
  function sun(g,y,z){
    for(const s of [-1,1]){
      const p=group(g,0,y,z);p.rotation.y=s<0?Math.PI:0;
      if(s<0)p.position.z+=.061;
      for(let j=0;j<12;j++){
        const x=.21+j*.113,b=.05+.13*Math.sin(j*.29);
        relief(p,j%2?blue:0x408b8c,0,[[x,b],[x+.11,b],[x+.27,b-.32+j*.014],[x+.13,b-.28+j*.014]],.06);
      }
      cord(p,gold,[[.15,.12,.031],[.82,.26,.031],[1.59,.05,.031]],.035);
    }
    disk(g,gold,0,y,z+.08,.335);oval(g,red,0,y,z+.122,.272,.272,.066);
  }
  function column(g,x,z,h,broken=false){
    const p=group(g,x,0,z);
    loft(p,ochre,[[0,.71],[.11,.71],[.19,.61],[.22,.54],[.28,.49]],16);
    const top=h+.22;
    loft(p,sand,[[.24,.47],[.54,.451],[top,.364]],16);
    for(let j=0;j<10;j++){
      const f=group(p);f.rotation.y=j*Math.PI/5;
      loft(f,broken?0xd4a065:0xf0c78a,[[.27,.103,.057,.439],[.62,.105,.065,.428],[top,.086,.055,.344]],6);
      if(broken)continue;
      relief(f,j%2?blue:0x52847a,.487,[[-.079,.51],[0,1.04],[.079,.51]],.017);
      const petal=group(f,0,h+.25,.398);
      petal.rotation.x=.493;
      relief(petal,j%2?blue:0x42928a,0,[[0,0],[.118,.25],[.158,.54],[0,.78],[-.158,.54],[-.118,.25]],.049);
      relief(petal,j%2?gold:red,.05,[[0,.17],[.06,.5],[0,.694],[-.06,.5]],.02);
    }
    if(broken){stone(p,ochre,.08,h+.26,0,.41).scale.y=.49;return}
    for(const [y,c,r] of [[.36,blue,.51],[.48,gold,.51],[h-.093,red,.421],[h+.024,blue,.421],[h+.143,gold,.425]])
      round(p,c,0,y,0,r,.088,r,16);
    loft(p,lime,[[h+.18,.404],[h+.38,.434],[h+.65,.538],[h+.84,.677],[h+.94,.791]],20);
    round(p,gold,0,h+.987,0,.801,.103,.798,20);
    loft(p,sand,[[h+1.038,.56],[h+1.1,.635],[h+1.28,.635]],8);
  }
  function obelisk(g){
    block(g,rock,0,0,0,2,.56,2);block(g,sand,0,.56,0,1.58,.4,1.58);
    block(g,0xb96849,0,.96,0,1.21,6,1.21,.69);
    block(g,gold,0,6.96,0,.84,.83,.84,0);
    for(let k=0;k<4;k++){
      const p=group(g);p.rotation.y=k*Math.PI/2;
      const panel=group(p,0,1.012,.612);panel.rotation.x=-.0313;
      for(const x of [-.314,.314])box(panel,ochre,x,2.939,0,.026,5.74,.033);
      for(let j=0;j<10;j++){
        const f=group(panel,0,.394+j*.567,0);
        const line=(a,b)=>beam(f,wood,[...a,.018],[...b,.018],.034,.036);
        switch((j+k)%5){
          case 0:
            cord(f,wood,[[-.229,0,.02],[0,.099,.02],[.221,0,.02],[0,-.077,.02],[-.229,0,.02]],.022);
            disk(f,wood,0,0,.02,.062);line([-.06,-.07],[-.12,-.187]);break;
          case 1:
            for(let t=-1;t<=1;t++)line([-.168,t*.102],[.168,t*.102]);
            line([0,-.215],[0,.174]);break;
          case 2:
            cord(f,wood,[[0,0,.02],[-.084,.119,.02],[0,.211,.02],[.084,.119,.02],[0,0,.02]],.024);
            line([0,0],[0,-.207]);line([-.169,0],[.169,0]);break;
          case 3:
            for(const y of [-.066,.062])cord(f,wood,Array.from({length:6},(_,n)=>[n*.083-.208,y+(n%2)*.079,.024]),.019);
            break;
          default:
            disk(f,gold,0,.09,.019,.106);
            relief(f,wood,0,[[-.216,-.06],[.216,-.06],[.112,-.174],[-.106,-.174]]);
        }
      }
    }
  }
  // Carved profile in the plane of the sloping pylon.
  function procession(g,s){
    const p=group(g,0,.49,1.176);p.rotation.x=-.0526;
    const shape=(c,pts,z=0)=>relief(p,c,z,pts.map(([x,y])=>[-s*x,y]),.046);
    for(const y of [0,.12,3.54,3.68])box(p,ochre,0,y,0,2.77,.05,.058);
    for(const side of [-1,1]){
      const x=side*1.077;
      cord(p,ochre,[[x-.135,.51,.02],[x-.135,3.03,.02],[x,3.21,.02],[x+.135,3.03,.02],[x+.135,.51,.02],[x,.34,.02],[x-.135,.51,.02]],.025);
      for(let j=0;j<6;j++){
        const y=.65+j*.408;
        if(j%2)disk(p,rock,x,y,.025,.071);
        else shape(rock,[[x-.09,y],[x,y+.16],[x+.09,y],[x,y+.04]]);
        box(p,ochre,x,y-.118,.02,.165,.029,.05);
      }
    }
    const clay=0xb87843;
    shape(clay,[[-.38,1.19],[-.17,1.2],[-.37,.32],[-.18,.214],[-.59,.214]]);
    shape(clay,[[-.19,1.28],[.09,1.32],[.36,.34],[.61,.21],[.23,.21]]);
    shape(clay,[[-.4,1.3],[-.35,1.82],[-.57,2.32],[-.43,2.51],[.04,2.51],[.16,2.26],[-.078,1.78],[.09,1.33]]);
    shape(lime,[[-.39,1.68],[-.022,1.68],[.406,1.021],[-.53,1.07]],.052);
    for(let j=0;j<6;j++)beam(p,ochre,[s*(.33-j*.059),1.62,.109],[s*(.42-j*.14),1.099,.109],.026,.018);
    shape(clay,[[-.34,2.45],[-.44,2.93],[-.26,3.077],[.04,3.02],[.176,2.804],[.067,2.785],[.043,2.636],[-.16,2.62],[-.133,2.45]]);
    shape(blue,[[-.478,2.437],[-.54,2.947],[-.304,3.142],[.045,3.057],[.12,2.951],[-.218,2.94],[-.202,2.443]],.052);
    disk(p,red,.19*s,3.297,.043,.144);
    disk(p,wood,.026*s,2.85,.055,.034);
    for(const [a,b,c] of [[[-.454,2.31],[-.71,1.86],[-.5,1.49]],[[.05,2.28],[.389,1.98],[.68,2.469]]]){
      const pts=[a,b,c].map(([x,y])=>[-s*x,y,.064]);
      cord(p,clay,pts,.072);oval(p,clay,...pts[2],.084,.111,.057);
    }
    beam(p,wood,[-s*.684,.24,.046],[-s*.684,2.807,.046],.04);
    for(let i=0;i<2;i++)cord(p,i?red:blue,[[s*.427,2.466,.11],[s*.21,2.23+i*.093,.11],[0,2.47,.11]],.038);
  }
  function lotusPanel(g){
    const p=group(g,0,.49,1.176);p.rotation.x=-.0526;
    for(const y of [0,.12,3.54,3.68])box(p,ochre,0,y,0,2.77,.05,.058);
    for(let i=-2;i<=2;i++){
      const x=i*.51,y=1.744-.195*Math.abs(i);
      cord(p,0x597459,[[x*.63,.16,.031],[x*.69,.77,.038],[x,y,.03]],.043);
      const flower=group(p,x,y,.045);flower.rotation.z=-i*.204;
      for(let j=-2;j<=2;j++){
        const petal=group(flower,0,0,(2-Math.abs(j))*.036);petal.rotation.z=.426*j;
        relief(petal,j%2?0x40877e:blue,0,[[0,0],[.112,.224],[0,.54],[-.112,.224]]);
      }
      disk(flower,gold,0,0,.11,.09);
    }
    sun(p,2.961,.067);
    for(const s of [-1,1])cord(p,rock,[[s*1.22,.21,.03],[s*1.22,2.44,.03],[s*.93,2.63,.03]],.031);
  }
  function banner(g,x,c){
    const geo=new THREE.PlaneGeometry(.51,1.25,4,12);
    const pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const u=pos.getX(j)+.255,v=.625-pos.getY(j);
      pos.setXYZ(j,u,6.077-v-.1*u,.031+u*.247*Math.sin(6*v+u*2));
    }
    mesh(g,geo,c,x,0,1.38);
    const back=geo.clone(),idx=back.index;
    for(let k=0;k<idx.count;k+=3){
      const a=idx.getX(k);idx.setX(k,idx.getX(k+1));idx.setX(k+1,a);
    }
    mesh(g,back,c,x,0,1.38);
  }
  function gate(g,outer=false){
    for(const s of [-1,1]){
      const p=group(g,s*2.36);
      for(let j=0;j<10;j++){
        const u=1-j*.02;
        block(p,[sand,0xe6b979,0xe3b777,0xdfb170][j%4],0,j*.452,0,3.54*u,.452,2.38*u,1-.02/u);
      }
      cornice(p,2.88,1.966,4.52,.68);
      if(outer)lotusPanel(p);else procession(p,s);
      for(const k of [-1,1]){
        beam(p,lime,[k*1.735,0,1.168],[k*1.396,4.53,.938],.098,.097);
        const x=k*1.39;
        round(p,wood,x,3.03,1.381,.053,6.06,.042);
        round(p,gold,x,6.19,1.381,.094,.29,0);
        banner(p,x,s===1?blue:red);
      }
      box(g,lime,s*.759,1.536,1.12,.249,3.072,.243);
      for(let j=0;j<9;j++)disk(g,ochre,s*.759,.31+j*.304,1.232,.057);
    }
    box(g,ochre,0,3.39,0,2.22,.93,1.88);
    cornice(group(g),2.34,1.97,3.79,.396);
    sun(g,3.371,1.081);
  }
  function face(p,c,paint=false){
    const trim=paint?blue:ochre;
    loft(p,c,[[-.033,.161,.196,.183],[.037,.277,.317,.15],[.235,.376,.39,.082],
      [.469,.451,.455,.047],[.713,.466,.444,.039],[.99,.436,.416],[1.14,.28,.31]],16);
    loft(p,c,[[.339,.107,.081,.515],[.397,.088,.099,.534],[.72,.042,.034,.466]],8);
    for(const s of [-1,1]){
      const cheek=group(p,s*.201,.581,.449);
      cheek.rotation.y=s*.37;
      oval(cheek,rock,0,0,0,.142,.046,.023);
      oval(cheek,lime,0,.006,.014,.101,.027,.018);
      oval(cheek,wood,0,.005,.031,.034,.032,.011);
      cord(cheek,wood,[[-s*.128,.078,.016],[0,.128,.03],[s*.17,.114,-.01]],.022);
      oval(p,c,s*.453,.446,.14,.091,.149,.108);
      const flap=group(p,s*.53,0,.054);
      loft(flap,trim,[[-.397,.153,.149,.343,s*.062],[-.12,.176,.161,.28,s*.103],
        [.33,.136,.284,.012,s*.06],[.769,.21,.389,-.05,s*.031],[1.086,.149,.365,-.05]],8);
      for(let j=0;j<7;j++){
        const y=-.315+j*.158;
        beam(flap,paint?gold:sand,[-.105,y,.484-.245*(y+.315)],[.15,y,.484-.245*(y+.315)],.026,.028);
      }
    }
    oval(p,rock,0,.211,.486,.137,.03,.032);
    oval(p,ochre,0,.166,.472,.119,.034,.049);
    loft(p,trim,[[-.421,.068,.066,.519],[-.352,.097,.083,.51],[.065,.064,.082,.449]],8);
    loft(p,trim,[[.832,.528,.521],[.983,.697,.596],[1.19,.636,.52],[1.344,.344,.33]],14);
    loft(p,paint?gold:sand,[[.858,.58,.555],[.919,.649,.586]],16);
    cord(p,gold,[[0,.889,.567],[0,1.138,.65],[0,1.252,.558]],.043);
    oval(p,gold,0,1.162,.607,.082,.126,.055);
  }
  function king(p,broken){
    block(p,ochre,0,0,0,2.21,.449,3.17);
    block(p,0xb57d48,0,.36,-.43,1.91,1.89,1.52,.962);
    for(const s of [-1,1]){
      const leg=group(p,s*.403,0,.716);
      loft(leg,sand,[[.46,.21,.23],[.786,.216,.259],[1.38,.289,.316,-.052],
        [1.73,.27,.273],[1.98,.317,.344],[2.133,.27,.283]],10);
      oval(leg,sand,0,2.031,-.557,.391,.386,.957);
      oval(leg,sand,0,.573,.266,.288,.205,.536);
      for(let j=0;j<5;j++)oval(leg,sand,s*(j-2)*.103,.502,.719-.024*j,.061,.092,.139);
    }
    loft(p,lime,[[1.71,.739,.718,.044],[2.08,.82,.872,.113],[2.392,.734,.699,-.019],[2.586,.603,.502,-.219]]);
    for(let n=-5;n<=5;n++)beam(p,ochre,[n*.066,2.369,.654-.009*n*n],[n*.081,1.78,.811-.007*n*n],.031,.043);
    if(broken){
      for(let j=0;j<6;j++)stone(p,j%2?ochre:sand,.378*Math.cos(j),2.52,.326*Math.sin(j),.318).scale.y=.51;
      return;
    }
    loft(p,sand,[[2.405,.647,.502,-.218],[2.78,.596,.456,-.24],[3.29,.772,.538,-.249],
      [3.593,.902,.551,-.231],[3.792,.823,.448,-.253],[3.91,.427,.36,-.218],[4.233,.326,.292,-.206]],16);
    for(const s of [-1,1]){
      const arm=group(p,s*.834,0,0);
      loft(arm,sand,[[2.416,.179,.214,.359,-s*.104],[2.65,.21,.229,.173],[3.22,.195,.211,-.074],
        [3.481,.247,.251,-.152,-s*.045],[3.676,.229,.207,-.173,-s*.081],[3.78,.109,.13,-.166,-s*.146]],10);
      oval(arm,sand,-s*.211,2.502,.522,.208,.196,.519);
      oval(arm,sand,-s*.318,2.387,.866,.195,.135,.239);
      for(let j=0;j<4;j++)oval(arm,sand,-s*(.203+.076*j),2.325,1.01,.047,.107,.145);
    }
    for(let j=0;j<4;j++){
      const y=3.109+j*.134,w=.634-.066*j;
      cord(p,j%2?lime:ochre,[[-w,3.789,.022],[-.71*w,y+.163,.239],[0,y,.315],[.71*w,y+.163,.239],[w,3.789,.022]],.053);
    }
    disk(p,gold,0,3.117,.337,.11);
    face(group(p,0,4,-.17),sand);
    loft(p,ochre,[[5.168,.524],[5.49,.466],[5.851,.324],[6.282,.423],[6.491,.412],[6.569,.263]],14).position.z=-.19;
    round(p,sand,0,6.273,-.19,.431,.113,.461,14);
  }
  function abu(g,h){
    const y=Math.min(...h),p=group(g,0,y,3.56);
    for(let j=-5;j<=5;j++){
      const a=group(p,j*1.05,0,-1.834+.011*j*j);
      const H=9.6-.102*j*j+.39*Math.sin(5*j);
      // Interlocking sandstone shoulders taper into a broken crest.
      const lean=.31*Math.sin(j*3.47);
      loft(a,j%2?rock:0xb97549,[[0,1.67,2.58],[H*.42,1.32,2.326,-.057],
        [H*.69,1.394,2.21,.06,lean],[H*.87,1.177,1.96,.14,lean],
        [H*.95,.942,1.61,.12,-lean],[H,.496,.794,-.23,-lean]],9);
      for(let n=0;n<3;n++){
        const b=stone(a,n===1?0xc27b49:0xb77343,.39*Math.cos(j+n),H*(.805+n*.068),1.04-.184*n,.849);
        b.scale.set(1.33,.68,1.16);b.rotation.set(.16*j,n,.15*Math.sin(j));
      }
      for(let k=0;k<4;k++)stone(a,k%2?ochre:rock,0,H*(.14+k*.229),-1,1.54).scale.set(.85,1.25,1.29);
    }
    for(const s of [-1,1]){
      box(p,ochre,s*3.32,-.18,2.39,6.64,.36+h[s<0?1:2]-y,4.82).position.y+=(h[s<0?1:2]-y)/2;
      const side=group(p,s*3.04,h[s<0?1:2]-y);
      box(side,ochre,0,3.65,0,5.93,7.37,2.25);
      cornice(side,5.93,2.25,7.253,.387);
      for(let j=0;j<8;j++){
        const a=group(side,(j-3.5)*.711,7.599,.861);
        loft(a,sand,[[0,.274],[.163,.257],[.341,.158]],8);
        oval(a,ochre,0,.423,.047,.15,.157,.171);
        for(const k of [-1,1])cord(a,sand,[[k*.126,.182,.148],[k*.231,.362,.141],[k*.21,.541,.13]],.049);
      }
      for(let k=0;k<2;k++)king(group(side,s*(k?1.32:-1.19),0,1.81),s<0&&!k);
    }
    box(p,dark,0,2.05,1.18,1.36,4.1,.2);
    for(const s of [-1,1])box(p,sand,s*.8,2.14,1.37,.29,4.28,.6);
    box(p,sand,0,4.33,1.34,2.16,.4,.69);
    // Carved lintels, recessed sun niche, small royal figures and fallen masonry.
    for(const s of [-1,1]){
      const facade=group(p,s*3.04,0,1.19);
      for(const y of [6.82,7.19])box(facade,sand,0,y,0,5.98,.11,.21);
      for(let j=0;j<20;j++){
        const x=(j-9.5)*.291;
        box(facade,j%3?rock:ochre,x,7,.051,.157,.23,.09);
      }
      for(const x of [-2.54,0,2.54]){
        const reliefs=group(facade,x,4.173,-.05);
        for(let n=0;n<5;n++){
          const y=n*.475;
          disk(reliefs,n%2?sand:rock,0,y,.024,.083);
          box(reliefs,rock,0,y-.157,.027,.297,.033,.049);
        }
        for(const k of [-1,1])box(reliefs,sand,.215*k,.954,.025,.036,2.381,.042);
      }
      for(const col of [-2.49,0,2.49]){
        const a=group(facade,col,0,.81);
        block(a,sand,0,.31,0,.45,1.25,.44,.72);
        stone(a,lime,0,1.71,0,.221).scale.y=1.23;
        round(a,ochre,0,2.04,0,.19,.32,.11);
      }
      for(let j=0;j<9;j++){
        const y=.43+j*.413;
        box(p,rock,s*.79,y,1.69,.2,.049,.051).rotation.z=j%2?.37:0;
        box(p,rock,s*.79,y+.11,1.69,.052,.134,.05);
      }
      box(p,sand,s*.68,5.62,1.26,.14,1.94,.19);
      box(p,ochre,s*.42,5.52,1.28,.34,1.19,.25);
    }
    block(p,lime,0,4.59,1.36,.51,1.16,.41,.69);
    stone(p,sand,0,5.89,1.36,.244);
    box(p,sand,0,6.69,1.24,1.65,.13,.33);
    box(p,rock,0,4.38,1.72,1.98,.09,.13);
    for(let j=0;j<9;j++){
      const m=stone(p,j%2?sand:ochre,-2.16+.73*Math.sin(2.4*j),.18,3.55+j*.114,.24+.12*Math.cos(j));
      m.scale.x=1.32;
    }
    disk(p,gold,0,6.31,1.44,.32);
    for(let n=0;n<5;n++)box(p,lime,0,.04*n,5-.32*n,2.46,.095*n+.07,.36);
  }
  function pyramid(g,rng,small=false){
    const w=small?5.3:15.2,n=small?13:31,h=w*.68/n;
    for(let j=0;j<n;j++){
      const a=w*(1-j/n),b=w*(1-(j+.87)/n);
      block(g,[sand,0xe5b979,0xdbab68,lime][j>n-4?3:j%3],0,j*h,0,a,h,a,b/a);
      for(let k=0;k<4;k++){
        const f=group(g);f.rotation.y=k*Math.PI/2;
        for(let x=-a/2+.47+rng()*.49;x<a/2-.37;x+=.74+rng()*.7)
          box(f,rng()<.24?ochre:0xf0c689,x,(j+.46)*h,a/2-.107,.52,h*.79,.09).rotation.x=-.58;
      }
    }
    block(g,lime,0,h*n,0,.23,.17,.23,0);
    if(small)return;
    const door=group(g,0,1.01,6.82);door.rotation.x=-.61;
    box(door,dark,0,.58,.12,1.03,1.47,.34);
    for(const s of [-1,1])beam(door,lime,[0,1.94,.39],[s*1.14,1.03,.39],.31,.35);
  }
  return {sand,lime,red,blue,gold,dark,ochre,rock,wood,beam,block,loft,disk,sun,cornice,column,obelisk,gate,face,king,abu,pyramid};
})();
