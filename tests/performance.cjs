// Run from the repository with node tests/performance.cjs [path-to-chrome].
// Only the isolated file page and browser profile in .local are used.
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const chrome=process.argv[2]||process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const local=path.join(root,'.local');
fs.mkdirSync(local,{recursive:true});
const page=path.join(local,'performance.html');
const html=fs.readFileSync(path.join(root,'editor.html'),'utf8')
  .replace('<meta charset','<base href="../"><meta charset')
  .replace('</html>','<script src="tests/performance.js"></script></html>');
fs.writeFileSync(page,html);
const result=spawnSync(chrome,[
  '--headless=new','--no-first-run','--disable-extensions','--disable-background-networking',
  '--disable-crash-reporter','--enable-unsafe-swiftshader','--use-angle=swiftshader',
  '--user-data-dir='+path.join(local,'perf-profile'),'--disk-cache-dir='+path.join(local,'perf-cache'),
  '--window-size=950,670','--dump-dom',pathToFileURL(page).href
],{env:{...process.env,TMP:local,TEMP:local,TMPDIR:local},timeout:240000,maxBuffer:16000000,
   encoding:'utf8',windowsHide:true});
const status=result.stdout?.match(/<body[^>]*>/)?.[0];
console.log(status||'No performance report');
if(result.status!==0||!status?.includes('data-result="passed"')){
  console.error(result.error||result.stderr?.slice(-1000));
  process.exitCode=1;
}
