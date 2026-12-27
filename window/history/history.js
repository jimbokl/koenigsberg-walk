// Optional extension of the existing atlas, archive, and island comparison.
// No renderer, route, or independent animation loop.
import {lookup,keyboard} from '../find.js?impact1';
const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{
 const n=document.createElement(tag);
 if(text)n.textContent=text;
 if(cls)n.className=cls;
 return n
};
function action(text,fn,cls='wh-button'){
 const b=node('button',text,cls);
 b.type='button';b.onclick=fn;
 return b
}
function link(text,href){
 const a=node('a',text);
 a.href=href;a.target='_blank';a.rel='noopener noreferrer';
 return a
}
const model=new Set(['castle','castle-gate','castle-tower','castle-yard','cathedral','rathaus','bank','albertina','exchange','synagogue','alt-rathaus','kirche','altstadt-3','altstadt-4']);
const bridges=new Set(['schmiede','gruen','honig','hohe','holz','kraemer','koettel']);
const island=new Set(['langgasse','rathaus','cathedral','bank','kneiphof','albertina','kai']);
const aliases={
 'castle-gate':'замок дворец королевский бывший замок место замка ворота альбрехта schloss königsberger schloss schlossplatz',
 'castle-yard':'двор замка шлоссхоф',
 cathedral:'остров канта остров кант парк канта кафедральный собор домский кнайпхоф могила канта dom kneiphof kant insel',
 langgasse:'остров канта кнайпхоф кнайпгоф кнайпхофская длинная улица ланггассе парк острова канта kneiphof kneiphoff kneiphöfsche langgasse kant insel kantinsel',
 exchange:'бывшая биржа биржа у прегеля набережная река берза',
 'castle-pond':'замковый пруд пруд у замка',
 fish:'рыбный рынок верхний набережная прегель',
 altstadt:'старый город альтштадтский рынок',
 rathaus:'кнайпхофская ратуша остров канта kneiphof rathaus',
 synagogue:'остров ломзе новая синагога медовый мост',
 kirche:'кирха альтштадта',
 honig:'медовый мост остров канта ломзе набережная',
 gruen:'зеленый мост биржа остров канта',
 albertina:'старый университет альбертина кнайпхоф остров канта',
 bank:'берег прегеля кнайпхоф набережная банк',
 'alt-rathaus':'ратуша альтштадта рыночная площадь',
 'altstadt-3':'ланггассе типография шульгассе',
 'altstadt-4':'рынок альтштадта рыночная площадь'
};
function norm(value){
 return value.toLowerCase().replace(/ё/g,'е').replace(/ß/g,'ss')
  .replace(/ä|ae/g,'a').replace(/ö|oe/g,'o').replace(/ü|ue/g,'u')
  .normalize('NFD').replace(/и\u0306/g,'й').replace(/[\u0300-\u036f]/g,'')
  .replace(/kneiph\.(?=\s|$)/g,'kneiphof').replace(/str\.(?=\s|$)|str\b/g,'strasse')
  .replace(/\bg\./g,'gasse').replace(/\bdm\./g,'damm')
  .replace(/[^a-zа-я0-9]+/g,' ').trim()
}
const compact=s=>norm(s).replaceAll(' ','');
const point=entry=>entry[1]==='Улица на плане 1905 года';
function level(site,entry){
 if(point(entry||[]))return 'Подпись на плане 1905 года';
 if(model.has(site))return 'Модель здания';
 if(bridges.has(site))return 'Модель переправы';
 if(site==='langgasse')return 'Историческая улица';
 return site?'Вид местности':'Ориентир на плане'
}
function atlas(nav,photos,on){
 const dialog=$('atlas'),input=$('search'),list=$('results');
 if(!dialog||!input||!list)return;
 const rows=nav.entries.map((entry,i)=>{
  const [name,subtitle]=entry,site=photos.place(i);
  const title=compact(name),sub=compact(subtitle);
  const terms=compact(aliases[site]||'');
  return {i,entry,site,title,sub,terms}
 });
 const copies=new Map();
 for(const r of rows)if(point(r.entry)){
  if(!copies.has(r.title))copies.set(r.title,[]);
  copies.get(r.title).push(r)
 }
 // Keep the original result elements, including the atlas hover/draw handlers.
 let all,book,loading,disposed=false;
 function capture(){
  if(list.childElementCount!==rows.length)return;
  all=Array.from(list.children);
  for(const r of rows){
   const b=all[r.i],sub=b.querySelector('span');
   if(!sub)continue;
   const same=copies.get(r.title);
   if(point(r.entry)){
    const label=same.length>1?' · метка '+(same.indexOf(r)+1)+' из '+same.length:'';
    sub.textContent='Подпись на плане 1905'+label;
    if(label){
     const x=r.entry[2],z=r.entry[3];
     const near=nav.entries.slice(0,20).reduce((a,p)=>Math.hypot(p[2]-x,p[3]-z)<Math.hypot(a[2]-x,a[3]-z)?p:a);
     sub.textContent+=' · ориентир — '+near[0]
    }
   }else{
    if(r.site==='langgasse')sub.textContent='Кнайпхоф · Длинная улица · Kneiphof';
    b.append(node('span',level(r.site,r.entry)+(r.site?' · Есть снимки':''),'wh-level'))
   }
  }
 }
 const native=input.oninput;
 const hint=input.placeholder;
 input.placeholder='Место, адрес, трамвай, салют…';
 input.setAttribute('aria-label','Найти адрес, место или занятие');
 on(keyboard(input,list));
 function filter(e){
  if(!all||all.length!==rows.length)return native?.call(input,e);
  const search=lookup(norm(input.value),dialog);
  const query=search.text,key=query.replaceAll(' ','');
  const words=query.split(' ');
  const matches=[];
  for(const r of rows){
   if(search.site){
    if(search.site===r.site)matches.push({i:r.i,score:0});
    continue
   }
   if(!words.every(w=>r.title.includes(w)||r.sub.includes(w)||r.terms.includes(w))&&
     ![r.title,r.sub,r.terms].some(s=>s.includes(key)))continue;
   let score=point(r.entry)?(r.title===key?5:6):r.title===key?0:r.title.startsWith(key)?1:r.sub===key?2:r.site==='langgasse'&&r.terms.includes(key)?3:4;
   if(!key)score=0;
   matches.push({i:r.i,score})
  }
  matches.sort((a,b)=>a.score-b.score||a.i-b.i);
  list.replaceChildren(...search.commands,...matches.map(r=>all[r.i]));
  if(search.unknown)list.prepend(node('p',matches.length?'Номер дома не подтверждён. Показаны совпадения по названию.':'Такого адреса в архиве пока нет.'));
  else if(!matches.length&&!search.commands.length)list.append(node('p','Попробуйте «Остров Канта», «Собор» или «Schloss».'));
  list.scrollTop=0;
  book?.refresh(search)
 }
 const open=()=>{
  if(!dialog.open)return;
  capture();
  if(book){book.open();return}
  loading??=import('../directory.js?impact1').then(({addressBook})=>{
   if(disposed)return;
   book=addressBook({dialog,input,list,photos,filter});
   if(dialog.open){
    if(input.value)filter();
    book.open()
   }
  }).catch(()=>{
   // Keep the 266 built-in destinations available without the extra index.
   loading=null;
   const control=$('bookToggle');control.disabled=true;
   control.textContent='Книга недоступна'
  })
 };
 // Closing the modal restores focus to its opener. Don't activate that
 // button a second time with the default action of this same Enter.
 const enter=e=>{if(e.key==='Enter'&&!e.isComposing)e.preventDefault()};
 input.addEventListener('keydown',enter,true);
 const watch=new MutationObserver(open);
 watch.observe(dialog,{attributes:true,attributeFilter:['open']});
 open();
 input.oninput=filter;
 on(()=>{disposed=true;book?.dispose();watch.disconnect();input.removeEventListener('keydown',enter,true);input.placeholder=hint;input.oninput=native;if(dialog.open)native?.call(input)})
}

const themes=[
 ['Семь пар с 3D',['cathedral','castle-gate','bank','rathaus','exchange','altstadt-3','hohe']],
 ['Длинная улица',['bank','langgasse-2','langgasse','langgasse-3','langgasse-4']],
 ['Остров и собор',['kneiphof','rathaus-2','langgasse','albertina','cathedral','kai']],
 ['Город с реки',['hundegatt','exchange-5','kai','kneiphof-2','fish','lomse']],
 ['За воротами замка',['castle-square','castle-gate','castle-gate-2','castle-yard','castle-yard-2']],
 ['Семь мостов',['kraemer','schmiede','holz','honig','gruen','koettel','hohe']]
];
function currentId(){
 return $('albumPrint')?.getAttribute('src')?.split('/').pop()?.split('.')[0]
}
function collections(on){
 const album=$('album'),grid=$('albumGrid'),tabs=$('albumTabs'),count=$('albumCount');
 const bar=node('div',null,'wh-series');
 const select=node('select');
 select.setAttribute('aria-label','Прогулки по фотоархиву');
 select.add(new Option('Подборки по темам',''));
 for(const [name,ids] of themes)select.add(new Option(name+' · '+ids.length,name));
 const pairs=action('Семь пар с 3D',()=>choose(themes[0][0]));
 bar.append(pairs,select);
 $('albumHint').before(bar);
 let route=null;
 function reset(){
  select.value='';route=null;
  pairs.setAttribute('aria-pressed','false')
 }
 function choose(name){
  tabs.firstElementChild.click();
  const theme=themes.find(([k])=>k===name);
  if(!theme)return;
  const buttons=Array.from(grid.children);
  const chosen=theme[1].map(id=>buttons.find(el=>el.dataset.photo===id)).filter(Boolean);
  if(!chosen.length)return;
  route={chosen,compare:theme===themes[0]};
  select.value=name;pairs.setAttribute('aria-pressed',String(route.compare));
  for(const tab of tabs.children)tab.setAttribute('aria-pressed','false');
  for(const b of buttons)b.hidden=!chosen.includes(b);
  grid.prepend(...chosen);
  count.textContent=String(chosen.length)
 }
 select.onchange=()=>choose(select.value);
 function index(){
  return route.chosen.findIndex(b=>b.dataset.photo===currentId())
 }
 function refresh(){
  if(!route)return;
  if(!route.chosen[0].isConnected){reset();return}
  count.textContent=$('albumDetail').hidden?String(route.chosen.length):(index()+1)+' / '+route.chosen.length
 }
 const observer=new MutationObserver(refresh);
 observer.observe(grid,{childList:true});
 observer.observe($('albumDetail'),{attributes:true,attributeFilter:['hidden']});
 function picked(){
  if(!route)return;
  if(route.compare&&!$('albumModes').hidden)$('albumModes').querySelector('[data-lens=compare]').click();
  refresh()
 }
 function step(e){
  if(!route||$('albumDetail').hidden||album.classList.contains('zoomed')||e.ctrlKey||e.altKey||e.metaKey)return;
  const dir=e.type==='click'?({albumNext:1,albumPrev:-1}[e.target.closest('button')?.id]):({ArrowLeft:-1,ArrowRight:1}[e.key]);
  if(!dir)return;
  e.stopPropagation();e.preventDefault();
  const n=route.chosen.length;
  route.chosen[(index()+dir+n)%n].click()
 }
 grid.addEventListener('click',picked);
 tabs.addEventListener('click',reset);
 album.addEventListener('click',step,true);
 album.addEventListener('keydown',step,true);
 on(()=>{
  observer.disconnect();grid.removeEventListener('click',picked);tabs.removeEventListener('click',reset);
  album.removeEventListener('click',step,true);album.removeEventListener('keydown',step,true);
  if(route&&$('albumDetail').hidden)tabs.firstElementChild.click();
  bar.remove()
 })
}
function messageFor(name,id,index){
 const area=node('details',null,'wh-correct');
 area.append(node('summary','Сообщить уточнение'));
 const url=new URL('./',location.href);
 url.hash=id?'compare='+id:'p'+index;
 const text=node('textarea');
 text.readOnly=true;text.rows=3;
 text.setAttribute('aria-label','Место и ссылка для автора');
 text.value=name+'\n'+url.href;
 const copy=action('Скопировать',async()=>{
  try{
   await navigator.clipboard.writeText(text.value);
   copy.textContent='Скопировано'
  }catch{
   text.focus();text.select();copy.textContent='Выделено'
  }
 });
 area.append(node('p','Форма откроется со ссылкой на это место. Добавьте своё уточнение. Если ссылка не появилась, её можно скопировать ниже.'),text,copy,link('Написать автору ↗','feedback/'+url.hash));
 return area
}

// The same public local files and cache keys as history/album.js. No
// catalogue request until someone asks for the first illustrated passport.
function passports({nav,photos,getSelected},on){
 const card=node('dialog');
 card.id='whPassport';
 card.setAttribute('aria-labelledby','whTitle');
 const close=action('×',()=>card.close(),'wh-close');
 close.autofocus=true;close.setAttribute('aria-label','Закрыть паспорт');
 const top=node('div',null,'wh-heading');
 top.append(node('span','Паспорт места'),close);
 const body=node('div',null,'wh-body');
 card.append(top,body);
 document.body.append(card);
 card.onclick=e=>{
  if(e.target!==card)return;
  const r=card.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)card.close()
 };
 let cached,serial=0;
 function load(){
  const read=async file=>{
   const response=await fetch('history/'+file+'.json?tram33',{cache:'force-cache'});
   if(!response.ok)throw Error('archive');
   return response.json()
  };
  return cached??=Promise.all([read('catalog'),read('study').catch(()=>({}))]).catch(()=>{cached=null;return [[],{}]})
 }
 function compare(id){
  card.close();
  if($('story').open)$('story').close();
  if($('album').open&&currentId()===id&&!$('albumModes').hidden){
   $('albumModes').querySelector('[data-lens=compare]').click();
   return
  }
  photos.open(id,'compare')
 }
 async function show(id,index){
  const token=++serial;
  const title=node('h2','Открываем паспорт…');
  title.id='whTitle';body.replaceChildren(title);
  card.showModal();card.scrollTop=0;
  const [images,study]=id?await load():[[],{}];
  if(token!==serial||!card.open)return;
  const image=images.find(it=>it.id===id);
  const site=image?.site||id;
  const pos=index??(site?nav.entries.findIndex((_,i)=>photos.place(i)===site):-1);
  const entry=nav.entries[pos],name=entry?.[0]||image?.title||$('albumTitle').textContent;
  const note=study[id]?.note,others=images.filter(it=>it.site===site);
  title.textContent=name;
  const meta=node('div',level(site,entry),'wh-meta');
  if(others.length>1)meta.append(' · В архиве '+others.length+(others.length>4?' видов':' вида'));
  body.insertBefore(meta,title);
  if(entry)body.append(node('div',entry[1],'wh-de'));
  if(image){
   const fig=node('div',null,'wh-scan');
   const img=new Image();
   img.alt='';img.src='history/small/'+image.id+'.jpg';
   const by=node('div');
   by.append(node('strong',image.title),node('span',image.date+' · '+image.author));
   fig.append(img,by);body.append(fig)
  }
  if(id)body.append(action('Сравнить с 3D',()=>compare(id),'wh-button wh-primary'));
  body.append(node('h3','Степень точности'));
  if(point(entry||[])){
   body.append(node('p','Точка отмечает подпись на плане 1905 года. Границы улицы и облик домов здесь не подтверждены.'))
  }else{
   body.append(node('p',note||'Положение показано приблизительно. Фасады и окружение в 3D могут отличаться от архивного вида.'));
   body.append(node('p','Ракурс подобран для сравнения. Зимний свет и праздничное убранство придуманы для прогулки.','wh-muted'))
  }
  const sources=node('div',null,'wh-links');
  if(image){
   sources.append(link('Первоисточник ↗',image.source),link(image.license,image.licenseUrl));
   if(image.study)sources.append(link('Справка ↗',image.study))
  }else if(id)sources.append(link('Каталог источников ↗','history/SOURCES.md'));
  sources.append(link('План 1905 года ↗','media/1905.svg'));
  body.append(sources,messageFor(image?name+' · '+image.title:name,id,pos));
  if(others.length>1){
   body.append(node('h3','Другие виды этого места'));
   for(const it of others)if(it!==image){
    body.append(action(it.title+' · '+it.date,()=>compare(it.id),'wh-other'))
   }
  }
 }
 const pass=action('Паспорт',()=>show(currentId()),'wh-pass');
 pass.setAttribute('aria-label','Паспорт места');
 pass.setAttribute('aria-haspopup','dialog');
 $('albumCount').before(pass);
 const story=$('story'),row=node('div',null,'wh-place');
 $('placePhotos').before(row);
 function setup(){
  if(!story.open)return;
  const i=getSelected(),id=photos.place(i);
  row.replaceChildren(node('span',level(id,nav.entries[i]),'wh-meta'));
  const buttons=node('div',null,'wh-place-actions');
  if(id)buttons.append(action('Сравнить с 3D',()=>{story.close();photos.open(id,'compare')},'wh-button wh-primary'));
  buttons.append(action('Паспорт места',()=>show(id,i)));
  row.append(buttons);
  if(island.has(id)&&$('thenNow'))row.append(action('Остров тогда и сейчас →',()=>{story.close();$('thenNow').click()},'wh-other'))
 }
 const observer=new MutationObserver(setup);
 observer.observe(story,{attributes:true,attributeFilter:['open']});
 setup();
 on(()=>{serial++;observer.disconnect();pass.remove();row.remove();card.remove()})
}

function enterPhoto(on){
 const fly=$('albumFly'),original=fly.textContent;
 fly.textContent='Войти в снимок';
 let image;
 function dissolve(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
  const photo=$('albumPrint');
  if(!photo.naturalWidth)return;
  // Use the existing lens hand-off for the camera, with its portrait correction.
  // Never claim that these different lenses line up pixel for pixel.
  image?.remove();
  const layer=image=node('div',null,'wh-dissolve');
  const copy=new Image();
  copy.src=photo.currentSrc;copy.alt='';layer.append(copy);
  layer.setAttribute('aria-hidden','true');
  document.body.append(layer);
  const anim=layer.animate([{opacity:1,transform:'scale(1)'},{opacity:.96,offset:.21},{opacity:0,transform:'scale(1.09)'}],
    {duration:1050,easing:'ease-in-out'});
  anim.onfinish=anim.oncancel=()=>layer.remove()
 }
 fly.addEventListener('click',dissolve,true);
 on(()=>{image?.remove();fly.removeEventListener('click',dissolve,true);fly.textContent=original})
}

function labels({photos,jump},on){
 function replace(el,text){
  if(!el)return;
  const old=el.textContent;
  el.textContent=text;
  on(()=>{if(el.textContent===text)el.textContent=old})
 }
 const era=document.querySelector('#winterDesk [data-trip="era"]');
 replace(era?.querySelector('small'),'Условный парк и исчезнувшие улицы Кнайпхофа');
 replace($('deskPhotos')?.querySelector('small'),'Архивные виды и близкие ракурсы в 3D');
 replace($('boarding')?.querySelector('small'),'№ 27 · Авторский маршрут по старому городу');
 replace(document.querySelector('#itinerary > p'),'№ 27 — вагон из зимней истории. Его маршрут, остановки и расписание придуманы для прогулки. Основа схемы — план 1905 года.');
 const help=$('guide')?.querySelector('details');
 const statement=node('p','Архивные изображения и план 1905 года — источники для реконструкции. Парк на острове Канта показан схематично. Трамвай № 27 и его маршрут придуманы для зимней истории.','wh-guide');
 help?.before(statement);
 on(()=>statement.remove());
 function attach(el){
  if(el.id==='klEra'){
   const note=el.querySelector('.era-note');
   if(note)note.textContent='Парк показан схематично. Застройка воссоздана приблизительно.'
  }
  if(el.id!=='tramHistory'||el.querySelector('.wh-island'))return;
  const block=node('div',null,'wh-island');
  const tools=node('div',null,'wh-island-actions');
  const go=fn=>()=>{el.close();fn()};
  if(era&&!era.hidden)tools.append(action('Вернуть город',go(()=>era.click()),'wh-button wh-primary'));
  tools.append(action('Собор в 3D',go(()=>photos.open('cathedral','compare'))),
   action('На Длинную улицу',go(()=>{
    if($('welcome')&&!$('welcome').hidden)location.hash='langgasse';
    else jump(3)
   })));
  block.append(tools,node('p','В 3D современный парк показан условно. Расположение деревьев и дорожек придумано для сравнения.'));
  el.querySelector('.guideViews')?.after(block);
  on(()=>block.remove())
 }
 for(const id of ['tramHistory','klEra'])if($(id))attach($(id));
 const observer=new MutationObserver(changes=>{
  for(const c of changes)for(const el of c.addedNodes)attach(el)
 });
 observer.observe(document.body,{childList:true});
 on(()=>observer.disconnect())
}

let installed;
export function initHistory({nav,state,photos,jump,getSelected}){
 if(installed)return installed;
 const cleanup=[],on=undo=>cleanup.push(undo);
 function dispose(){
  for(const undo of cleanup.splice(0).reverse())undo();
  installed=null
 }
 try{
  atlas(nav,photos,on);
  if($('album')&&$('albumGrid')){
   collections(on);passports({nav,photos,getSelected},on);enterPhoto(on)
  }
  labels({photos,jump},on);
  return installed={dispose}
 }catch(error){dispose();throw error}
}
