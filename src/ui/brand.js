/* Name, wordmark and icon. The icon: two partners resting in the well of their φ(r) curve. */
(function(root){
'use strict';
const NAME='The Pull',TAGLINE='How molecules attract';
function iconSVG(size){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size||64}" height="${size||64}" aria-hidden="true">`+
  `<rect x="2" y="2" width="60" height="60" rx="14" fill="#fcfcfb" stroke="#485f88" stroke-width="4"/>`+
  `<path d="M9 8 C13 46 15 56 27 56 C39 56 45 38 57 36" fill="none" stroke="#141414" stroke-width="4" stroke-linecap="round"/>`+
  `<circle cx="20" cy="43" r="9" fill="#2a78d6"/><circle cx="36" cy="43" r="9" fill="#d8382c"/>`+
  `<path d="M16 43h8M32 43h8M36 39v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
}
const favicon=()=>'data:image/svg+xml,'+encodeURIComponent(iconSVG());
function wordmark({href,title}={}){
  const a=document.createElement(href!=null?'a':'span');a.className='tp-brand';if(href!=null)a.href=href;if(title)a.title=title;
  a.innerHTML=iconSVG()+`<span class="tp-word">${NAME}</span>`;return a;
}
root.TpBrand={NAME,TAGLINE,iconSVG,favicon,wordmark};
})(typeof globalThis!=='undefined'?globalThis:this);
