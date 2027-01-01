// Source IDs stay identical across the legacy editor, offline baker and atlas.
const railVehicles=new Set(['cityTram','engine','passengerCoach','snowDiesel','blueCoach','freightVan']);
const roadVehicles=new Set(['smTuk','blackCab','reindeerSleigh','frostCar','frostBus','carriage','coveredWagon','cultureBus','rickshaw']);
const railStations=new Set(['summitTerminus','christmasStation','winterStation','northStation','highlandStation','jiangnanStation','veStation']);
const vesselIds='steamer pineCanoe barge tug wupeng rowboat dinghy schooner smBarge smFruit smFerry smCanoe veGondola veRoyal veVaporetto veFruit veFisher veSail egBarge egReedBoat siSail siSkiff siFerry'.split(' ');
function transportError(type,route,{snow=false,square=false,paving=false,open=false}={}){
  const train=railVehicles.has(type);
  if(route){
    const {surface,shape}=route.i;
    if(train&&(route.bridge||route.ports.length!==2||!['rail','tram'].includes(surface)))
      return '车头和车厢需要陆地直轨或弯轨';
    if(!train&&(surface==='rail'||shape==='circle'))return '车辆不能放在专用铁路或环岛中心';
  }else if(type==='reindeerSleigh')return snow?'':'雪橇需要雪地或道路';
  else if(type==='rickshaw')return paving?'':'黄包车需要道路、石铺广场或青砖院';
  else if(type==='coveredWagon')return open?'':'中世纪马车需要道路或开阔陆地';
  else if(train||!square)return train?'请先铺设铁轨':'请先铺设道路或石铺广场';
  return '';
}
function vehicleDirection(turn,d){return (d+((turn-d+7)%6>=3?3:0))%6}
function vehicleLength(turn,train){return turn===1?.79:turn===2?(train?.4:.41):1}
if(typeof module!=='undefined')module.exports={railVehicles,roadVehicles,railStations,vesselIds,transportError,vehicleDirection,vehicleLength};
