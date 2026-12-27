import {createLens} from './lens.js';
import {createFrames} from './frames.js';
import {icon} from '../icons.js';
import {M} from '../blocks.js';

const $=id=>document.getElementById(id);
const sections=[
 ['Все',[]],
 ['На домах',[]],
 ['Кнайпхоф',['bank','langgasse','rathaus','cathedral','albertina','kneiphof','kai']],
 ['Замок',['castle','castle-gate','castle-tower','castle-yard','castle-square','castle-pond']],
 ['Мосты',['kraemer','gruen','schmiede','koettel','honig','holz','hohe']],
 ['Город',['exchange','synagogue','altstadt','alt-rathaus','altstadt-3','altstadt-4','steindamm','kirche','fish','lomse','hundegatt','vorstadt']]
];
const extra={
 'alt-rathaus':['Ратуша Альтштадта','Altstädtisches Rathaus','Башня над площадью и крыльцо с двумя фонарями помогают узнать здание на старых видах рынка.'],
 bank:['Банк у Зелёного моста','Grüne Brücke','На открытке за Зелёным мостом слева виден банк с пятью центральными осями окон. Фотография висит на цоколе со стороны Прегеля.'],
 albertina:['Старый университет','Albertina','Университетские корпуса стояли рядом с Кафедральным собором. В архиве сохранён вид с воды.'],
 'altstadt-3':['Типография на Ланггассе','Altstädtische Langgasse 29','Угол Шульгассе. Сравните арки над тремя окнами и завитки фронтона с фотографией из издания 1897 года.'],
 'altstadt-4':['Дома на рынке','Altstädtischer Markt 13–15','Фасады западной стороны рынка восстановлены по общему снимку. Границы отдельных домов на плане условны.']
};
const places=['castle-gate','castle-yard','cathedral','langgasse','exchange','castle-pond','fish','altstadt','rathaus','steindamm','synagogue',null,'kirche','kraemer','schmiede','holz','honig','gruen','koettel','hohe'];
const buildings=new Set(['bank','rathaus','cathedral','castle','castle-gate','castle-tower','exchange','synagogue','alt-rathaus','altstadt-3','kirche']);

export function createAlbum(world,walkTo,capture,go){
 const lens=createLens(capture,go);let studies={};
 const frames=createFrames(world),dialog=$('album'),tabs=$('albumTabs'),grid=$('albumGrid'),layer=$('showFrames');
 const page=$('albumDetail'),index=$('albumIndex'),photo=$('albumPrint'),scroll=$('printScroll'),share=$('albumShare');
 for(const [key,[title,german,description]] of Object.entries(extra)){
  const pose=frames.pose(key);
  if(!pose)continue;
  const [u,v]=M(pose.x,pose.z);
  places[world.nav.entries.length]=key;
  world.nav.entries.push([title,german,u,v,u+Math.sin(pose.yaw),v-Math.cos(pose.yaw),description])
 }
 let data,request,list=[],current,tab=0,token=0,focus=null,hoverAt=0,large;
 function cancelPrint(){
  if(large)large.removeAttribute('src');
  large=null;photo.removeAttribute('aria-busy')
 }
 async function loadPrint({title,id}){
  cancelPrint();
  // The thumbnail is normally in memory from the 3D frame or the contact sheet.
  // Never paint a partially downloaded scan over it, or let a late response
  // replace a more recently selected image.
  photo.alt=title;photo.src='history/small/'+id+'.jpg';
  photo.setAttribute('aria-busy','true');
  const scan=large=new Image();
  scan.src='history/large/'+id+'.jpg';
  try{
   await scan.decode();
   if(large===scan)photo.src=scan.getAttribute('src')
  }catch{
   if(large===scan)photo.alt=title+' · доступна уменьшенная копия'
  }finally{
   if(large===scan){large=null;photo.removeAttribute('aria-busy')}
  }
 }
 try{layer.checked=localStorage.getItem('kl-frames')!=='off'}catch{}
 layer.onchange=()=>{try{localStorage.setItem('kl-frames',layer.checked?'on':'off')}catch{}};
 function visit(site,wide=false){
  const pos=frames.pose(site);
  if(!pos)return false;
  layer.checked=true;layer.onchange();
  dialog.close();
  walkTo(site,pos,places.indexOf(site),wide);return true
 }
 function zoom(on){
  const btn=$('albumZoom');
  dialog.classList.toggle('zoomed',on);lens.schedule();
  btn.setAttribute('aria-pressed',String(on));
  btn.setAttribute('aria-label',on?'Вписать фотографию':'Увеличить фотографию');
  icon(btn.firstElementChild,on?'minus':'plus');
  scroll.scrollTo((scroll.scrollWidth-scroll.clientWidth)*.5,(scroll.scrollHeight-scroll.clientHeight)*.5)
 }
 function showIndex(){
  cancelPrint();lens.clear();zoom(false);page.hidden=true;index.hidden=false;
  $('albumBack').hidden=true;$('albumMark').hidden=false;
  $('albumCount').textContent=String(list.length);
  if(focus?.isConnected)focus.focus({preventScroll:true});
  else if(document.activeElement===$('albumBack'))tabs.children[tab]?.focus()
 }
 function detail(item,mode){
  current=item;
  index.hidden=true;page.hidden=false;
  $('albumBack').hidden=false;$('albumMark').hidden=true;
  const n=list.indexOf(item);
  $('albumCount').textContent=(n+1)+' / '+list.length;
  loadPrint(item);
  $('albumTitle').textContent=item.title;
  $('albumDate').textContent=(item.medium||({albertina:'Комплекс у воды',langgasse:'Вид улицы','altstadt-4':'Ряд домов'}[item.site])||(buildings.has(item.site)?'Здание':'Вид города'))+' · '+item.date;
  $('albumText').textContent=item.comment;
  const credits=$('albumCredits'),[source,license]=credits.querySelectorAll('a');
  credits.firstElementChild.textContent=item.author;
  source.href=item.source;
  $('albumStudy').hidden=!item.study;
  if(item.study)$('albumStudy').href=item.study;
  license.href=item.licenseUrl;license.textContent=item.license;
  $('albumVisit').hidden=$('albumWide').hidden=!frames.has(item.site);
  $('albumVisit').textContent='К рамке';
  $('albumInfo').scrollTop=0;$('albumInfo').firstElementChild.scrollTop=0;
  share.textContent='Ссылка';
  zoom(false);lens.set(item,studies[item.id],mode)
 }
 function select(i,display=true){
  tab=i;focus=null;
  list=data.filter(it=>i===0||(i===1?frames.has(it.site)&&it.id===it.site:sections[i][1].includes(it.site)));
  for(const [j,button] of [...tabs.children].entries())button.setAttribute('aria-pressed',String(j===tab));
  grid.replaceChildren();
  for(const it of list){
   const b=document.createElement('button'),img=new Image(),title=document.createElement('span'),sub=document.createElement('small');
   img.loading='lazy';img.decoding='async';img.alt='';img.src='history/small/'+it.id+'.jpg';
   title.textContent=it.title;
   sub.textContent=it.date+(frames.has(it.site)&&it.id===it.site?'   ·   На фасаде':'');
   b.dataset.photo=it.id;b.append(img,title,sub);
   b.onclick=()=>{focus=b;detail(it);$('albumBack').focus({preventScroll:true})};
   grid.append(b)
  }
  if(display)showIndex();
  index.scrollTop=0;
 }
 for(const [i,[name]] of sections.entries()){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);tabs.append(b)
 }
 const originalHint=$('albumHint').textContent;
 async function open(id,mode='photo'){
  const t=++token;
  dialog.dataset.entry=location.hash;
  if(!dialog.open)dialog.showModal();
  if(!data){
   $('albumHint').textContent='Открываем фотоархив…';
   try{
    const read=name=>fetch('history/'+name+'.json?tram33').then(r=>{if(!r.ok)throw Error();return r.json()});
    request??=Promise.all([read('catalog'),read('study').catch(()=>({}))]);
    [data,studies]=await request;
   }catch{
    request=null;
    $('albumHint').textContent='Не удалось загрузить фотоархив. Закройте его и попробуйте ещё раз.';
    return
   }
  }
  if(t!==token||!dialog.open)return;
  $('albumHint').textContent=originalHint;
  const chosen=data.find(it=>it.id===id);
  select(0,!chosen);
  if(chosen)detail(chosen,mode)
 }
 dialog.addEventListener('close',()=>{if(!dialog.open){token++;cancelPrint();lens.clear();zoom(false)}});
 dialog.addEventListener('cancel',e=>{if(dialog.classList.contains('zoomed')){e.preventDefault();zoom(false)}});
 $('albumClose').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }};
 $('albumBack').onclick=showIndex;
 function step(dir){detail(list[(list.indexOf(current)+dir+list.length)%list.length])}
 $('albumNext').onclick=()=>step(1);
 $('albumPrev').onclick=()=>step(-1);
 dialog.onkeydown=e=>{
  if(page.hidden||e.altKey||e.ctrlKey||dialog.classList.contains('zoomed'))return;
  lens.number(Number(e.key));
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 };
 $('albumZoom').onclick=photo.onclick=()=>zoom(!dialog.classList.contains('zoomed'));
 $('albumVisit').onclick=()=>visit(current.site);
 $('albumWide').onclick=()=>visit(current.site,true);
 share.onclick=async()=>{
  const url=new URL(location.href);url.search='';url.hash=lens.mode()+'='+current.id;
  const id=current.id;
  try{await navigator.clipboard.writeText(url.href);if(current.id===id)share.textContent='Скопировано'}
  catch{window.prompt('Ссылка на фотографию',url.href)}
 };
 const canvas=world.canvas;
 canvas.addEventListener('pointermove',e=>{
  if(e.buttons||e.pointerType!=='mouse'||e.timeStamp-hoverAt<66)return;
  hoverAt=e.timeStamp;canvas.style.cursor=frames.pick(e.clientX,e.clientY)?'pointer':''
 });
 canvas.addEventListener('pointerleave',()=>canvas.style.cursor='');
 return {open,visit,place:id=>places[id],update:(s,on)=>frames.update(s,on&&layer.checked),
  extra:id=>Object.hasOwn(extra,places[id]),
  hit(x,y){const id=frames.pick(x,y);if(!id)return false;open(id);return true}}
}
