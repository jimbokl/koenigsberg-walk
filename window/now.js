// A paused trip is the left side of the comparison. Never teleport the
// passenger to a photo's position, and never assume the lenses coincide.
const views={
 tower:['castle'],mittens:['castle'],towns:['island','overpass'],island:['island','choir'],
 bridge:['island','choir'],riddle:['overpass','honey','island'],park:['island','portico'],
 close:['island','choir'],organ:['portico','kant','choir'],honey:['honey','lomse'],home:['lomse','honey'],
 boarding:['exchange','lions'],shops:['overpass','island'],long:['island','overpass'],
 gloves:['island','overpass'],green:['overpass','exchange'],lions:['lions','exchange'],hall:['exchange','lions']
};
export function compareSpot(ride,landmark){
 if(landmark)return views[landmark]||['castle'];
 const d=ride.along;
 if(ride.line===2)return ['castle'];
 if(ride.line===1)return views[d<2830?'tower':d<3020?'shops':d<3220?'long':d<3350?'green':'hall'];
 return views[d<145?'tower':d<290?'towns':d<475?'bridge':d<675?'island':d<757?'organ':d<880?'honey':'home']
}
export function bindPresent({guide,tours,msg}){
 const button=document.getElementById('presentDay');
 let dialog;
 const available=()=>!button.closest('[hidden],[inert]')&&tours.snapshot().paused&&!document.querySelector('dialog[open]');
 button.onclick=async()=>{
  if(!available())return;
  button.disabled=true;
  try{
   const {photos}=await import('../now/photos.js?impact2');
   if(!available())return;
   dialog??=createViewer(photos);
   dialog(compareSpot(tours.snapshot(),guide.focus.landmark()))
  }catch{if(available())msg('Не удалось открыть фото. Проверьте соединение и попробуйте ещё раз.')}
  finally{button.disabled=false}
 }
}
function createViewer(photos){
 const d=document.createElement('dialog');
 d.id='seeToday';d.setAttribute('aria-labelledby','todayTitle');
 d.innerHTML=`
 <div class="cityNow"><div class="softBackdrop"></div><img alt="" draggable="false"><span role="status"></span></div>
 <header><div><small></small><h2 id="todayTitle"></h2></div>
  <button type="button" class="backToRide" autofocus>К вагону ×</button></header>
 <footer>
  <div class="nowSelect"><button data-side="0">Кёнигсберг</button><button data-side="50">Сравнить</button><button data-side="100">Калининград</button></div>
  <input type="range" min="0" max="100" step="1" value="100" aria-label="Доля современного снимка">
  <div class="nowCredit"><button id="nowNext"></button><span><a target="_blank" rel="noopener noreferrer"></a> · <a target="_blank" rel="noopener noreferrer"></a> · <span class="changed"></span></span></div>
  <p>Фотография места или ближайшего ориентира. Ракурсы различаются.</p>
 </footer>`;
 document.body.append(d);
 const find=s=>d.querySelector(s),buttons=d.querySelectorAll('[data-side]');
 const img=find('img'),status=find('[role=status]'),next=find('#nowNext'),slider=find('input');
 const [source,license]=d.querySelectorAll('a');
 let list,n;
 function shift(value){
  slider.value=value;d.classList.toggle('split',value>0&&value<100);d.style.setProperty('--portion',value+'%');
  for(const b of buttons)b.setAttribute('aria-pressed',String((+b.dataset.side===(value===100||!value?value:50))));
  find('small').textContent=!value?'Кёнигсберг · 3D':(value===100?'Калининград':'Кёнигсберг и Калининград')+' · '+list[n].year;
  find('h2').textContent=!value?'На маршруте трамвая':list[n].title
 }
 function show(index){
  n=index;
  const item=list[n];
  status.textContent='Загружаем снимок…';
  img.alt=item.title;img.src=new URL('../now/'+item.file,import.meta.url).href;
  find('.softBackdrop').style.backgroundImage='url("'+img.src+'")';
  source.href=item.source;source.textContent=item.author;
  license.textContent=item.license;license.href=item.licenseUrl;
  find('.changed').textContent=item.id==='island'?'уменьшено':'уменьшено, WebP';
  next.hidden=list.length===1;
  next.textContent='Ракурс '+(n+1)+' / '+list.length+' →';
  shift(100)
 }
 img.onload=()=>status.textContent='';
 img.onerror=()=>status.textContent='Снимок недоступен. Оригинал по ссылке на автора.';
 for(const b of buttons)b.onclick=()=>shift(+b.dataset.side);
 slider.oninput=()=>shift(+slider.value);
 next.onclick=()=>show((n+1)%list.length);
 find('.backToRide').onclick=()=>d.close();
 d.onclose=()=>document.getElementById('presentDay').focus({preventScroll:true});
 return ids=>{
  list=ids.map(k=>photos.find(p=>p.id===k));
  show(0);d.showModal();
  dispatchEvent(new Event('kl:present_open'))
 }
}
