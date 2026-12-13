// The anchor is the west platform. Each half carries its own through track.
function jiangnanStation(p){
  const brick=0xa35642,cream=0xefdabb,stonework=0xb6a38c,teal=0x204640,
    iron=0x303f40,glass=0x375058,brass=0xc79853;
  const {rod,roof}=suCraft;
  function bay(g,x,door){
    const y=door?.42:.93,h=door?1.87:1.28;
    const frame=group(g,x,y,.01);
    briarStone.arch(frame,0,0,0,.98,h,cream,.105);
    briarStone.arch(frame,0,.035,.11,.76,h-.16,glass,.055);
    box(frame,teal,0,h*.44,.18,.052,h*.84,.046);
    for(const t of [.38,.66])box(frame,cream,0,h*t,.18,.75,.041,.045);
    box(frame,stonework,0,0,.09,1.08,.099,.23);
    if(door)for(const s of [-1,1])box(frame,teal,s*.19,.28,.18,.34,.49,.055);
  }
  for(const x of [0,width]){
    londonTransport.route(group(p,x,0,0),true);
    const g=group(p,x,0,-1.47);
    box(g,stonework,0,.19,-.08,width,.38,.77);
    for(let i=0;i<16;i++)box(g,cream,((i+.5)/16-.5)*width,.395,.22,width/16-.012,.067,.2);
    box(g,brick,0,1.34,-.99,4.27,2.38,1.58);
    box(g,stonework,0,.31,-.99,4.35,.49,1.62);
    box(g,cream,0,2.35,-.99,4.41,.15,1.7);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)box(g,cream,s*2.038,.62+i*.202,-.19,i%2?.28:.19,.186,.098);
      for(let j=0;j<3;j++)box(g,cream,s*2.15,1.31,-.98+j*.28,.062,1.16,.172);
    }
    const front=group(g,0,0,-.2);
    for(const n of [-1,0,1])bay(front,n*1.28,n===0);
    roof(group(g,0,0,-.99),4.71,2.03,2.51);
    if(x===0){
      box(g,brick,0,2.96,-.66,1.92,1.78,1.16);
      for(const s of [-1,1]){
        box(g,cream,s*.87,3.04,-.055,.15,1.61,.17);
        box(g,cream,s*.61,3.66,-.055,.13,.66,.17);
      }
      for(let i=0;i<3;i++)box(g,cream,0,3.85+i*.16,-.66,2.18-i*.56,.17,1.32);
      londonArchitecture.clockFace(g,3.29,-.024,.46);
    }else{
      box(g,brick,1.38,3.05,-1.19,.47,1.26,.45);
      box(g,cream,1.38,3.67,-1.19,.59,.14,.56);
      for(let j=0;j<3;j++){
        const crate=group(g,2.49,.42+j*.34,-.15);
        box(crate,0x9b6946,0,0,0,.66,.32,.49);
        for(const s of [-1,1])box(crate,iron,s*.2,0,0,.049,.34,.51);
      }
    }
  }
  const canopy=group(p,width/2,0,-1.51);
  box(canopy,teal,0,2.35,.14,12.76,.116,.98).rotation.x=.12;
  box(canopy,brass,0,2.29,.62,12.77,.066,.074);
  for(let n=-3;n<=3;n++){
    const g=group(canopy,n*1.91,0,.13);
    round(g,iron,0,1.36,0,.065,1.94);
    round(g,cream,0,.59,0,.112,.36);
    for(const s of [-1,1])rod(g,teal,[0,1.83,0],[s*.54,2.32,0],.04);
  }
  for(let i=0;i<39;i++)box(canopy,iron,(i-19)*.327,2.418,.14,.033,.047,.98).rotation.x=.12;
  box(canopy,0x724837,0,.68,-.08,1.72,.1,.38);
  for(const s of [-1,1])box(canopy,iron,s*.64,.54,-.08,.074,.33,.32);
}
