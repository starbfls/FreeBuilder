// Venetian masonry. Local +Z is the public facade.
const veniceCraft=(()=>{
  const {beam,loft}=nileCraft;
  const ivory=0xffecc9,stoneC=0xd6bda1,brick=0xb86043,terra=0xb44a2b,rose=0xe6a28b,
    gold=0xe2a439,green=0x488478,glass=0x304353,ink=0x342c2e,oak=0x764335,slate=0x657988;
  function polygon(g,c,pts,z,d){
    const path=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    return mesh(g,new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),c,0,0,z);
  }
  function arc(g,c,x,y,z,w,h,t,d,point=false,n=12){
    const xy=(k,inset)=>{
      const a=k*Math.PI/n;
      return [x+(w-inset)*Math.cos(a),y+(h-inset)*Math.sin(a)*(point?1-.37*Math.abs(Math.cos(a)):1)];
    };
    const pts=[];
    for(let k=0;k<=n;k++)pts.push(xy(k,0));
    for(let k=n;k>=0;k--)pts.push(xy(k,t));
    polygon(g,c,pts,z,d);
  }
  function medallion(p,x,y,z,r,c){
    round(p,c,x,y,z,r,.067,r,14).rotation.x=Math.PI/2;
  }
  function column(g,x,z,h,r=.1,c=ivory){
    loft(group(g,x,0,z),c,[[0,r*1.52],[.09*h,r*1.52],[.13*h,r],[.79*h,r*.83],[.85*h,r*1.23],[.91*h,r*1.14],[h,r*1.67]],8);
  }
  function windowArch(g,x,y,w,h,point=false,trim=ivory,fill=glass){
    const p=group(g,x,y),r=w*.5,cap=Math.min(h*.49,point?w*.8:r),s=h-cap;
    const pts=[[-r,0],[r,0]];
    for(let k=0;k<=8;k++){
      const a=k*Math.PI/8;
      pts.push([r*Math.cos(a),s+cap*Math.sin(a)*(point?1-.37*Math.abs(Math.cos(a)):1)]);
    }
    polygon(p,fill,pts,-.038,.086);
    arc(p,trim,0,s,.042,r+.06,cap+.067,.087,.088,point,8);
    for(const a of [-1,1])box(p,trim,a*r,s/2,.078,.073,s,.105);
    box(p,trim,0,.013,.087,w+.197,.086,.19);
    box(p,stoneC,0,s,.069,w,.039,.037);
    box(p,stoneC,0,h*.45,.072,.036,h*.89,.052);
  }
  function rail(p,w,c=ivory){
    for(const y of [.062,.49])box(p,c,0,y,0,w,.079,.094);
    const n=Math.ceil(w/.241);
    for(let j=0;j<=n;j++)round(p,c,w*(j/n-.5),.273,0,.039,.434,.028,5);
  }
  function roof(p,w,d,h,c=terra){
    const a=w/2,b=d/2,r=Math.max(.08,a-b*.68);
    const verts=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0]];
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));
    geo.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4]);
    mesh(p,geo,c,0,0,0);
    box(p,oak,0,-.077,0,w,.157,d);
    for(const [i,j] of [[0,4],[1,5],[2,5],[3,4],[4,5]])beam(p,0xe08855,verts[i],verts[j],.084);
    for(const s of [-1,1])for(let j=1;j<5;j++){
      const t=j/5;
      box(p,0xc4613d,0,h*t+.008,s*b*(1-t),w*(1-t)+r*2*t,.034,.054);
    }
  }
  function cross(p,y){
    round(p,gold,0,y+.34,0,.042,.72);
    box(p,gold,0,y+.47,0,.43,.075,.075);
  }
  function dome(g,r,c=slate){
    const p=group(g);p.scale.setScalar(r);
    loft(p,ivory,[[0,1.04],[.12,1.04],[.16,.94],[.62,.94],[.71,1.046]],20);
    const profile=[[.69,1.05],[.88,1.02],[1.16,.948],[1.456,.788],[1.69,.537],[1.831,.27],[1.89,.129]];
    loft(p,c,profile,24);
    for(let j=0;j<12;j++){
      const a=group(p);a.rotation.y=j*Math.PI/6;
      box(a,glass,0,.381,.937,.117,.312,.045);
      box(a,stoneC,.164,.382,.93,.062,.456,.082);
      for(let k=1;k<profile.length;k++){
        const [y,z]=profile[k-1],[u,v]=profile[k];
        beam(a,0xacc1bb,[0,y,z],[0,u,v],.035);
      }
    }
    round(p,ivory,0,2,0,.164,.342,.157);
    round(p,gold,0,2.273,0,.227,.28,.047);cross(p,2.38);
  }
  function basilica(g,salute){
    box(g,stoneC,0,.17,0,12.7,.34,12.6);
    for(let j=0;j<5;j++)box(g,ivory,0,.04*j,7.199-.223*j,8.8,.07*j+.087,.25);
    if(salute){
      round(g,ivory,0,2.456,-.66,5.384,4.59,5.38,8).rotation.y=Math.PI/8;
      round(g,stoneC,0,4.84,-.66,5.65,.302,5.65,8).rotation.y=Math.PI/8;
      dome(group(g,0,4.96,-.66),3.64,0x7d969c);
      for(let j=0;j<8;j++){
        const side=group(g,0,0,-.66);side.rotation.y=j*Math.PI/4;
        const porch=group(side,0,.34,5.12);
        box(porch,ivory,0,1.64,0,3.719,3.266,1.19);
        windowArch(group(porch,0,0,.606),0,0,1.54,2.72,false,stoneC,j?glass:oak);
        for(const s of [-1,1]){
          column(porch,s*1.403,.72,3.27,.184);
          const scroll=group(porch,s*1.633,3.359,-.359);scroll.rotation.y=Math.PI/2;
          arc(scroll,ivory,0,1.473,-.16,1.036,1.37,.29,.32);
          medallion(scroll,1.01,1.54,.02,.297,stoneC);
          beam(scroll,ivory,[-.977,1.5,0],[-.677,0,0],.321);
        }
        polygon(porch,ivory,[[-2,3.255],[2,3.255],[0,4.235]],-.6,1.55);
        polygon(porch,stoneC,[[-1.42,3.367],[1.42,3.367],[0,4.023]],.949,.082);
      }
      return;
    }
    box(g,rose,0,2.421,-.52,10.96,4.36,9.57);
    for(const s of [-1,1]){
      const flank=group(g,s*5.49,0,-.44);flank.rotation.y=s*Math.PI/2;
      for(let j=-3;j<=3;j++)windowArch(flank,j*1.317,1.15,.833,2.47,true);
      for(const z of [-3.24,2.05])dome(group(g,s*3.245,4.59,z),1.826);
    }
    dome(group(g,0,4.611,-.49),2.697);
    for(let j=-2;j<=2;j++){
      const a=group(g,j*2.365,.325,4.882),h=j===0?3.2:2.55;
      box(a,ivory,0,h*.5,-.326,2.399,h,1.442);
      windowArch(group(a,0,0,.402),0,.014,1.68,h-.13,false,stoneC,oak);
      arc(a,gold,0,h-1.026,.536,.78,.721,.148,.098);
      for(const s of [-1,1])for(let k=0;k<2;k++)column(a,s*(.903+.204*k),.691,h-1.024,.088,k?rose:ivory);
      box(a,stoneC,0,h+.016,.419,2.406,.156,1.02);
      rail(group(a,0,h+.086,.87),2.352);
      const upper=group(a,0,h+.079,.034);
      windowArch(upper,0,0,2.044,2.115,false,ivory,j?0xbd8034:glass);
      arc(upper,ivory,0,1.084,.076,1.192,1.319,.15,.25);
      arc(upper,gold,0,1.083,.277,1.061,1.18,.047,.107);
      for(let k=0;k<11;k++){
        const t=k*Math.PI/10;
        stone(upper,ivory,1.185*Math.cos(t),1.11+1.317*Math.sin(t),.27,.109);
      }
      for(const s of [-1,1]){
        round(upper,ivory,s*1.121,1.342,.133,.123,2.71);
        round(upper,gold,s*1.121,3.061,.132,.179,.83,0);
      }
      medallion(upper,0,1.337,.123,.356,gold);
      medallion(upper,0,1.337,.177,.247,j?brick:green);
      cross(upper,2.47);
    }
  }
  function doge(g){
    box(g,stoneC,0,.146,0,11.91,.307,11.91);
    for(let k=0;k<4;k++){
      const p=group(g);p.rotation.y=k*Math.PI/2;
      const a=group(p,0,.298,5.699);
      box(a,brick,0,1.96,-1.815,11.5,4,1.014);
      for(const [n,y,h] of [[7,0,1.386],[14,2.104,.832]]){
        const w=11.4/n;
        for(let j=0;j<=n;j++){
          const x=j*w-5.7;
          column(group(a,0,y),x,0,h,n===7?.153:.079);
          if(!j)continue;
          arc(a,ivory,x-w/2,y+h,-.136,w*.55,n===7?.731:.477,.114,.288,true);
          if(n===14){
            const f=group(a,x-w/2,3.535,.014);
            for(let u=0;u<4;u++){
              const t=group(f);t.rotation.z=u*Math.PI/2;
              arc(t,ivory,0,.097,-.11,.132,.128,.057,.228,false,6);
            }
          }
        }
        box(a,ivory,0,y+(n===7?2.037:1.689),-.574,11.966,.146,1.794);
      }
      box(a,0xf4cbb0,0,5.238,-.787,11.606,2.921,1.713);
      for(let j=-10;j<=10;j++)for(let m=0;m<5;m++)
        box(a,rose,j*.536+m%2*.268,4.087+m*.532,.082,.256,.256,.038).rotation.z=.785;
      for(let j=-3;j<=3;j++)windowArch(group(a,0,0,.12),j*1.573,4.211,.754,1.911,true);
      box(a,ivory,0,6.732,-.667,11.95,.208,1.943);
      for(let j=-11;j<=11;j++)round(a,ivory,j*.51,7.035,0,.178,.524,.028,5);
      roof(group(a,0,6.976,-1.369),11.4,2.646,.644);
      rail(group(a,0,3.956,.549),2.28);box(a,ivory,0,3.918,.295,2.43,.152,.774);
    }
  }
  function tower(g,clock=false){
    const h=clock?4.6:8.31;
    box(g,brick,0,h/2,0,2.52,h,2.52);
    for(let j=0;j<4;j++){
      const a=group(g);a.rotation.y=j*Math.PI/2;
      for(let k=-2;k<=2;k++)box(a,0xd58058,k*.551,h/2,1.28,.116,h,.143);
      if(clock){
        medallion(a,0,3.07,1.383,1.091,gold);medallion(a,0,3.07,1.453,.951,glass);
        for(let k=0;k<12;k++)medallion(a,.787*Math.sin(k*Math.PI/6),3.07+.787*Math.cos(k*Math.PI/6),1.507,.057,gold);
        beam(a,gold,[0,3.07,1.56],[.46,3.622,1.56],.069);
      }
      for(let k=-1;k<=1;k++)windowArch(group(a,0,0,1.298),k*.807,h+.187,.542,1.504);
    }
    for(const y of [.23,h,h+1.904,h+2.863])box(g,ivory,0,y,0,3.045,.279,3.045);
    box(g,ivory,0,h+1.391,0,2.594,2.762,2.594);
    round(g,green,0,h+4.831,0,2.103,3.869,.086,4).rotation.y=.785;
    cross(g,h+6.733);
  }
  // Local X spans the canal. Keep the 4.52 half-span used by venicePack.fit.
  function rialto(p){
    const lime=0xfff2d9,shade=0xd4c3ae,cap=0xf5e4ce;
    const deck=x=>2.34-.585*Math.max(0,Math.abs(x)-.76);
    const vault=x=>1.51-.117*x*x;
    const width=1.84;
    // Build the soffit and both spandrels as one closed section.
    const profile=[[-4.52,.14],[-.76,2.34],[.76,2.34],[4.52,.14],[4.52,-.18]];
    for(let j=18;j>=-18;j--)profile.push([j*.21,vault(j*.21)]);
    profile.push([-4.52,-.18]);
    polygon(p,cap,profile,-width,2*width);
    for(const side of [-1,1]){
      for(let j=0;j<20;j++){
        const x=.76+j*.188;
        box(p,j%3?lime:0xead8bf,side*(x+.094),deck(x)-.071,0,.19,.15,3.74);
      }
      const face=group(p,0,0,width*side);face.rotation.y=side<0?Math.PI:0;
      for(let j=-18;j<18;j++){
        const a=j*.21+.004,b=a+.202;
        const edge=(x,t)=>[x+t*x*.064,vault(x)+t];
        polygon(face,[lime,0xeee0ca,0xf5e9d8][Math.abs(j)%3],
          [edge(a,0),edge(b,0),edge(b,.215),edge(a,.215)],0,.087);
        beam(face,shade,[...edge(a,.23),.064],[...edge(b,.23),.064],.023);
      }
      polygon(face,lime,[[-.106,1.43],[.106,1.43],[.18,1.91],[-.18,1.91]],.08,.085);
      medallion(face,0,1.73,.178,.095,stoneC);
      box(face,lime,0,2.34,0,1.58,.12,.19);
      rail(group(face,0,2.37,0),1.52,lime);
      for(const s of [-1,1]){
        for(const y of [.04,.49])beam(face,lime,[s*.76,2.34+y,0],[s*4.52,.14+y,0],.061);
        for(let j=0;j<=20;j++){
          const x=.76+j*.188,post=j%5===0;
          const bal=group(face,s*x,deck(x),0);
          if(post){
            box(bal,cap,0,.279,0,.145,.59,.19);
            box(bal,lime,0,.566,0,.2,.073,.23);
          }else loft(bal,lime,[[.06,.046],[.14,.033],[.21,.061],[.35,.03],[.46,.049]],6);
        }
        // Roundels set in the spandrels.
        medallion(face,s*3.48,.553,.081,.177,shade);
        medallion(face,s*3.48,.553,.124,.121,lime);
      }
      const row=group(p,0,0,side*.93);row.rotation.y=side<0?Math.PI:0;
      for(const s of [-1,1]){
        const end=group(row);
        for(let j=0;j<5;j++){
          const x=s*(1.231+j*.634),y=deck(x);
          const shop=group(end,x,y,0);
          box(shop,cap,0,.61,0,.643,1.55,.886);
          windowArch(group(shop,0,0,.448),0,.265,.368,.882,false,lime,j%2?0x493834:0x35474a);
          box(shop,shade,0,.18,.468,.553,.08,.113);
          box(shop,oak,0,.64,-.449,.47,1.29,.039);
          for(const k of [-1,1])box(shop,stoneC,k*.245,.67,-.478,.045,1.38,.066);
          box(shop,j%2?green:brick,0,1.199,-.593,.56,.056,.38).rotation.x=.29;
        }
        // A continuous tiled roof follows the stair pitch along each shop row.
        const strip=(z,h,c,r)=>beam(end,c,[s*.85,deck(.85)+h,z],[s*4.16,deck(4.16)+h,z],r*2);
        strip(.47,1.34,lime,.106);
        strip(-.47,1.34,lime,.082);
        for(const k of [-1,1]){
          for(let j=0;j<7;j++)strip(k*(j+.5)*.084,1.703-j*.045,j%2?terra:0xc4633d,.063);
        }
        strip(0,1.776,0xda8054,.063);
        const pier=group(row,s*.756,2.34,0);
        box(pier,cap,0,.79,0,.34,1.58,1.06);
        for(const k of [-1,1])column(pier,0,k*.536,1.61,.111,lime);
        for(const y of [.105,1.55])box(pier,lime,0,y,0,.469,.15,1.22);
      }
      const crown=[[-.92,4.75],[.92,4.75]];
      for(let j=0;j<=22;j++)crown.push([.92*Math.cos(j*Math.PI/22),3.93+.8*Math.sin(j*Math.PI/22)]);
      polygon(row,cap,crown,-.53,1.06);
      arc(row,cap,0,3.93,-.531,.927,.819,.325,1.062,false,22);
      for(const k of [-1,1]){
        const front=group(row,0,0,k*.537);front.rotation.y=k<0?Math.PI:0;
        arc(front,lime,0,3.93,0,.718,.613,.107,.079,false,18);
        polygon(front,cap,[[-1,4.676],[0,5.08],[1,4.676]],-.091,.11);
        box(front,lime,0,4.675,.044,2.08,.112,.14);
        medallion(front,0,4.848,.069,.113,stoneC);
        box(front,lime,0,4.497,.088,.145,.236,.13);
      }
      for(const k of [-1,1]){
        const roofSide=group(row,k*.545,4.919,0);
        roofSide.rotation.z=-k*.377;
        box(roofSide,terra,0,0,0,1.19,.108,1.36);
        for(let j=-5;j<=5;j++)box(roofSide,0xd67950,0,.061,j*.12,1.19,.032,.042);
        for(const z of [-.69,.69])box(roofSide,lime,0,-.021,z,1.2,.134,.065);
      }
    }
  }
  function bridge(g,id){
    const wood=id==='veAcademy',covered=id==='veSighs';
    const p=group(g);p.rotation.y=Math.PI/2;
    if(id==='veRialto')return rialto(p);
    const light=id==='veLiberty';
    const r=covered?2.27:3.85,h=covered?2.6:light?.97:1.43,b=light?1.13:.87,c=wood?oak:light?green:id==='veBrick'?brick:ivory;
    const y=x=>.1+h*(1-(x/r)**2);
    for(let j=0;j<28;j++){
      const x=r*(j/14-1),u=x+r/14;
      polygon(p,wood?oak:j%2?stoneC:c,[[x,y(x)-.403],[u,y(u)-.403],[u,y(u)],[x,y(x)]],-b,b*2);
      for(const s of [-1,1]){
        const z=s*b;
        beam(p,c,[x,y(x)+.55,z],[u,y(u)+.55,z],.119);
        beam(p,c,[x,y(x)-.305,z],[u,y(u)-.305,z],.131);
        if(!covered){
          const post=group(p,x,y(x),z);
          if(light){
            const pane=group(p,(x+u)/2,(y(x)+y(u))/2+.27,z);
            pane.rotation.z=Math.atan2(y(u)-y(x),u-x);
            box(pane,0x71aaa9,0,0,0,Math.hypot(u-x,y(u)-y(x))-.019,.46,.046);
          }else if(wood){
            box(post,oak,0,.26,0,.084,.61,.094);
            if(j%4===0)box(post,ink,0,.594,0,.137,.084,.157);
            beam(p,oak,[x,y(x)-.29,z],[u,y(u)-.56,z],.081);
            beam(p,oak,[x,y(x)-.56,z],[u,y(u)-.56,z],.103);
          }else{
            loft(post,ivory,[[0,.079],[.112,.066],[.23,.038],[.39,.077],[.52,.042]],6);
            const lift=id==='veBrick'?.19:.25;
            const voussoir=group(p,0,0,z+s*.038);
            polygon(voussoir,j%3?ivory:stoneC,[[x,y(x)-.42],[u-.008,y(u)-.42],[u-.008,y(u)-lift],[x,y(x)-lift]],-.052,.104);
          }
          if(j%7===0){
            box(post,light?ink:c,0,.263,0,.159,.64,.162);
            box(post,light?green:ivory,0,.627,0,.21,.093,.21);
          }
        }
        if(wood)beam(p,oak,[x,y(x),z],[u,y(u)+.5,z],.058);
      }
    }
    if(!covered)for(const s of [-1,1]){
      const pillar=group(p,s*r,.1,0);
      box(pillar,wood?oak:stoneC,0,-.106,0,.36,.19,b*2+.29);
      for(const k of [-1,1]){
        box(pillar,c,0,.29,k*b,.187,.72,.185);
        box(pillar,wood?ink:ivory,0,.672,k*b,.26,.115,.26);
      }
    }
    if(covered){
      for(const s of [-1,1]){
        const end=group(p,s*3.47);
        box(end,s<0?rose:stoneC,0,2.38,0,2.38,4.76,3.682);
        for(const z of [-1,1]){
          const face=group(end,0,0,z*1.848);face.rotation.y=z<0?Math.PI:0;
          windowArch(face,0,.027,1.31,2.054,false,ivory,oak);
          for(const x of [-.47,.47])windowArch(face,x,2.839,.56,1.196,true);
        }
        roof(group(end,0,4.831),2.79,4.046,.826);
      }
      box(p,ivory,0,h+.624,0,4.86,1.946,1.99);
      for(const s of [-1,1])for(const x of [-1.079,1.079]){
        const a=group(p,x,h+.065,s);a.rotation.y=s<0?Math.PI:0;
        windowArch(a,0,0,.874,1.131,false,stoneC);
        for(let j=-2;j<=2;j++)box(a,ivory,j*.159,.473,.123,.051,.906,.05);
      }
      roof(group(p,0,h+1.714),5.039,2.27,.61,slate);
    }
  }
  function row(g,rng,id){
    const grand=['veGold','vePalace','veHotel'].includes(id),count=grand?1:id==='veNarrow'?3:2;
    let left=-width/2;
    for(let k=0;k<count;k++){
      const w=k===count-1?width/2-left:width/count*(.88+.232*rng());
      const a=group(g,left+w/2);left+=w;
      const floors=grand?(id==='veHotel'?2:id==='veGold'?4:3):2+Math.floor(rng()*3),h=1.612+floors*1.261,d=3.68+rng()*.686;
      const style=Math.floor(rng()*6);
      const tone=grand?id==='veGold'?ivory:id==='veHotel'?rose:0xe9ba88:[0xe8a469,0xcf755a,0xffdb9c,0xe69d87,0xb96946,0xeac6a0,0xc0b090,0xa5bcaf,0xeedbc1,0x9caec2,0xa95642,0xd18c52][Math.floor(rng()*12)];
      const shutter=[green,0x345557,oak,0x475343][Math.floor(rng()*4)];
      box(a,tone,0,h/2,0,w,h,d);
      box(a,stoneC,0,.272,0,w,.54,d+.111);
      const f=group(a,0,0,d/2);
      for(const sign of [-1,1]){
        const face=group(a,0,0,sign*d/2);face.rotation.y=sign<0?Math.PI:0;
        box(face,ivory,0,h-.09,.074,w,.123,.19);
        box(face,stoneC,0,h-.23,.052,w,.059,.13);
        for(let n=0;n<Math.floor(w*2);n++)box(face,stoneC,(n+.5)*w/Math.floor(w*2)-w/2,h-.312,.104,.104,.13,.176);
        if(style%2===0)for(const edge of [-1,1])for(let n=0;n<7;n++){
          const len=n%2?.18:.29;
          box(face,stoneC,edge*(w-len)/2,.17+n*.3,.057,len,.269,.127);
        }
        if(!grand&&style===1)for(const edge of [-1,1]){
          const x=edge*(w*.5-.133);
          round(face,0x526557,x,h*.49,.14,.037,h*.98,.037,5);
          for(let n=0;n<floors;n++)box(face,ink,x,1.35+n*1.26,.14,.115,.065,.123);
        }
      }
      const cols=grand?(id==='veHotel'?5:id==='veGold'?7:6):count===3?2:rng()<.45?2:3;
      for(let l=0;l<floors;l++){
        const y=1.846+l*1.26;
        if(grand||l===0)box(f,grand?ivory:stoneC,0,y-.204,.032,w,.116,.169);
        for(let j=0;j<cols;j++){
          const x=(j-(cols-1)/2)*(w/(cols+.23));
          if(grand||l===0&&k===0||style===2||style===4&&l===floors-1)windowArch(f,x,y,grand?.714:.474,.931,grand,grand&&id==='veGold'?gold:ivory);
          else{
            box(f,glass,x,y+.438,.061,.469,.842,.127);
            box(f,stoneC,x,y+.51,.131,.461,.038,.03);
            box(f,ivory,x,y+.87,.099,.621,.075,.16);
            if(style===3)box(f,stoneC,x,y+.443,.134,.036,.82,.031);
            box(f,ivory,x,y,.113,.673,.084,.233);
            for(const s of [-1,1])box(f,shutter,x+s*.303,y+.429,.093,.132,.88,.08);
          }
          box(a,glass,x,y+.412,-d/2,.436,.795,.12);
          box(a,stoneC,x,y,-d/2-.066,.634,.087,.134);
          if(!grand)for(const s of [-1,1])box(a,shutter,x+s*.274,y+.412,-d/2-.073,.093,.821,.056);
        }
        if(grand||l===1&&rng()<.61){
          const len=grand?w*.65:w*.68;
          box(f,stoneC,0,y-.05,.297,len,.129,.644);
          rail(group(f,0,y,.567),len,grand?ivory:ink);
          if(!grand)for(let j=0;j<5;j++)stone(f,j%2?0xc6384b:green,(j-2)*.243,y+.453,.51,.144);
        }
      }
      windowArch(f,0,.022,grand?1.37:.87,1.507,false,ivory,oak);
      if(!grand&&style!==5){
        for(const s of [-1,1]){
          const dx=s*w*.349;
          box(f,glass,dx,.86,.06,w*.182,.61,.112);
          for(const j of [-1,0,1])box(f,ink,dx+j*w*.05,.86,.127,.029,.64,.04);
          box(f,ivory,dx,.519,.102,w*.22,.074,.181);
        }
      }
      if(id==='veCafe'||id==='veShop'){
        const sign=group(f,w*.37,1.08,.82);
        box(sign,ink,0,.24,0,.064,.42,.061);
        box(sign,oak,0,0,0,.53,.36,.076);
        medallion(sign,0,0,.049,.12,id==='veCafe'?gold:green);
      }
      if(grand)for(const s of [-1,1])for(const x of [1.459,2.59])windowArch(f,x*s,.141,.771,1.292,true);
      if(['veCafe','veShop','veHotel'].includes(id)){
        for(let j=-3;j<=3;j++)box(f,j%2?ivory:id==='veCafe'?brick:green,w*j/7,1.399,.507,w/7,.079,1.097).rotation.x=.34;
      }
      roof(group(a,0,h+.071),w+.035,d+.527,.586+rng()*.777,[terra,0xcb6441,0x9b4533,0x88473b,0xb36a48,0xce8159][style]);
      // Offset dormers and open shutters break up long roof lines.
      if(!grand&&rng()<.48){
        const t=group(a,(rng()-.5)*w*.36,h+.07,d*.313);
        box(t,tone,0,.304,0,.87,.621,.717);
        box(t,glass,0,.339,.376,.47,.424,.044);
        roof(group(t,0,.647),1.147,.922,.342);
      }
      if(!grand&&rng()<.64){
        for(const s of [-1,1])box(a,shutter,s*.633,.786,-d/2-.063,.345,1.36,.129);
        const back=group(a,0,0,-d/2);back.rotation.y=Math.PI;windowArch(back,0,.022,.79,1.539,false,stoneC,oak);
      }
      const x=w*(rng()-.5)*.57;
      box(a,brick,x,h+.847,-.531,.381,1.665,.429);
      round(a,stoneC,x,h+1.759,-.531,.226,.312,.384,6);
      if(id==='veAltana'){
        for(const s of [-1,1])for(const t of [-1,1])box(a,oak,s*w*.326,h+.794,t,.099,1.58,.099);
        box(a,oak,0,h+1.617,0,w*.739,.146,2.367);
        rail(group(a,0,h+1.659,1.12),w*.74,oak);
      }
    }
  }
  return {ivory,stoneC,brick,terra,rose,gold,green,glass,ink,oak,slate,beam,arc,roof,column,windowArch,rail,medallion,dome,basilica,tower,doge,bridge,row};
})();