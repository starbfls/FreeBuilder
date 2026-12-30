(async()=>{
  for(const [key,value] of Object.entries({size:'6',seed:'486173',climate:'global',rain:'wet',terrain:'mountains',ratio:'60'}))$(key).value=value;
  const cfg=config(),original=atlasLifePatch,raster=rasterize,WorkerClass=Worker,report=[];
  let row,enabled;
  atlasLifePatch=(...args)=>{row.calls++;return enabled?original(...args):args[5]};
  rasterize=()=>{const t=performance.now();raster();row.raster=Math.round(performance.now()-t)};
  window.Worker=class extends WorkerClass{
    postMessage(...args){this.start=performance.now();super.postMessage(...args)}
    constructor(...args){
      super(...args);

      this.addEventListener('message',e=>{if(e.data.world)row.worker=Math.round(performance.now()-this.start)});
    }
  };
  const wait=()=>new Promise(r=>requestAnimationFrame(r));
  try{
    let file;
    for(const on of [true,false,false,true]){
      enabled=on;
      for(const saved of [false,true]){
        row={on,saved,calls:0};report.push(row);
        await request(saved?file:cfg);
        while(job)await wait();
        if(!world||world.w!==1024)throw Error($('status').textContent);
        row.ms=parseInt($('timing').textContent.match(/\d+/)[0]);
        if(!file)file=new File([store.pack(world)],'world.atlas');
        const t=performance.now();
        $('relief').click();await wait();await wait();
        row.overviewCalls=row.calls;row.toggle=Math.round(performance.now()-t);
        if(!inRelief||row.calls)throw Error('unexpected overview patches');
        const near=performance.now();
        zoom=42/frame.sx;panX=(512-672)*42;panY=(320-104)*42*.635;draw();
        row.near=Math.round(performance.now()-near);
        row.animals=reliefStats.animals;
        if(!row.calls||!inRelief)throw Error('missing closeup');
        fit();$('relief').click();
      }
    }
    return report;
  }finally{window.Worker=WorkerClass;atlasLifePatch=original;rasterize=raster}
})()
