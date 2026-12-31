const defaults={terrain:'normal',rain:'normal',climate:'global'};
const settings=Object.keys(defaults);
const label=['微型','小型','标准','大型','巨型','超大型','史诗'];
core.sizes.forEach(([w,h],i)=>$('size').add(new Option(label[i]+'　'+w+' × '+h,i)));
$('size').value='4';
function newSeed(){
  $('seed').value=String(crypto.getRandomValues(new Uint32Array(1))[0]);
}
function config(){
  const c={name:$('name').value.trim(),seed:$('seed').value.trim(),wrap:$('wrap').checked,
    size:+$('size').value,type:$('type').value,ratio:$('ratio').value};
  for(const key of settings)c[key]=$(key).value;
  if(c.ratio==='legacy')for(const key of ['water','cores','islands','rough'])c[key]=world.c[key];
  return core.resolve(c);
}
$('settings').oninput=e=>{
  if(e.target.id==='name'){
    if(world){
      world.c.name=$('name').value.trim();
      if($('title'))$('title').textContent=world.c.name||'未命名地图';
    }
    return;
  }
  if(e.target.id==='type'&&$('ratio').value==='legacy'){
    $('ratio').value='60';$('ratio').lastElementChild.hidden=true;
  }
  if(world)$('status').textContent='参数已更改，重新生成后生效';
};
$('settings').onsubmit=e=>{
  e.preventDefault();
  try{request(config())}catch(error){failure(error.message)}
};
$('roll').onclick=()=>{
  newSeed();$('seed').dispatchEvent(new Event('input',{bubbles:true}));
};
newSeed();
