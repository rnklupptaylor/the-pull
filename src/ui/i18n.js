/* Language, as in the earlier apps: the address decides. #DE or a DE token next to the page (#charges&DE) gives German,
 * otherwise English. The EN/DE switch rewrites the address and reloads. In German, every text the app writes into the
 * page or onto a canvas goes through T() (dictionary in src/content/de.js), and decimal points become commas. */
(function(root){
'use strict';
const TOKENS=location.hash.slice(1).split(/[&\/,;+]/).filter(Boolean);
const LANG=TOKENS.some(x=>x.toUpperCase()==='DE')?'de':'en',de=LANG==='de';
document.documentElement.lang=LANG;
const {DE,DE_RE}=root.TpDE||{DE:{},DE_RE:[]};
const VALUES=new Set(Object.values(DE)),misses=new Set();
(function add(o){for(const v of Object.values(o||{}))if(typeof v==='string')VALUES.add(v);else if(v&&typeof v==='object')add(v);})(root.TpDE?.DE_LESSONS);
const num=s=>de&&typeof s==='string'?s.replace(/(\d)\.(\d)/g,'$1,$2'):s;
function T(s){
  if(!de||typeof s!=='string')return s;
  const k=s.trim();if(!k)return s;
  let r=DE[k];
  if(r===undefined)for(const [re,f] of DE_RE)if(re.test(k)){r=k.replace(re,f);break;}
  if(r===undefined){if(/[a-z]{3}/i.test(k)&&!VALUES.has(k))misses.add(k);return num(s);}
  return num(s.replace(k,()=>r));
}
/* the page token (lesson id) without the language token */
const page=()=>location.hash.slice(1).split(/[&\/,;+]/).filter(x=>x&&!/^(de|en)$/i.test(x))[0]||'';
const href=id=>'#'+(id||'')+(de?(id?'&DE':'DE'):'');
const skip=n=>n.closest?.('[data-no-t],script,style,input,textarea,.start-version');
function translateNode(n){
  if(!de||!n)return;
  if(n.nodeType===3){if(n.parentElement&&skip(n.parentElement))return;const v=T(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return;}
  if(n.nodeType!==1||skip(n))return;
  const one=e=>{for(const at of ['title','aria-label'])if(e.hasAttribute(at)){const v=T(e.getAttribute(at));if(v!==e.getAttribute(at))e.setAttribute(at,v);}};
  one(n);const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:x=>x.nodeType===1&&skip(x)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let x;while((x=w.nextNode())){if(x.nodeType===3){const v=T(x.nodeValue);if(v!==x.nodeValue)x.nodeValue=v;}else one(x);}
}
/* replace string values of content objects in place (lesson catalogue, row names …) */
const KEEP=new Set(['id','k','unit','accent','tag1','tag2','acc','don','anchor','mover','rot','atom','pair']);
function deep(o,seen=new Set()){
  if(!de||!o||typeof o!=='object'||seen.has(o))return o;seen.add(o);
  for(const key of Object.keys(o)){if(KEEP.has(key))continue;const v=o[key];
    if(typeof v==='string'){const t=T(v);if(t!==v)o[key]=t;}else if(v&&typeof v==='object')deep(v,seen);}
  return o;
}
if(de&&root.CanvasRenderingContext2D){const C=root.CanvasRenderingContext2D.prototype,fill=C.fillText,meas=C.measureText;
  C.fillText=function(t,...a){return fill.call(this,T(String(t)),...a);};C.measureText=function(t){return meas.call(this,T(String(t)));};}
function switchTo(l){if(l===LANG)return;
  const target=l==='de'?('#'+(page()?page()+'&DE':'DE')):('#'+page());
  try{history.replaceState(null,'',target||'#');}catch(e){location.hash=target;}location.reload();}
function langSeg(){const s=document.createElement('div');s.className='seg lang-seg';s.dataset.noT='';s.title='English / Deutsch';
  for(const [l,t] of [['en','EN'],['de','DE']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.lang=l;b.setAttribute('aria-pressed',String(l===LANG));
    b.title=l==='en'?'English':'Deutsch';b.onclick=()=>switchTo(l);s.append(b);}return s;}
root.TpI18n={LANG,de,T,num,href,page,deep,translateNode,langSeg,misses};
})(typeof globalThis!=='undefined'?globalThis:this);
