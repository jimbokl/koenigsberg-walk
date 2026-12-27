import {X,Z} from './blocks.js';
const $=id=>document.getElementById(id);
const notes=[
 'Здесь Длинная улица выводит с Кнайпхофа в Альтштадт. На другом конце улицы виден путь к Зелёному мосту.',
 'С этого моста к собору идут через северную часть Кнайпхофа. Внизу проходит северный рукав Прегеля.',
 'Переправа через северный рукав ведёт с Ломзе на материк. Отсюда можно продолжить путь к Рыбному рынку.',
 'На западе лежит Кнайпхоф, на востоке — Ломзе. Это единственный мост в задаче Эйлера, соединяющий два острова.',
 'За южной оконечностью Длинной улицы, рядом с мостом, стоит здание Биржи.',
 'Вторая южная переправа Кнайпхофа соединяет остров с Форштадтом. Западнее по течению виден Зелёный мост.',
 'Путь с острова Ломзе на южный берег Прегеля. Это самый дальний от замка из семи мостов задачи.'
];
export function bridgeHunt(nav,state,jump,msg){
 const stored='koenigsberg.bridges.v1';
 const dialog=$('puzzle'),list=$('bridgeList'),card=$('answer');
 const [intro,help]=dialog.querySelectorAll(':scope>p');
 const title=dialog.querySelector('h2');
 title.id='bridgeTitle';dialog.setAttribute('aria-labelledby',title.id);
 intro.textContent='Найдите все семь мостов в городе. Порядок обхода любой.';
 help.textContent='Нажмите на мост, чтобы переместиться к нему, или ищите знаки вопроса на карте.';
 card.querySelector('h3').textContent='Все семь мостов найдены';
 card.querySelector('p').textContent='Вы побывали на всех семи переправах Прегеля. Теперь попробуйте пройти их подряд в задаче Эйлера.';
 const source=card.querySelector('a');
 source.textContent='Городской путеводитель о мостах';source.rel='noopener noreferrer';
 let mask=0,panel,loading,retry=0;
 try{mask=Number(localStorage.getItem(stored))&127}catch{}
 const count=()=>mask.toString(2).split('1').length-1;
 function refresh(){
  nav.visited=mask;
  $('tally').textContent=count()+' / 7';
  card.hidden=mask!==127;
  list.replaceChildren();
  notes.forEach((text,i)=>{
   const p=nav.entries[13+i];p[6]=text;
   const b=document.createElement('button'),tag=document.createElement('span');
   const found=!!(mask&(1<<i));
   b.type='button';b.dataset.found=String(found);b.dataset.index=i+1;
   b.textContent=p[0];tag.textContent=found?'✓':'?';tag.setAttribute('aria-hidden','true');b.append(tag);
   b.setAttribute('aria-label',p[0]+(found?' найден.':'.')+' Перейти к мосту в городе');
   b.onclick=()=>{dialog.close();jump(13+i)};
   list.append(b)
  });
  panel?.refresh(mask)
 }
 // Only visitors opening this panel download the diagram and game. If the
 // extra files cannot load, the original jump list and saved finds still work.
 function enhance(){
  if(loading||panel)return;
  loading=true;
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=new URL('./bridges/panel.css?impact1',import.meta.url);
  const style=new Promise((ok,fail)=>{css.onload=ok;css.onerror=fail});
  document.head.append(css);
  const url='./bridges/panel.js?impact1'+(retry?'&retry='+retry:'');
  Promise.all([import(url),style]).then(([module])=>{
   panel=module.createPanel(dialog,nav.entries.slice(13,20),intro,help,list,card);
   panel.refresh(mask);
  }).catch(()=>{
   css.remove();loading=false;retry++;
   help.textContent='Схема не загрузилась. Список мостов доступен. Для повторной загрузки откройте панель ещё раз.'
  })
 }
 function show(){
  if($('atlas').open)$('atlas').close();
  if(panel)panel.collect();else enhance();
  dialog.showModal();dialog.scrollTop=0
 }
 $('hunt').onclick=show;
 refresh();
 function check(){
  if(mask===127||state.mode==='fly')return;
  const {x,z}=state.mode==='tram'||state.mode==='carriage'?state.vehicle:state;
  for(let i=0;i<7;i++){
   if(mask&(1<<i))continue;
   const [name,,u,v]=nav.entries[13+i];
   if(Math.hypot(X(u)-x,Z(v)-z)>9)continue;
   mask|=1<<i;
   try{localStorage.setItem(stored,String(mask))}catch{}
   refresh();msg(mask===127?'Все семь мостов найдены':name+' · '+count()+' из 7');
   // A through ride must keep rolling even when it collects the final bridge.
   if(mask===127&&state.mode==='walk')show();
   break
  }
 }
 return {show,check}
}
