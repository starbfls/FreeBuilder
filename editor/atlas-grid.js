// Pointy hexes in atlas coordinates. Odd rows shift half a cell right.
// Project onto the nearest hex centre, including the two triangular caps.
function atlasCell(x,y){
  const r=Math.floor(y);
  let best=Infinity,point;
  for(let j=r-1;j<=r+1;j++){
    const u=Math.floor(x-.5*(j&1))+.5+.5*(j&1),v=j+.5;
    const d=(x-u)**2+.75*(y-v)**2;
    if(d<best){best=d;point=[u,v]}
  }
  return point;
}
// Axial footprints from the legacy packs, keyed by their original icon IDs.
// The atlas stores the centre of a model, not the old anchor cell.
const atlasFootprints=new Map();
for(const [cells,icons] of [
  [[[0,0],[1,0]],'lodge bigBen fogArcade jiangnanStation suTheatre suInn school warehouse toyLodge christmasStation pfInn egGate egSphinx egManor'],
  [[[-1,0],[0,0],[1,0]],'hall towerBridge northStation moonBridge winterStation carillon pfManor'],
  [[[0,0],[1,0],[0,1],[1,1]],'abbey'],
  [[[0,0],[1,0],[0,1]],'stoneCircle'],
  [[[-1,0],[0,0],[1,0],[-1,1],[0,1]],'lostChapel'],
  [[[0,0],[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]],'egPyramid'],
  [[[0,0],[-1,0],[1,0]],'veStation']
])for(const icon of icons.split(' '))atlasFootprints.set(icon,cells);


const atlasProps=new Set(('bench lamp suLantern suGo suParasol pfCart pfSign siTorii siLantern smShrine veGelato phone gaslight apiary post camp barrels chest flag winterLamp snowman festiveLamp').split(' '));
function atlasLayout(info,turn){
  if(info.group==='vessels'||atlasProps.has(info.icon))return null;
  const cells=(atlasFootprints.get(info.icon)||[[0,0]]).map(([q,r])=>{
    for(let i=0;i<turn;i++)[q,r]=[-r,q+r];
    return [q+r*.5,r];
  });
  const x=cells.reduce((sum,c)=>sum+c[0],0)/cells.length;
  const y=cells.reduce((sum,c)=>sum+c[1],0)/cells.length;
  return {x,y,cells:cells.map(([u,v])=>[u-x,v-y])};
}
if(typeof module!=='undefined')module.exports={atlasCell,atlasLayout};
