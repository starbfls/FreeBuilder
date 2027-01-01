// Cultural presets only reference existing assets. No terrain or water edits.
const atlasGroups=new Map([
  ['松林邮驿','office','redbarn','lodge'],
  ['雾都商业街','bakery','pub','bookshop'],
  ['岛上营地','hut','lookout','hut'],
  ['高地村落','crofter','smithy','windmill'],
  ['姑苏书巷','suhouse','subookhall','sutea'],
  ['雪原旧街','loghome','kiosk','school'],
  ['圣诞市集','adventstall','loghome','toylodge'],
  ['林间牧场','pffarm','pfbarn','pfdairy'],
  ['潮隐町屋','sishop','siinn','sisake'],
  ['尼罗市集','eghome','egmarket','egpotter'],
  ['潟湖商街','vecasa','veshop','vecafe'],
  ['暹罗村舍','smteak','smhut','smshop']
].map(([name,...kinds])=>['cluster-'+kinds[0],{name,kinds,icon:atlasCatalogue.get(kinds[0]).icon,group:'groups'}]));

function atlasGroupPreview(lots,item){
  const [x,y]=atlasCell(item.x,item.y);
  const preset=atlasGroups.get(item.kind);
  const members=[],cells=[];
  let error='';
  for(const [i,kind] of preset.kinds.entries()){
    let q=[-1,0,1][i],r=i===2?-1:0;
    for(let n=0;n<item.turn;n++)[q,r]=[-r,q+r];
    const p=lots.propose({kind,turn:item.turn,x:x+q+r*.5,y:y+r});
    error||=lots.check(p);
    if(members.some(m=>lots.overlap(p,m)))error='组合内占地重叠';
    members.push(p);
    for(const [u,v] of p.cells)cells.push([lots.delta(p.x-x)+u,p.y-y+v]);
  }
  return {...item,x,y,z:members[1].z,error,members,cells};
}
