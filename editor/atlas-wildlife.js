// Species selection stays local to the visible patch. The four flora provinces
// also determine the temperate and tropical animal pools of each continent.
const atlasWildlife=(()=>{
  const names={
    polarBear:'北极熊',reindeer:'野生驯鹿',muskOx:'麝牛',owl:'雪鸮',snowLeopard:'雪豹',marmot:'旱獭',penguin:'企鹅',
    bear:'棕熊',wolf:'灰狼',boar:'野猪',squirrel:'赤松鼠',redDeer:'赤鹿',bison:'美洲野牛',tanuki:'貉',
    panda:'大熊猫',crane:'丹顶鹤',lion:'狮子',giraffe:'长颈鹿',zebra:'斑马',rhino:'犀牛',cheetah:'猎豹',
    tiger:'虎',gibbon:'长臂猿',toucan:'巨嘴鸟',macaw:'金刚鹦鹉',fennec:'耳廓狐',camel:'野骆驼',monitor:'沙漠巨蜥',
    croc:'鳄鱼',hippo:'河马',flamingo:'火烈鸟',egret:'白鹭',otter:'水獭',duck:'野鸭',
    whale:'鲸',dolphin:'海豚',turtle:'海龟',seal:'海豹',gull:'海鸥',fish:'热带鱼'
  };
  const sites=new Set(['iceGate','quartz','windPine','basalt','hoodoo','nurseLog','seaStacks','strangler']);
  const seabed=new Set(['kelp','seaGrass','fanCoral','anemone']);
  const swimming=new Set(['swan','duck','whale','dolphin','turtle','seal','fish','otter','croc','hippo']);
  const flying=new Set(['gull','macaw']);
  const social=new Set(['penguin','duck','flamingo','egret','gull','gazelle','zebra','reindeer','fish','crane','bison']);
  const pairs=new Set(['swan','hare','ibex','stag','redDeer','dolphin','turtle','giraffe','wolf','elephant','muskOx','seal','otter','camel','boar']);
  const small=new Set(['fish','duck','penguin','gull','macaw','owl','squirrel','fennec','marmot','toucan','tanuki','monitor','hare']);
  const bamboo=(typeof atlasEcology==='function'?atlasEcology():require('./atlas-ecology.js')()).flora.indexOf('bamboo');
  const species=(list,r)=>list[Math.floor(r*list.length)];
  // A province has a different lowland fauna depending on latitude.
  const savanna=['zebra','zebra','gazelle','giraffe','elephant','rhino','lion','cheetah','gazelle'];
  const woodland=['stag','boar','squirrel','hare','fox','bear','wolf'];
  const jungle=['gibbon','elephant','tiger','gibbon','boar','elephant'];
  function choose(world,i,x,y,chance,roll){
    const {w,h,c,ecology:eco,water,regions,features,temperature,elevation}=world;
    const b=eco.biome[i],wet=water.kind[i],sea=elevation[i]<=0&&wet!==2;
    const province=eco.region[regions[i]]||1;
    const cold=c.climate==='polar'||temperature[i]<0;
    const hot=c.climate==='tropical'||(c.climate==='global'||c.climate==='subtropical')&&temperature[i]>=190;
    const pick=list=>species(list,roll());
    const left=x?i-1:c.wrap?i+w-1:i,right=x<w-1?i+1:c.wrap?i-w+1:i;
    const side=y&1?right:left;
    function near(test){
      return test(left)||test(right)||y>0&&(test(i-w)||test(side-w))||y<h-1&&(test(i+w)||test(side+w));
    }
    const reef=k=>features.kind[k]===7||features.kind[k]===8;
    if(sea){
      const coast=near(k=>elevation[k]>0),shelf=elevation[i]>-380;
      if(reef(i)||near(reef)){
        if(chance>.144)return;
        return pick(['fish','fish','turtle','fanCoral','anemone','seaGrass']);
      }
      if(features.kind[i])return;
      if(coast&&!cold&&chance>.092&&chance<.101)return 'seaStacks';
      if(coast||shelf){
        if(chance>(coast? .092:.046))return;
        if(cold)return pick(['seal','seal','gull','kelp']);
        if(hot)return pick(['turtle','fish','seaGrass','gull','dolphin','seaGrass']);
        return pick(['gull','dolphin','kelp','seaGrass']);
      }
      if(chance<.0019&&elevation[i]<-900)return 'whale';
      if(chance<.0034&&!cold)return 'dolphin';
      return;
    }
    if(features.kind[i])return;
    if(wet===2){
      if(cold||chance>.086||near(k=>water.kind[k]!==2))return;
      if(hot)return pick(province===3?['hippo','croc','duck']:['croc','duck','otter']);
      return pick(['swan','duck','swan','otter']);
    }
    if(!b||world.landform.form[i]===3||wet&&wet!==3)return;
    if(chance<.006){
      return b===1?'iceFangs':b===4?'windArch':b===2||b===3||b===5||b===7||b===8?'graniteTor':
        b>=9&&b<=15?(b>=14?'giantFig':'elderTree'):b===6?'elderTree':null;
    }
    // Prefer exposed high ground, dry basins and old woods. Reserve the
    // same empty interval of the probability field across neighbouring cells.
    if(!wet&&chance>=.006&&chance<.0105){
      if(b===1)return 'iceGate';
      if(b===3)return 'quartz';
      if(b===4)return 'hoodoo';
      if(b>=9&&b<=11&&eco.canopy[i]<54)return world.landform.form[i]===2?'windPine':'nurseLog';
      if(b>=14&&b<=15)return 'strangler';
      if(b===2||b===5||b===7)return 'basalt';
    }
    // Preserve open patches in the woods. A continuous density field
    // creates rich feeding grounds separated by quieter stretches.
    const abundance=.78+.22*Math.sin(x*.37+regions[i])+ .18*Math.cos(y*.51);
    if(chance>.006+.119*abundance*(1-eco.canopy[i]*.006))return;
    if(b<=2){
      if(near(k=>elevation[k]<=0))return y<h/2?pick(['polarBear','snowFox','owl']):'penguin';
      return pick(['snowFox','hare','muskOx','reindeer','owl','reindeer']);
    }
    if(b===3)return pick(['ibex','ibex','marmot','marmot','snowLeopard']);
    if(b===4)return !hot||province===1?pick(['camel','monitor']):pick(['fennec','oryx','monitor','oryx']);
    if(b===16){
      if(cold)return 'owl';
      if(hot)return pick(['flamingo','egret','heron','egret']);
      return pick(province===1?['crane','heron','egret']:['heron','egret']);
    }
    if(hot&&b>=14)return province===2?pick(['macaw','toucan','toucan']):pick(jungle);
    if(b===8||hot&&(b===5||b===6))return province===1?pick(['elephant','gazelle','rhino']):pick(savanna);
    if(!cold&&b>=5&&near(k=>water.kind[k]===1)&&roll()<.52)return hot?'egret':'heron';
    if(b===5||b===6)return province===3?pick(['bison','bison','hare','wolf']):pick(['hare','stag','redDeer','fox']);
    if((province===1||province===4)&&eco.stand[i]===bamboo&&roll()<.48)return 'panda';
    if(province===1&&roll()<.45)return pick(['tanuki','stag','tanuki']);
    if(province===2&&roll()<.44)return 'redDeer';
    return pick(woodland);
  }
  function count(id,roll){
    if(id==='fish')return 3+Math.floor(roll()*3);
    if(social.has(id))return 1+Math.floor(roll()*3.4);
    return pairs.has(id)&&roll()<.48?2:1;
  }
  function motion(id){
    if(swimming.has(id))return 3;
    if(flying.has(id))return 6;
    if(['heron','flamingo','egret','crane'].includes(id))return 8;
    if(seabed.has(id))return 7;
    if(['fox','snowFox','hare','fennec','monitor','marmot','squirrel','tanuki'].includes(id))return 4;
    if(['stag','ibex','oryx','gazelle','reindeer','redDeer','zebra','bison','muskOx'].includes(id))return 2;
    return 5;
  }
  return {names,sites,seabed,swimming,flying,small,choose,count,motion};
})();
if(typeof module!=='undefined')module.exports=atlasWildlife;

