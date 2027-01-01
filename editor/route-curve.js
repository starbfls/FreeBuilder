// Same endpoint tangents in the Three.js editor and the atlas renderer.
function routeControl(a,b,channel=false){
  if(channel)return .82;
  return b!=null&&[1,5].includes((b-a+6)%6)?.57:.34;
}
routeControl.forms={auto:null,straight:[0,3],bend:[0,2],tight:[0,1],fork:[0,2,4],tee:[0,2,3],cross:[0,1,3,4],circle:[0,1,2,3,4,5],end:[0]};
routeControl.rails=surface=>surface==='rail'||surface==='tram';
// Miniature and instanced renderers share the original model dimensions.
routeControl.tones={siStone:0x877e71,siInari:0x726556,siSteps:0x777569,suPath:0x697843,stone:0xab987c,dirt:0xb78a58,cobble:0x857a70,asphalt:0x505054,ledge:0x6a4832,board:0x775039,snow:0xd9e1df,rail:0x746e64,tram:0x56595a};
routeControl.track={
  sleeper:[0x563d2a,.03,.158,.074,1.54],spacing:.4,
  ribbons:[[0x282e2d,.063,.077],[0xb7b7ab,.036,.092]]
};
routeControl.pavers={
  stone:[0xdbc69e,0xcab896,0xe3caa5],cobble:[0xad9e8c,0xafa99d,0x998e81],
  board:[0xaf7a4d],siStone:[0xb0a594,0x9f978b,0xaba496,0xbfb5a7],suPath:[0xa7a894,0xc0bca8,0x93968a]
};
routeControl.crossbuck=function({post,board,light}){
  for(let n=0;n<6;n++)post(n%2?0xf8e8ce:0xa8392b,.127+n*.25,.073,.255);
  for(const s of [-1,1]){
    board(s*.77,0xf6edd0,0,1.56,0,.085,.12,1.01);
    for(const end of [-1,1])board(s*.77,0xb63125,.005,1.56,end*.417,.096,.126,.133);
    light(1.06,s*.143,.15,.13,.082);
  }
};
routeControl.gauge=.58; // half gauge in legacy model units
routeControl.turnWidth=.49;
if(typeof module!=='undefined')module.exports=routeControl;
