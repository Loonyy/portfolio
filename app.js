const $ = selector => document.querySelector(selector);
const menu = $('.menu');
const header=$('header');
function updateHeader(){
 header.classList.toggle('scrolled',window.scrollY>5);
}
window.addEventListener('scroll',updateHeader,{passive:true});
updateHeader();
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open',open);
}
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false) });
$('.year').textContent='© '+new Date().getFullYear();
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
function displayTelegram(username){
 const link=$('#telegram');
 if(username){
  link.href='https://t.me/'+username;
  link.removeAttribute('aria-disabled');
  link.removeAttribute('title');
 }else{
  link.removeAttribute('href');
  link.setAttribute('aria-disabled','true');
  link.title='Telegram пока не указан';
 }
}
function projectLink(item){
 const link=document.createElement(item.url?'a':'span');
 if(item.url){link.href=item.url;link.target='_blank';link.rel='noopener noreferrer'}
 return link;
}
function gallery(item,signal){
 const images=item.images||[item.image];
 const frame=document.createElement('div');
 frame.className='gallery';
 const viewport=projectLink(item);
 viewport.className='slides';
 const slides=images.map((src,i)=>{
  const img=new Image();img.loading='lazy';img.src=src;img.draggable=false;
  bindCrop(img,item.crops?.[i]);
  img.alt=item.title+' — фото '+(i+1);img.className=i?'':'active';
  img.setAttribute('aria-hidden',String(i!==0));viewport.append(img);return img;
 });
 frame.append(viewport);
 if(images.length===1)return frame;
 frame.setAttribute('role','group');
 frame.setAttribute('aria-label','Фотографии проекта «'+item.title+'»');
 frame.tabIndex=0;
 const bar=document.createElement('div');
 bar.className='controls';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,visible=false,timer,start,swiped=false;
 function schedule(){
  clearTimeout(timer);
  if(!signal.aborted&&!reduced.matches&&visible&&!document.hidden&&!frame.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&frame.matches(':hover'))){
   timer=setTimeout(()=>show(index+1),5500);
  }
 }
 function show(next){
  index=(next+images.length)%images.length;
  slides.forEach((img,i)=>{
   img.classList.toggle('active',i===index);
   img.setAttribute('aria-hidden',String(i!==index));
   dots[i].setAttribute('aria-pressed',String(i===index));
  });
  schedule();
 }
 function button(parent,cls,label,action){
  const btn=document.createElement('button');
  btn.className=cls;btn.type='button';btn.setAttribute('aria-label',label);
  btn.onclick=action;parent.append(btn);return btn;
 }
 const dots=images.map((_,i)=>button(bar,'dot','Фото '+(i+1)+' из '+images.length,()=>show(i)));
 frame.append(bar);show(0);
 frame.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));
  }
 };
 viewport.ondragstart=e=>e.preventDefault();
 viewport.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  start=e.clientX;swiped=false;clearTimeout(timer);
  viewport.setPointerCapture(e.pointerId);
 };
 viewport.onpointerup=e=>{
  if(start===undefined)return;
  const dx=e.clientX-start;start=undefined;
  swiped=Math.abs(dx)>32;
  if(swiped)show(index+(dx<0?1:-1));else schedule();
 };
 viewport.onpointercancel=()=>{start=undefined;schedule()};
 viewport.onclick=e=>{if(swiped&&e.detail){e.preventDefault();swiped=false}};
 frame.onpointerenter=()=>{if(matchMedia('(hover:hover)').matches)clearTimeout(timer)};
 frame.onpointerleave=()=>setTimeout(schedule,0);
 frame.onfocusin=schedule;
 frame.onfocusout=()=>setTimeout(schedule,0);
 document.addEventListener('visibilitychange',schedule,{signal});
 const watcher=new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.35;schedule();
 },{threshold:.35});
 watcher.observe(frame);
 signal.addEventListener('abort',()=>{clearTimeout(timer);watcher.disconnect()},{once:true});
 return frame;
}
// Animate the first entrance only. Unobserved content stays visible by default.
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const entrances=new Map();
const reveal=new IntersectionObserver(entries=>{
 let order=0;
 for(const {target,isIntersecting,boundingClientRect:box} of entries){
  if(!isIntersecting||!box.width)continue;
  reveal.unobserve(target);
  if(motion.matches||box.bottom<80||target.matches(':focus-within'))continue;
  const hero=target.closest('.hero');
  const fast=!hero&&box.top<innerHeight*.38;
  const side=target.dataset.enter;
  const dx=Math.min(48,innerWidth*.04)*(side==='left'?-1:side==='right'?1:0);
  const dy=hero?20:side==='up'?42:24;
  const start=fast?'0 12px':dx+'px '+dy+'px';
  const effect=target.animate([
   {opacity:fast ? .65 : 0,translate:start},
   {opacity:1,translate:'0 0'}
  ],{duration:fast?230:580,delay:fast?0:Math.min(order++,3)*55,
    fill:'backwards',easing:'cubic-bezier(.18,.78,.2,1)'});
  entrances.set(target,effect);
  effect.onfinish=effect.oncancel=()=>entrances.delete(target);
 }
},{rootMargin:'0px 0px 30px 0px'});
function watchEntrance(el,side){
 el.dataset.enter=side;
 reveal.observe(el);
}
motion.addEventListener('change',()=>{
 if(motion.matches)for(const effect of entrances.values())effect.cancel();
});
document.addEventListener('focusin',e=>{
 const target=e.target.closest('[data-enter]');
 if(target)entrances.get(target)?.finish();
});
document.querySelectorAll('.copy > *, .art img, #services h2, .grid article, .work-head, #faq h2, #faq details, .contact-box, footer').forEach(el=>{
 let side='up';
 if(el.matches('h2,.work-head,.grid article:nth-child(odd)'))side='left';
 if(el.matches('.art img,details,.grid article:nth-child(even)'))side='right';
 watchEntrance(el,side);
});
let selectedCategory='';
function setupFilters(works){
 const filters=$('.filters');
 const labels=[...new Set(works.map(w=>w.category||'Другое'))];
 if(!labels.includes(selectedCategory))selectedCategory='';
 filters.replaceChildren();
 filters.hidden=!works.length;
 const cards=Array.from($('.projects').children);
 function select(label){
  selectedCategory=label;
  for(const button of filters.children)button.setAttribute('aria-pressed',String(button.value===label));
  cards.forEach(card=>{card.hidden=!!label&&card.dataset.category!==label});
 }
 for(const label of ['',...labels]){
  const button=document.createElement('button');
  button.type='button';button.value=label;button.textContent=label||'Все';
  button.onclick=()=>select(label);
  filters.append(button);
 }
 select(selectedCategory);
}
let catalog,events,loading=false;
async function loadSite(){
 if(loading)return;
 loading=true;
 try{
 const {works,contact}=window.portfolioData;
 displayTelegram(contact.telegram);
 const signature=JSON.stringify(works);
 if(signature===catalog)return;
 const initial=catalog===undefined;
 catalog=signature;
 events?.abort();
 events=new AbortController();
 $('.projects').replaceChildren();
 const noun={one:'работа',few:'работы',many:'работ'}[new Intl.PluralRules('ru').select(works.length)]||'работ';
 $('.work-count strong').textContent=works.length;
 $('.work-count span').textContent=noun+' в портфолио';
 $('#empty').textContent='Пока нет опубликованных работ.';
 $('#empty').hidden=works.length>0;
 for(const item of works){
  const el=document.createElement('article');
  const caption=document.createElement('div');
  caption.className='caption';
  const title=document.createElement('h3');
  title.textContent=item.title;
  el.dataset.category=item.category||'Другое';
  const heading=document.createElement('div'),badge=document.createElement('span');
  heading.className='project-heading';badge.className='category';
  badge.textContent=el.dataset.category;
  heading.append(title,badge);caption.append(heading);
  if(item.url){
   const open=projectLink(item);
   open.className='open-project';
   open.textContent='Открыть';
   open.setAttribute('aria-label','Открыть «'+item.title+'» в новой вкладке');
   caption.append(open);
  }
  el.append(gallery(item,events.signal),caption);
  if(item.description){
   const p=document.createElement('p');p.textContent=item.description;caption.append(p);
  }
  $('.projects').append(el);
  watchEntrance(el,el.matches(':nth-child(even)')?'right':'left');
  events.signal.addEventListener('abort',()=>reveal.unobserve(el),{once:true});
 }
 setupFilters(works);
 if(initial&&['#contacts','#faq','#work'].includes(location.hash))$(location.hash).scrollIntoView({behavior:'instant'});
 }catch{
  if(catalog===undefined)$('#empty').textContent='Не удалось загрузить работы. Обновите страницу.';
 }finally{loading=false}
}
loadSite();
if(!motion.matches){
 const hero=$('.hero'),art=$('.art img');
 hero.onpointermove=e=>{
  if(motion.matches||e.pointerType!=='mouse'||innerWidth<=800)return;
  const rect=hero.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
  art.style.transform='translate('+x*22+'px,'+y*18+'px) rotate('+x*9+'deg)';
 };
 hero.onpointerleave=()=>art.style.transform='';
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.querySelectorAll('.grid article, .contact-box, .projects article').forEach(el=>{
   let raf=0;
   el.onpointermove=e=>{
    if(raf)return;
    raf=requestAnimationFrame(()=>{
     raf=0;
     const box=el.getBoundingClientRect();
     el.style.setProperty('--x',(e.clientX-box.left)+'px');
     el.style.setProperty('--y',(e.clientY-box.top)+'px');
    });
   };
  });
 }
}

