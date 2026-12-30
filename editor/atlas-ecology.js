// Ecological potential derived from the snapshot. No models or per-cell
// objects are created here. Both the worker and the map use this catalogue.
function atlasEcology(){
  const names=['水域','冰雪','苔原','高山草甸','荒漠','干草原','绿色草甸','灌丛','稀树草原',
    '针叶林','混交林','落叶阔叶林','地中海疏林','常绿阔叶林','季雨林','热带雨林','湿地'];
  const styles=['','开阔草甸','林草交错','浓密林地','低矮灌丛','苔藓斑块','地衣荒原'];
  // Each entry contains eligible terrain brushes and optional individual plants.
  // Empty plant lists are deliberate. No replacement tree from an unrelated climate.
  const pools=[
    [[],[]],
    [['drift','highSnow'],[]],
    [['permafrost','thaw'],[]],
    [['passMeadow','pfFlowers'],['passShrub']],
    [['egSand','egGravel','egDune'],[]],
    [['siReeds','moor'],[]],
    [['grass','pfMeadow','pfFlowers'],[]],
    [['heath','moor'],['passShrub']],
    [['smGrass','smClay'],['egAcacia']],
    [['pfSpruces','pfLarches'],['pfSpruce','pfLarch']],
    [['pfBeeches','pfSpruces','oakwood'],['pfBeech','pfSpruce','oakTree']],
    [['oakwood','pfBeeches','mapleGrove'],['oakTree','pfBeech','suMaple']],
    [['turf','siReeds'],['vePine','veCypress']],
    [['siWood','suBamboo','osmanthusGrove'],['suMulberry','suPine']],
    [['smJungle','jungle'],['banyan','palm']],
    [['jungle','smJungle'],['banyan','palm']],
    [['grass'],['reedBed']]
  ];
  const coldPool=[['winterFir','birches'],['snowPine','snowBirch']];
  const tropicalMeadow=[['smGrass','turf'],[]];
  const polarWetland=[['permafrost','thaw'],[]];
  const tropicalWetland=[['egRush','smGrass'],['reedBed']];
  const bare=[[],[]];
  // Explicit admissible communities by region. High mountain refuges are
  // allowed across latitudes, but a cold, dry plain is never a sand desert.
  const allowed={
    global:names.map((_,i)=>i),
    polar:[0,1,2,16],
    boreal:[0,1,2,3,5,6,7,9,10,16],
    temperate:[0,1,2,3,5,6,7,9,10,11,16],
    mediterranean:[0,1,2,3,5,6,7,9,12,16],
    subtropical:[0,1,2,3,5,6,7,9,10,13,16],
    tropical:[0,1,2,3,4,5,6,8,14,15,16]
  };
  // Legacy files may have a hot desert label on dry, cold ground.
  // Keep the stored weather intact and constrain the visible zone and asset pool.
  function climateZone(profile,id){
    if(!id||!profile||profile==='global'||id<=3)return id;
    if(profile==='polar')return 2;
    if(profile==='boreal')return 6;
    if(profile==='temperate')return id===6?6:7;
    if(profile==='mediterranean')return 8;
    if(profile==='subtropical')return 9;
    return id===4||id===5||id===11?id:10;
  }
  // Region affinity changes species within a biome, never its climate limits.
  const realms=['','东亚季风','西岸温带','大陆内陆','海岛沿岸'];
  const labels={cherry:'山樱',weeping:'垂枝樱',bamboo:'翠竹',ginkgo:'银杏',cedar:'杉木',blackPine:'黑松',
    wisteria:'紫藤',osmanthus:'桂花',banana:'芭蕉',rowan:'花楸',olive:'橄榄',baobab:'猴面包树',
    datePalm:'椰枣',mangrove:'红树',willow:'垂柳',frostFir:'覆雪冷杉',cactus:'仙人掌',fern:'蕨类',
    heather:'石楠',lavender:'薰衣草',plume:'芒草',lupine:'羽扇豆',daisy:'雏菊',poppy:'虞美人',
    gentian:'龙胆',lotus:'荷花',lily:'睡莲',papyrus:'纸莎草',cattail:'香蒲',duckweed:'浮萍',iris:'水鸢尾',
    elm:'榆树',poplar:'白杨',chestnut:'栗树',linden:'椴树',
    siberianPine:'西伯利亚松',dwarfBirch:'矮桦',juniper:'杜松',plum:'梅花',peach:'桃花',magnolia:'木兰',camellia:'山茶',
    dipterocarp:'望天树',treeFern:'树蕨',traveller:'旅人蕉',orchid:'野生兰花',euphrates:'胡杨',
    dragonTree:'龙血树',agave:'龙舌兰',saguaro:'巨柱仙人掌',azalea:'杜鹃',rose:'野蔷薇',blueberry:'越橘',
    thorn:'荆棘',tulip:'野生郁金香',dandelion:'蒲公英',wildLily:'野百合',edelweiss:'高山雪绒花',
    lichen:'地衣',mushroom:'野生蘑菇',liana:'热带藤蔓'};
  const flora=['',...Object.keys(labels)];
  const codes=Object.fromEntries(flora.map((key,i)=>[key,i]));
  function populateFlora(world,large,dist,hash,noise){
    const {w,h,c,ecology:eco,regions,water,temperature,rainfall,elevation}=world;
    const profile=c.climate||'global',global=profile==='global';
    const warm=global||profile==='tropical'||profile==='subtropical';
    const mild=global||profile==='temperate'||profile==='subtropical';
    const region=new Uint8Array(eco.style.length),stand=new Uint8Array(w*h),floor=new Uint8Array(w*h);
    const shift=hash(c.seed+'|realm')%4;
    for(let i=1;i<region.length;i++)if(eco.style[i])region[i]=1+hash(c.seed+'|province|'+i)%4;
    large.forEach((id,j)=>region[id]=1+(j+shift)%4);
    // Two spatial scales keep groves together, with smaller floral patches.
    const grove=noise(hash(c.seed+'|stands'),Math.max(9,w>>4),Math.max(6,h>>4),c.wrap);
    const detail=noise(hash(c.seed+'|ground'),Math.max(13,w>>2),Math.max(9,h>>2),c.wrap);
    function touches(i,x,y,sea){
      const offset=y&1?1:-1;
      const a=x?i-1:c.wrap?i+w-1:i,b=x<w-1?i+1:c.wrap?i-w+1:i;
      const d=offset>0?b:a;
      function hit(j){return sea?!eco.biome[j]&&water.kind[j]!==2:!!eco.biome[j]}
      return hit(a)||hit(b)||y>0&&(hit(i-w)||hit(d-w))||y<h-1&&(hit(i+w)||hit(d+w));
    }
    for(let i=0;i<w*h;i++){
      const b=eco.biome[i],wet=water.kind[i],t=temperature[i]/10;
      if((!b&&wet!==2)||b===1||wet===1||wet===4)continue;
      const y=(i/w)|0,x=i-y*w,u=(x+.25+.5*(y&1))/w,v=(y+.5)/h;
      const f=detail(u,v);
      if(wet===2){
        if(t>5&&profile!=='polar'&&profile!=='boreal'&&f>-.32&&touches(i,x,y,false)){
          floor[i]=t>15&&f>.15?codes.lotus:f<-.08?codes.duckweed:codes.lily;
        }
        continue;
      }
      const g=grove(u,v),r=region[regions[i]],east=r===1,shore=dist[i]<=1;
      const forest=eco.canopy[i]>0,rain=rainfall[i];
      const coast=elevation[i]<380&&touches(i,x,y,true);
      let tree=0,herb=0;
      if(wet===3||wet===5){
        if(warm&&t>19&&coast&&rain>700&&g>-.45){
          tree=codes.mangrove;
          eco.canopy[i]=Math.round(eco.cover[i]*.67);
        }
        if(t>3&&profile!=='polar')herb=warm&&t>19&&f>.12?codes.papyrus:f>-.12?codes.iris:codes.cattail;
      }else if(b===4){
        if(t>17&&f>.36)herb=codes.cactus;
      }else if(forest){
        if(b===9){
          if(t<3&&g>.08)tree=codes.frostFir;
          else if(g<-.5)tree=codes.rowan;
          else if(mild&&east&&g>.24)tree=codes.cedar;
        }else if(b===8){
          if(shore&&t>19&&rain<720)tree=codes.datePalm;
          else if((r===3||r===2)&&g>.28)tree=codes.baobab;
        }else if(b===12&&g>.1)tree=codes.olive;
        else if(mild&&b>=10&&b<=13&&b!==12){
          if(coast&&g<.3)tree=codes.blackPine;
          else if(shore&&g<-.18)tree=codes.willow;
          else if((east||r===4)&&t>10&&t<24&&rain>900&&g<-.29)tree=codes.bamboo;
          else if(east&&t>7&&t<19&&g>.21)tree=shore||g>.68?codes.weeping:codes.cherry;
          else if(east&&g<-.1)tree=codes.ginkgo;
          else if(east&&g>.11&&t>10)tree=codes.wisteria;
          else if(b===13&&g>.27)tree=codes.osmanthus;
          else if(t<12&&g>.39)tree=codes.cedar;
          else if(r===4&&g>.48&&t<18)tree=codes.cherry;
        }else if(b===14||b===15){
          if(coast&&g<-.12)tree=codes.mangrove;
          else if((east||r===4)&&rain>1050&&g>.48)tree=codes.bamboo;
          else if(g<-.32)tree=codes.banana;
        }
        if(t>4&&rain>820&&f>.08)herb=codes.fern;
        else if(t>1&&t<14&&f<-.42)herb=codes.heather;
      }else if(b===3&&f>.09)herb=codes.gentian;
      else if((b===6||b===7||b===5)&&t>2){
        if((profile==='mediterranean'||global&&world.zone[i]===8)&&f>.09)herb=codes.lavender;
        else if((east||r===4)&&f<-.25)herb=codes.plume;
        else if(b===7&&f>.08)herb=codes.heather;
        else if(b===6&&f>.18)herb=g>.26?codes.lupine:g<-.28?codes.poppy:codes.daisy;
      }
      // Reuse the two continuous fields. Keep thin riparian belts and
      // rare stands intact, then fill clearings and understory independently.
      if(!wet&&b!==1){
        if(b===2){
          if(t>-8&&f<-.26&&profile!=='polar')herb=codes.dwarfBirch;
          else if(g>.04)herb=codes.lichen;
        }else if(b===3){
          if(f<-.16)herb=codes.edelweiss;
          else if(g>.28)herb=codes.juniper;
          else if(f<.03)herb=codes.lichen;
        }else if(b===4){
          if(shore&&f<-.08)herb=codes.euphrates;
          else if(t>17&&f<-.32)herb=r===4?codes.dragonTree:codes.saguaro;
          else if(t>15&&g>.18&&f<.25)herb=codes.agave;
        }else if(b===5||b===7){
          if(t>14&&rain<520&&f<-.21)herb=codes.thorn;
          else if(t>16&&shore&&rain<570&&g<-.18)herb=codes.euphrates;
          else if(t>3&&t<17&&f<-.31)herb=codes.tulip;
          else if(t>3&&t<18&&g>.32&&f<.12)herb=codes.rose;
        }else if(b===6){
          if(t>2&&t<19&&f<-.13&&g<.13)herb=codes.dandelion;
          else if(t>5&&t<18&&f<.04&&g>.22)herb=codes.wildLily;
        }else if(b===8){
          if(!tree&&forest&&rain<670&&f<-.22)tree=codes.dragonTree;
          if(f>.26)herb=codes.agave;
        }else if(b===9){
          if(!tree&&g<-.16)tree=codes.siberianPine;
          if(f>.28)herb=codes.blueberry;
          else if(f<-.18&&g>.16)herb=codes.juniper;
          else if(g<-.15&&f<.03)herb=codes.mushroom;
        }else if(b===12){
          if(f<-.29)herb=codes.agave;
          else if(f>.2)herb=codes.thorn;
        }else if(b===10||b===11||b===13){
          if(!tree){
            if(shore&&g>=-.18)tree=codes.poplar;
            else if(mild&&(east||r===4)&&t>6&&t<22){
              if(f<-.23)tree=codes.plum;
              else if(f>.24)tree=codes.peach;
              else if(g<.06)tree=codes.magnolia;
            }else if(f<-.19)tree=codes.elm;
            else if(f>.32&&t>9)tree=codes.chestnut;
            else if(g>.1)tree=codes.linden;
          }
          if(mild&&t>9&&rain>760&&f<-.3)herb=east?codes.camellia:codes.azalea;
          else if(f>.28&&g<-.13)herb=codes.mushroom;
          else if(t>5&&t<17&&rain>520&&f<-.25)herb=codes.rose;
        }else if(b===14||b===15){
          if(!tree){
            if(f>.32)tree=codes.dipterocarp;
            else if(f<-.32)tree=codes.traveller;
            else if(g<-.07)tree=codes.treeFern;
          }
          if(f<-.25)herb=codes.orchid;
          else if(f>.27&&tree!==codes.bamboo)herb=codes.liana;
        }
      }
      stand[i]=tree;floor[i]=herb;
    }
    Object.assign(eco,{region,stand,floor});
  }
  function materials(world,i){
    const {biome,canopy,style}=world.ecology;
    const b=biome[i],profile=world.c.climate||'global';
    const tree=flora[world.ecology.stand[i]],herb=flora[world.ecology.floor[i]];
    if(!b)return herb?[[],[herb]]:bare;
    if(!allowed[profile].includes(b))return bare;
    if(tree==='mangrove'&&b===16)return [pools[b][0],[tree]];
    const hot=profile==='tropical'||profile==='global'&&world.temperature[i]>=220;
    let pool=pools[b];
    if(b===16){
      if(profile==='polar'||world.temperature[i]<0)pool=polarWetland;
      else if(hot)pool=tropicalWetland;
    }else if(hot&&(b===6||b===5))pool=tropicalMeadow;
    else if(b===9&&world.temperature[i]<32)pool=coldPool;
    // Rotate the order of permitted species by continent. Consumers can use
    // the first choice or sample from the full list at placement time.
    const rank=style[world.regions[i]]-1;
    function order(list){
      if(list.length<2)return list;
      const start=rank%list.length;
      return list.slice(start).concat(list.slice(0,start));
    }
    const plants=canopy[i]||b===7||b===16||b===3?order(pool[1]):[];
    return [order(pool[0]),tree?[tree,...plants]:plants];
  }
  // Multi-source distance on odd-row hexes. A high bluff limits the reach
  // of riparian moisture. No search from each individual land cell.
  function waterDistance(world,radius){
    const {w,h,c,water:{kind,surface},landform:{form}}=world;
    const n=w*h,dist=new Uint8Array(n).fill(radius+1),queue=new Int32Array(n);
    let end=0;
    for(let i=0;i<n;i++)if(kind[i]){dist[i]=0;queue[end++]=i}
    const step=80+400/radius;
    function visit(i,j){
      if(!form[j]||dist[j]<=dist[i]+1||Math.abs(surface[j]-surface[i])>step)return;
      dist[j]=dist[i]+1;
      if(dist[j]<radius)queue[end++]=j;
    }
    for(let k=0;k<end;k++){
      const i=queue[k],x=i%w,y=(i/w)|0;
      const left=x?i-1:c.wrap?i+w-1:-1,right=x<w-1?i+1:c.wrap?i-w+1:-1;
      const l=y&1?i:left,r=y&1?right:i;
      if(left>=0)visit(i,left);
      if(right>=0)visit(i,right);
      if(y){if(l>=0)visit(i,l-w);if(r>=0)visit(i,r-w)}
      if(y<h-1){if(l>=0)visit(i,l+w);if(r>=0)visit(i,r+w)}
    }
    return dist;
  }
  function populate(world,{hash,noise}){
    const {w,h,c,regions,temperature,rainfall,zone,elevation,water,landform,features}=world;
    const n=w*h,profile=c.climate||'global',global=profile==='global';
    const permits=new Uint8Array(names.length);
    for(const id of allowed[profile])permits[id]=1;
    const biome=new Uint8Array(n),cover=new Uint8Array(n),canopy=new Uint8Array(n),snow=new Uint8Array(n);
    const counts=new Uint32Array(names.length),sizes=new Uint32Array(world.bodies+world.seas+1);
    const style=new Uint8Array(sizes.length),large=[];
    for(let i=0;i<n;i++)if(landform.form[i])sizes[regions[i]]++;
    for(let i=1;i<sizes.length;i++)if(sizes[i]){
      style[i]=1+hash(c.seed+'|flora|'+i)%4;
      if(sizes[i]>=n*.012)large.push(i);
    }
    large.sort((a,b)=>sizes[b]-sizes[a]);
    const shift=hash(c.seed+'|flora')%4;
    large.forEach((id,j)=>style[id]=1+(j+shift)%4);
    if(profile==='polar')for(let i=1;i<style.length;i++)if(style[i])style[i]=5+(style[i]%2);
    const radius=Math.max(2,Math.round(w/108)),dist=waterDistance(world,radius);
    const broad=noise(hash(c.seed+'|soil'),24,14,c.wrap);
    const fine=noise(hash(c.seed+'|groves'),88,51,c.wrap);
    const clamp=v=>Math.max(0,Math.min(1,v));
    let total=0;
    for(let i=0;i<n;i++){
      if(!landform.form[i]){counts[0]++;continue}
      const y=(i/w)|0,x=i-y*w,u=(x+.25+.5*(y&1))/w,v=(y+.5)/h;
      const t=temperature[i]/10,rain=rainfall[i],s=style[regions[i]];
      const soil=broad(u,v),grove=fine(u,v);
      const slope=clamp((landform.blend[i]-99)/118);
      const bank=1-dist[i]/(radius+1);
      const frost=features.kind[i]===5?1:clamp((1-t)*.095)*(.32+.68*clamp(rain/680));
      snow[i]=Math.round(100*(t< -10?Math.max(.78,frost):frost));
      // Ground cover responds to local water, canopy to longer term supply.
      // Sparse trees and green grass are independent outcomes.
      const supply=rain*(1+.21*soil+.09*grove)+bank*bank*430;
      const demand=1+Math.max(0,t-14)*.033;
      const moisture=supply/demand;
      const cold=clamp((t+12)/14);
      const green=clamp((moisture-90)/520+.11*soil+.06*grove);
      const canopyBias=s===1?-.22:s===3?.17:s===4?-.1:0;
      const woods=clamp((moisture-490)/950+canopyBias+.24*grove+.11*soil);
      const alpine=elevation[i]>1800&&t<9||profile==='tropical'&&t<16;
      const hot=profile==='tropical'||global&&t>=22;
      const med=profile==='mediterranean'||global&&zone[i]===8;
      let b;
      if(features.kind[i]===5||t< -10||frost>.76)b=1;
      else if(profile==='polar'||t< -2)b=2;
      else if(water.kind[i]===3||water.kind[i]===5)b=16;
      else if(alpine)b=3;
      else if(t>10&&permits[4]&&moisture<158&&bank<.27)b=4;
      else if(hot){
        if(moisture>1390&&woods>.57)b=15;
        else if(moisture>865&&woods>.31)b=14;
        else if(moisture>310&&green>.55&&(s===1||bank>.54)&&woods<.26)b=6;
        else b=moisture<258?5:8;
      }else if(green<.31)b=t<4?2:5;
      else if(med&&t>6)b=woods>.22?12:green>.68&&s!==4?6:7;
      else if(woods<.26||t<1)b=(s===4&&green<.81)||slope>.69?7:6;
      else if(t<7)b=9;
      else if(t<12)b=10;
      else if(t<17)b=11;
      else b=13;
      if(!permits[b]){
        b=profile==='boreal'?9:profile==='temperate'?11:profile==='mediterranean'?12:profile==='subtropical'?13:6;
      }
      let vegetation=(.16+.81*green)*(1-.55*slope)*cold*(1-.79*frost);
      if(b===1)vegetation=0;
      if(b===2)vegetation=Math.min(.52,vegetation*(s===5?.89:s===6?.54:.71));
      if(b===4)vegetation*=.31;
      if(b===16)vegetation=Math.max(.77,vegetation);
      if(features.kind[i]===1||features.kind[i]===2)vegetation*=.48;
      const density=b===8?.045+.16*green:b>=9&&b<=15?
        (.18+.76*woods)*(b===12?.64:1):0;
      biome[i]=b;counts[b]++;
      total+=cover[i]=Math.round(100*vegetation);
      canopy[i]=Math.min(cover[i],Math.round(100*density*vegetation));
    }
    const land=n-counts[0]||1;
    world.ecology={biome,cover,canopy,snow,style,counts,meanCover:total/land,meanCanopy:0};
    populateFlora(world,large,dist,hash,noise);
    world.ecology.meanCanopy=canopy.reduce((sum,n)=>sum+n,0)/land;
    return world;
  }
  return {flora,labels,realms,populate,materials,climateZone,names,styles,allowed};
}
if(typeof module!=='undefined')module.exports=atlasEcology;
