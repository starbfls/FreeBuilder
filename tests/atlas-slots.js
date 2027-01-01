(async()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function until(fn){
    for(let i=0;i<400;i++){if(fn())return;await wait(50)}
    throw Error($('status').textContent+' '+$('saveState').textContent+' '+String(fn));
  }
  $('size').value='6';$('seed').value='486173';$('generate').click();
  await until(()=>world&&!job);
  const old=world;window.prompt=()=>"晴空镇";$('title').click();
  construction.add('bench',20.5,23.5,2);
  await until(()=>$('saveState').textContent.startsWith('已保存'));
  const original=saves.slot;
  const rows=()=>document.querySelectorAll('dialog[open] .slots section');
  $('open').click();await until(()=>rows().length===1);
  document.querySelector('footer button:last-child').click();
  await until(()=>rows().length===2);
  if(original===saves.slot)throw Error('same key');
  document.querySelector('dialog').close();
  construction.move(1,21.5,24.5,4);
  await saves.flush();
  $('open').click();await until(()=>rows().length===2);
  rows()[1].querySelector('button').click();
  await until(()=>world!==old&&!job);
  if(world.c.name!=="晴空镇"||construction.get(1).turn!==2||construction.get(1).x!==20.5||original!==saves.slot)throw Error('lost original');
  $('open').click();await until(()=>rows().length===2);
  rows()[0].lastChild.click();await until(()=>rows().length===1);
  return {saved:world.w,slot:saves.slot===original,remaining:rows().length};
})()
