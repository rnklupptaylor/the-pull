/* Start menu, routing (#charges, #lab, #theory …), appearance. Nothing about the learner's position is remembered:
 * a fresh visit starts at the start menu; only the appearance choice is stored. */
(function(){
'use strict';
const {LESSONS,DESTINATIONS,byId}=window.TpLessons,BR=window.TpBrand,I=window.TpI18n,T=I.T;
/* German: lesson texts from src/content/de.js, everything else through the dictionary */
if(I.de){const {DE_LESSONS}=window.TpDE;
  for(const L of LESSONS){const d=DE_LESSONS[L.id];if(!d)continue;Object.assign(L,{question:d.question,slogan:d.slogan,see:d.see,tasks:d.tasks});
    if(L.predict&&d.predict)Object.assign(L.predict,d.predict);}
  I.deep(window.TpLessons);I.deep(window.TpPhysics.ROWS);I.deep(window.TpPhysics.HB_PAIRS);I.deep(window.TpLesson.THERMAL);BR.TAGLINE=T(BR.TAGLINE);}
const $=id=>document.getElementById(id);
const store={get(k,d){try{return localStorage.getItem('the-pull.'+k)??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem('the-pull.'+k,v);}catch(e){}}};
const state={theme:store.get('theme','auto'),lesson:null,view:null};
function setTheme(t){state.theme=['light','dark'].includes(t)?t:'auto';store.set('theme',state.theme);
  if(state.theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=state.theme;
  document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===state.theme)));}
function themeSeg(){const s=document.createElement('div');s.className='seg';for(const [v,t] of [['auto','Auto'],['light','Light'],['dark','Dark']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.themeChoice=v;b.onclick=()=>setTheme(v);s.append(b);}return s;}
function card(item,isLesson){
  const a=document.createElement('a');a.className='start-card'+(isLesson?'':' dest dest-'+item.id);a.href=I.href(item.id);a.style.setProperty('--card-accent',item.accent);
  const wrap=document.createElement('span');wrap.className='start-image-wrap';const cv=document.createElement('canvas');cv.className='start-image';cv.setAttribute('aria-hidden','true');window.TpCards.render(cv,item.id);wrap.append(cv);
  if(isLesson){const b=document.createElement('span');b.className='start-badge';b.textContent=item.num;wrap.append(b);}
  const copy=document.createElement('span');copy.className='start-copy';
  copy.innerHTML='<span class="start-name"></span><span class="start-question"></span><span class="start-arrow" aria-hidden="true">→</span>';
  copy.querySelector('.start-name').textContent=item.name;copy.querySelector('.start-question').textContent=isLesson?item.question:item.slogan;
  a.append(wrap,copy);return a;
}
function buildStart(){
  $('startLogo').append(BR.wordmark());$('startTheme').append(themeSeg());
  for(const l of LESSONS)$('startLessons').append(card(l,true));for(const d of DESTINATIONS)$('startLessons').append(card(d,false));
  $('topLogo').append(BR.wordmark({href:I.href(''),title:T('Back to the start menu')}));$('topTheme').append(themeSeg());
  $('startLang').append(I.langSeg());$('topLang').append(I.langSeg());$('topTheory').href=I.href('theory');
}
function renderTheory(){
  const TH=I.de?window.TpTheoryDE:window.TpTheory,st=$('lessonStage');st.className='panel stage theory-stage';st.innerHTML='';
  const body=document.createElement('div');body.className='theory-body';body.dataset.noT='';
  for(const s of TH.SECTIONS){const sec=document.createElement('section');sec.className='theory-sec';sec.id='th-'+s.id;
    const l=byId(s.lesson);sec.innerHTML=`<h2>${s.title}${l?` <a class="theory-link" href="${I.href(l.id)}">${T(l.id==='lab'?'Open the Lab →':'Open lesson '+l.num+' →')}</a>`:''}</h2>${s.html}`;body.append(sec);}
  const foot=document.createElement('p');foot.className='theory-credit';foot.textContent=I.de?'Konzept: Prof. Robin N. Klupp Taylor (FAU Erlangen-Nürnberg); entwickelt mit ChatGPT (2025) und Claude (2026). Open Source, MIT-Lizenz.':'Concept: Prof. Robin N. Klupp Taylor (FAU Erlangen-Nürnberg); developed with ChatGPT (2025) and Claude (2026). Open source, MIT licence.';body.append(foot);
  st.append(body);
  const nav=document.createElement('ol');nav.className='theory-nav';nav.dataset.noT='';
  for(const s of TH.SECTIONS){const li=document.createElement('li'),a=document.createElement('a');a.textContent=s.title;a.href=I.href('theory');a.onclick=e=>{e.preventDefault();document.getElementById('th-'+s.id).scrollIntoView({behavior:'smooth'});};li.append(a);nav.append(li);}
  $('lessonControls').append(nav);
  const ul=document.createElement('ul');ul.className='theory-reading';ul.dataset.noT='';for(const r of TH.READING){const li=document.createElement('li');li.innerHTML=r;ul.append(li);}$('lessonGuide').append(ul);
}
function route(){
  const id=I.page(),item=byId(id);
  state.view?.unmount?.();state.view=null;state.lesson=item||null;
  $('start').hidden=!!item;$('app').hidden=!item;document.documentElement.classList.toggle('in-lesson',!!item);
  document.title=item?item.name+' · '+BR.NAME:BR.NAME+' · '+BR.TAGLINE;
  if(!item)return;
  const app=$('app');app.dataset.lesson=item.id;app.style.setProperty('--lesson-accent',item.accent);setPane('controls');
  $('topNum').textContent=item.num;$('topName').textContent=item.name;
  const q=$('lessonQuestion');q.innerHTML='';
  if(item.question){q.hidden=false;q.textContent=item.question;const s=document.createElement('small');s.textContent=item.slogan;q.append(s);}
  else if(item.id==='lab'){q.hidden=false;q.textContent=T('Lab: choose any pairs and change every parameter.');}
  else q.hidden=true;
  $('lessonControls').textContent='';$('lessonGuide').textContent='';
  const heads=document.querySelectorAll('#lessonView .side h2');heads[0].textContent=T(item.id==='theory'?'Contents':'Controls');heads[1].textContent=T(item.id==='theory'?'Further reading':'Guide');
  if(item.id==='theory')renderTheory();
  else{const rows=item.id==='lab'?['coulomb','keesom','london']:item.rows;state.view=window.TpLesson.mount({stage:$('lessonStage'),controls:$('lessonControls'),guide:$('lessonGuide'),lesson:item});}
  window.scrollTo(0,0);
}
function setPane(p){$('app').dataset.pane=p;document.querySelectorAll('#paneTabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===p)));}
document.querySelectorAll('#paneTabs button').forEach(b=>b.addEventListener('click',()=>setPane(b.dataset.pane)));
/* show εr everywhere with a real subscript r: rewrite text nodes as ε<sub>r</sub> (not inside form fields or options) */
const SUBR=/εr(?![a-zA-Z])/;
function subR(node){
  const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT,{acceptNode:n=>SUBR.test(n.nodeValue)&&!n.parentElement.closest('option,select,textarea,script,style,sub,canvas')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const list=[];while(w.nextNode())list.push(w.currentNode);
  for(const n of list){const frag=document.createDocumentFragment();n.nodeValue.split(/(εr)(?![a-zA-Z])/).forEach(s=>{if(s==='εr'){frag.append('ε');const sb=document.createElement('sub');sb.textContent='r';frag.append(sb);}else if(s)frag.append(s);});n.replaceWith(frag);}
}
new MutationObserver(ms=>{for(const m of ms){
  for(const n of m.addedNodes){if(n.nodeType!==1&&n.nodeType!==3)continue;I.translateNode(n);if(n.isConnected)subR(n.nodeType===3?n.parentNode:n);}
  if(m.type==='characterData'&&m.target.parentNode){I.translateNode(m.target);subR(m.target.parentNode);}}}).observe(document.body,{childList:true,subtree:true,characterData:true});
buildStart();setTheme(state.theme);
I.translateNode(document.body);subR(document.body);
/* a language token typed into the address switches the language (reload); otherwise just a new page */
window.addEventListener('hashchange',()=>{const de=location.hash.slice(1).split(/[&\/,;+]/).some(x=>x.toUpperCase()==='DE');if(de!==I.de){location.reload();return;}route();});route();
window.addEventListener('keydown',e=>{if(e.key===' '&&state.view&&!/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName||'')){e.preventDefault();const c=window.TpCurrent;if(!c)return;document.querySelector('.lx-bar .pv-primary')?.click();}});
})();
