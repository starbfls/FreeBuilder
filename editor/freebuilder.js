// Original two-tone SVGs. No dependency on platform symbol fonts.
function freeBuilderIcons(){
  const shapes={
    leave:'<path fill="#188ddf" d="M1 7 31 1 21 30 14 18 7 24 8 14Z"/><path fill="#82e6f4" d="m8 14 20-11-14 15-7 6Z"/><path fill="#ffb632" d="m2 22 3 2-4 6Z"/>',
    undoBuild:'<path fill="#239cd7" d="M2 13 14 3v6C28 8 31 17 28 28c-4-10-8-12-14-11v6Z"/>',
    open:'<path fill="#248fd2" d="M2 5h11l4 4h13v17H2Z"/><path fill="#ffbd43" d="M1 13h30l-3 14H4Z"/>',
    exportWorld:'<path fill="#219fa1" d="M3 19h5v6h16v-6h5v10H3Z"/><path fill="#22aeda" d="M13 2h6v11h7L16 23 6 13h7Z"/>',
    png:'<path fill="#4565a9" d="M2 8h7l3-4h8l3 4h7v19H2Z"/><circle fill="#98edff" cx="16" cy="17" r="7"/><circle fill="#1381be" cx="16" cy="17" r="4"/><circle fill="#ffc94c" cx="26" cy="12" r="2"/>',
    save:'<path fill="#275283" d="M3 3h20l6 6v20H3Z"/><path fill="#fff" d="M9 3h12v9H9Zm-1 14h16v12H8Z"/><path fill="#4ab7df" d="M15 5h4v5h-4Zm-4 15h10v2H11Z"/>',
    choose:'<path fill="#1466aa" d="M4 1 29 17l-12 2-6 11Z"/><path fill="#2eceef" d="m4 1 13 18-6 11Z"/>',
    inspect:'<path fill="#597496" d="M3 30 11 2h10l8 28Z"/><path fill="#ffd863" d="M15 5h2v5h-2Zm0 9h2v5h-2Zm-1 9h4v6h-4Z"/>',
    multi:'<rect x="3" y="3" width="23" height="23" rx="3" stroke="#286bbe" stroke-width="3" stroke-dasharray="5 3" fill="none"/><path fill="#10bca7" d="M19 11h5v8h7v5h-7v7h-5v-7h-7v-5h7Z"/>',
    turn:'<path d="M5 18A11 11 0 1 1 14 27" fill="none" stroke="#16abd4" stroke-width="5"/><path fill="#ff973e" d="M0 10 5 24 15 13Z"/>',
    erase:'<path fill="#ec5b54" d="M5 10h22l-2 20H7Z"/><path fill="#ff9271" d="M3 5h9V2h8v3h9v4H3Z"/><path fill="white" d="M11 14h3v12h-3Zm7 0h3v12h-3Z"/>',
    cancelBuild:'<path stroke="#68859d" stroke-width="5" stroke-linecap="round" d="m7 7 18 18M25 7 7 25"/>',
    shelf:'<path fill="#ffba58" d="M5 13h22v16H5Z"/><path fill="#f06448" d="M0 15 16 1l16 14-4 3L16 8 4 18Z"/><path fill="#147aa9" d="M13 19h7v10h-7Z"/>',
    needle:'<path fill="#f15e43" d="M16 0 24 16H8Z"/><path fill="#28a3d8" d="M16 32 8 16h16Z"/><circle fill="white" cx="16" cy="16" r="3"/>'
  };
  shapes.logo=shapes.leave;
  shapes.redoBuild='<g transform="translate(32 0) scale(-1 1)">'+shapes.undoBuild+'</g>';
  for(const [key,shape] of Object.entries(shapes)){
    const el=document.getElementById(key);
    if(!el)continue;
    if(el.tagName==='BUTTON'){
      const label=el.textContent;
      el.setAttribute('aria-label',label);
      el.title=label+(el.title?' · '+el.title:'');
    }
    el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 32 32">'+shape+'</svg>');
  }
}
freeBuilderIcons();
