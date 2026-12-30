// Each family shares an articulated skeleton. Distances are in cell units.
// Part 1 turns about the shoulder, 2 swings laterally, 4 flaps or undulates.
function atlasFaunaModel(id,lod,oval,stem,part){
  const sides=[-1,1],dark=0x28272a,white=0xfff6df,gold=0xf5ab39,umber=0x68432e;
  const ball=(x,y,z,r,col)=>oval(x,y,z,r,r,r,col,6);
  const line=(a,b,r,s,col)=>stem(a,b,r,s,col,5);
  const eyes=(x,y,z,r=.009,col=dark)=>{for(const s of sides)ball(x,y,z*s,r,col)};
  const oneOf=(...ids)=>ids.includes(id);
  if(oneOf('kelp','seaGrass','anemone','fanCoral')){
    const fan=id==='fanCoral',soft=id==='anemone',grass=id==='seaGrass';
    const shades=fan?[0xde6046,0xff9673]:soft?[0xe995ba,0xffcd93]:grass?[0x45966b,0x82c67e]:[0x247668,0x609658];
    for(let j=lod*6;j<lod*6+6;j++){
      const a=j*2.4,r=.065+.01*(j%10),x=Math.cos(a)*r,z=Math.sin(a)*r;
      const h=(.68+.27*Math.sin(5*j))*(fan? .32:soft? .137:grass? .18:.37);
      const p=fan?[x*.46,.018,z*.25]:[x,.009,z];
      const q=fan?[x*1.35,h*.55,z*.33]:[x*.86,h*.51,z];
      const tip=fan?[x*1.92,h,z*.32]:[x*1.33+.053,h,z*1.32];
      line(p,q,soft? .023:.015,.012,shades[0]);
      part(4);line(q,tip,.013,.004,shades[j%2]);
      if(soft)ball(...tip,.016,shades[1]);
      if(fan)for(const s of sides)line(q,[tip[0]+s*.065,h*.9,tip[2]],.01,.003,shades[1]);
      part(0);
    }
    return;
  }
  if(oneOf('whale','dolphin','fish','seal','turtle','croc','monitor','otter','hippo')){
    const big=id==='whale',fish=id==='fish',turtle=id==='turtle',hippo=id==='hippo';
    const reptile=oneOf('monitor','croc'),fluke=big||id==='dolphin';
    const color=({whale:0x365670,dolphin:0x6090a0,fish:0xff832e,seal:0x978e84,turtle:0x568b67,
      croc:0x647244,monitor:0xab813e,otter:0x865333,hippo:0x947b7c})[id];
    const y=id==='monitor'? .056:hippo? .059:.031;
    const length=big? .216:fish? .081:turtle? .134:.155;
    const width=big||hippo||turtle? .102:fish? .037:reptile? .053:.071;
    if(!lod){
      oval(0,y,0,length,width*.84,width,color,10);
      if(!fluke&&!fish){
        const x=hippo? .123:.154;
        oval(x,y+.017,0,hippo? .081:reptile? .074:.052,hippo? .062:.04,hippo? .082:.045,color);
      }
      if(!hippo&&!turtle){
        part(2);
        const end=big?-.304:fish?-.119:-.232;
        line([-length*.4,y,0],[end,y+.024,0],width*.83,.014,color);
        for(const s of sides){
          if(fluke)oval(end+.012,y+.024,s*.051,.048,.016,.076,color);
          if(fish)line([end+.028,y,0],[end-.012,y+s*.049,0],.014,.011,gold);
        }
      }
    }else if(lod===1){
      for(const s of sides){
        if(!fish&&!hippo){
          part(4);
          for(const j of turtle||reptile?[-1,1]:[1]){
            const a=[j*length*.42,y,s*width*.58],b=[a[0]-.064,.016,s*width*1.58];
            line(a,b,.032,.013,color);
            if(reptile)line(b,[b[0]+.048,.006,b[2]],.014,.008,color);
          }
          part(0);
        }
        if(hippo)ball(.109,.13,s*.052,.022,color);
      }
      if(fluke){
        line([-.036,.07,0],[-.079,big? .142:.127,0],.039,.004,color);
        oval(length*.84,y,0,big? .072:.083,.024,.037,color);
      }else if(turtle)oval(0,.066,0,.127,.071,.104,0x655d35,9);
      else if(hippo)oval(.187,.062,0,.062,.047,.069,0xb38a86);
      else if(reptile)oval(.202,y,0,.058,.022,.037,color);
      else if(fish)line([0,y,0],[0,y+.056,0],.022,.003,gold);
      else oval(.184,y+.01,0,.031,.023,.032,0xd3c0a3);
    }else{
      eyes(fish? .045:big? .152:fluke? .11:hippo? .157:.168,y+(hippo? .056:.032),width*(fluke? .62:fish? .64:hippo? .48:.35),.008);
      if(!fish&&id!=='monitor'){
        // Broken bow waves trail the two shoulders separately.
        part(3);
        for(const s of sides)for(let j=0;j<7;j++){
          const wave=t=>[length*(.93-t*.28),.012,s*width*(.63+.24*t-.015*t*t)];
          if(j!==4)line(wave(j),wave(j+1),.004,.002,big?0x9cd1d9:0xa8deda);
        }
        part(0);
      }
      if(turtle)for(let k=0;k<7;k++)oval(k? .069*Math.cos(k*1.047):0,k? .114:.133,k? .055*Math.sin(k*1.047):0,.037,.012,.033,0x97934e,6);
      if(reptile)for(let j=0;j<7;j++)for(const s of sides)line([-.15+j*.041,y+.024,.017*s],[-.163+j*.041,y+.068,.017*s],.015,.002,0x475332);
      if(fish)for(const x of [-.043,.017])oval(x,y,0,.012,.036,.038,white);
      if(fluke)for(const s of sides)line([-.11,.023,s*.027],[.12,.025,s*width*.67],.012,.013,0xbadad9);
      if(hippo)eyes(.213,.1,.027,.009);
      if(big)for(const s of sides)for(let j=0;j<3;j++)
        line([.11,.047,s*(.064-.008*j)],[.237,.027+j*.007,s*.018],.005,.002,0x849eae);
      if(id==='seal'||id==='otter')ball(.212,.054,0,.011,dark);
    }
    return;
  }

  if(oneOf('penguin','owl','crane','flamingo','egret','gull','macaw','toucan','duck')){
    const tall=oneOf('egret','flamingo','crane'),fly=oneOf('gull','macaw'),duck=id==='duck';
    const upright=oneOf('penguin','owl','toucan'),pink=id==='flamingo';
    const feather=({penguin:dark,toucan:dark,flamingo:0xff91a0,macaw:0xd93323,duck:0x977559})[id]||white;
    const wing=({crane:dark,gull:0x84959f,macaw:0x236fb0,owl:0xc2bbb0,duck:0x64655f,flamingo:0xe65768})[id]||feather;
    const y=tall? .205:fly? .27:duck? .047:.121,x=tall? .084:upright? .018:.09;
    const head=y+(tall? .183:upright? .114:duck? .079:.031);
    const headPart=tall||duck?1:upright?5:0;
    const beak=id==='toucan'? .162:tall? .124:.071;
    if(!lod){
      oval(0,y,0,upright? .079:.122,upright? .121:.069,.073,feather);
      part(headPart);
      if(tall){
        line([.065,y,0],[.016,y+.107,0],.031,.017,feather);
        line([.016,y+.107,0],[x,head,0],.017,.02,feather);
      }
      if(duck)line([.047,y,0],[x,head,0],.038,.036,0x1b684c);
      oval(x,head,0,tall? .044:.063,tall? .039:.06,.056,duck?0x126443:feather);
      part(0);
      for(const s of sides){
        if(!fly&&!duck)line([0,y-.027,s*.028],[s*.014,0,s*.035],tall? .009:.016,.009,pink?0xc64e60:umber);
        part(4);
        if(fly)line([0,y,s*.031],[-.031,y+.075,s*.228],.049,.011,wing);
        else oval(-.019,y,s*.055,upright? .042:.098,upright? .096:.052,.028,wing);
        part(0);
      }
    }else if(lod===1){
      part(headPart);
      line([x+.027,head,0],[x+beak,head-(pink? .038:.014),0],id==='toucan'? .037:.019,.005,gold);
      if(pink)line([x+beak,head-.038,0],[x+beak-.01,head-.065,0],.012,.005,dark);
      part(0);
      if(upright)oval(.047,y,0,.037,.09,.062,white);
      if(id==='crane'){part(1);ball(x,head+.034,0,.019,0xc02928);part(0)}
      if(duck)oval(.061,y+.042,0,.043,.012,.048,white);
      if(!upright)line([-.056,y,0],[-.162,y+.022,0],.038,.009,wing);
      for(const s of sides){
        if(!fly&&!duck)oval(.021,.009,s*.036,.032,.012,.018,gold);
        if(fly){
          part(4);line([-.024,y+.05,s*.14],[-.106,y+.012,s*.277],.027,.004,id==='macaw'?gold:dark);part(0);
        }
      }
    }else{
      part(headPart);
      if(id==='owl')eyes(x+.044,head,.029,.021,gold);
      eyes(x+(tall? .024:.048),head+.009,.032,id==='owl'? .012:.008);
      for(const s of sides)for(let j=0;j<3;j++){
        part(4);
        if(fly)line([-.016,y+.044,s*(.092+.032*j)],[-.098,y+.031,s*(.14+.036*j)],.012,.003,id==='macaw'?gold:white);
        else oval(-.042+j*.028,y+.031,s*.073,.012,.016,.009,id==='owl'?umber:white,5);
        part(0);
      }
    }
    return;
  }

  // Mammals. Shoulder, hip, muzzle and horn profiles distinguish silhouettes
  // before the coat, ears, toes and facial markings resolve at close range.
  const fur=({polarBear:0xf9f4dc,bear:0x805337,muskOx:0x544235,reindeer:0x92755c,snowLeopard:0xe5e2d3,
    marmot:0xb88153,wolf:0x887f77,boar:0x654b3e,squirrel:0xb54b23,redDeer:0xa94e27,bison:0x734731,
    tanuki:0x846956,panda:white,lion:0xd59949,giraffe:0xefba63,zebra:white,rhino:0x918a81,
    cheetah:0xe7b24e,tiger:0xe57c2c,gibbon:0x46362f,fennec:0xedc589,camel:0xc39761})[id];
  if(!fur)throw Error('Missing wildlife mesh '+id);
  const giant=oneOf('muskOx','bison','bear','polarBear','rhino','panda'),deer=oneOf('reindeer','redDeer');
  const long=id==='giraffe',cat=oneOf('tiger','lion','cheetah','snowLeopard');
  const running=long||deer||oneOf('zebra','camel');
  const sitting=oneOf('marmot','squirrel','gibbon'),short=oneOf('fennec','tanuki');
  const y=long? .236:running? .181:giant? .155:short? .096:.129;
  const x=sitting? .036:long? .172:giant? .14:.144;
  const head=long? .491:sitting? .236:running?(id==='camel'? .317:.274):giant? .183:y+.061;
  const neck=giant? .079:long? .039:.053;
  const width=giant? .098:.067,height=giant? .11:sitting? .122:.078;
  const mask=oneOf('panda','tanuki','gibbon');
  const accent=oneOf('panda','bison','muskOx','zebra')?dark:fur;
  const muzzle=cat||sitting||id==='panda'? .037:.063;
  if(!lod){
    oval(0,y,0,sitting? .078:giant? .174:.149,height,width,fur,9);
    for(const s of sides)for(const a of sides){
      const leg=giant? .037:running? .017:.023;
      const root=[a*(sitting? .038:.082),y,s*width*.55];
      const elbow=[root[0]-.014,y*.46,root[2]];
      const foot=[root[0]+s*.012,0,root[2]];
      if(id==='gibbon'&&a===1){root[1]=.19;elbow[2]*=2.8;foot[2]*=2.4}
      line(root,elbow,leg*1.35,leg,accent);
      line(elbow,foot,leg,leg*.73,accent);
    }
    if(id==='camel')for(const s of sides)oval(s*.054,y+.065,0,.066,.094,.069,fur);
    if(giant||id==='boar')oval(.065,y+.033,0,.109,.113,width,accent,9);
    part(1);
    line([sitting?0:.063,y,0],[x,head,0],neck*1.19,neck*.69,fur);
    oval(x,head,0,giant? .078:.058,giant? .07:.053,giant? .074:.051,fur);
    if(id==='lion')oval(x-.033,head,0,.071,.103,.096,0x874125,10);
  }else if(lod===1){
    part(1);
    oval(x+muzzle*.82,head-.016,0,muzzle*.83,.031,.034,id==='zebra'?dark:id==='boar'?0xab7661:giant?0xc1aa88:0xeee2be);
    for(const s of sides){
      if(oneOf('panda','bear','polarBear','gibbon','marmot')||cat)ball(x-.023,head+.046,s*.046,.022,id==='panda'?dark:fur);
      else line([x-.018,head+.023,s*.027],[x-.048,head+(id==='fennec'? .123:.081),s*.055],id==='fennec'? .035:.021,.006,fur);
      if(deer||long){
        const tip=[x-.052,head+(long? .086:.157),s*.066];
        line([x,head+.028,s*.016],tip,id==='reindeer'? .017:.011,.005,long?umber:0xd7b58b);
        if(long)ball(...tip,.012,umber);
        else for(let j=1;j<=3;j++)line([x-.012*j,head+.031+.03*j,s*(.015+.012*j)],[x+.043-j*.019,head+.089+.033*j,s*.078],.009,.002,0xc7a77b);
      }
      if(id==='muskOx'||id==='bison'){
        const drop=id==='muskOx'?-.046:.043;
        line([x,head+.04,s*.043],[x+.023,head+drop,s*.101],.024,.012,0xe3cfab);
        line([x+.023,head+drop,s*.101],[x+.056,head+drop+.041,s*.093],.012,.003,white);
      }
      if(id==='boar')line([x+.037,head-.032,s*.026],[x+.076,head+.012,s*.044],.012,.002,white);
      if(mask)oval(x+.041,head+.009,s*.031,.028,.022,.021,id==='gibbon'?0xbba995:dark);
    }
    if(id==='rhino')for(let j=0;j<2;j++)line([x+.05+j*.034,head+.005,0],[x+.062+j*.053,head+.064+j*.05,0],.024,.003,0xe3cfab);
    if(id==='zebra'||long)line([.039,y+.045,0],[x-.024,head+.047,0],.028,.013,dark);
    part(2);
    if(id==='squirrel'){
      line([-.048,.063,0],[-.151,.189,0],.034,.055,fur);
      oval(-.128,.223,0,.061,.084,.061,fur);
    }else if(cat||short||id==='wolf'){
      const r=cat? .013:.036;
      line([-.111,y,0],[-.199,y-.031,0],r,r,fur);
      line([-.199,y-.031,0],[-.262,y+.021,0],r,.012,id==='fennec'?white:dark);
    }else if(!sitting)line([-.118,y+.032,0],[-.151,y-.068,0],.018,.012,accent);
  }else{
    part(1);
    eyes(x+(giant? .056:.041),head+.012,giant? .043:.032,.009,mask?white:dark);
    ball(x+muzzle*1.55,head-.009,0,.013,dark);
    if(long)for(let j=0;j<5;j++)for(const s of sides)
      oval(.087+j*.018,y+.035+j*.044,s*(.039-.004*j),.018,.018,.009,0x925029,5);
    part(0);
    for(const s of sides){
      if(id==='zebra'||id==='tiger')for(let j=0;j<7;j++){
        const a=(j-3)*.033;
        const z=width*s*Math.sqrt(1-a*a/.025);
        line([a,y+.058,z*.68],[a+.013,y,z],.011,.008,dark);
        line([a+.013,y,z],[a-.006,y-.056,z*.62],.008,.003,dark);
      }
      if(long||id==='cheetah'||id==='snowLeopard')for(let j=0;j<14;j++){
        const a=(j%7-3)*.031+(j>6? .012:0)+.004*Math.sin(13*j);
        const z=width*s*(.825-a*a*19);
        ball(a,y+(j<7? .031:-.012)+.011*Math.cos(j*2.7),z,(long? .018:.009)*(1+.24*Math.cos(j)),long?0x91512b:dark);
      }
      if(id==='wolf'||id==='reindeer')oval(.06,y+.003,s*.043,.048,.067,.027,0xe6d6c1);
      for(const a of sides)oval(a*(sitting? .038:.082)+s*.012,.011,s*width*.55,.021,.014,.016,running?dark:accent,5);
    }
  }
  part(0);
}
if(typeof module!=='undefined')module.exports=atlasFaunaModel;

