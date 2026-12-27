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
 let mask=0;
 try{mask=Number(localStorage.getItem(stored))&127}catch{}
 const count=()=>mask.toString(2).split('1').length-1;
 function refresh(){
  nav.visited=mask;
  $('tally').textContent=count()+' / 7';
  $('answer').hidden=mask!==127;
  $('bridgeList').replaceChildren();
  notes.forEach((text,i)=>{
   const p=nav.entries[13+i];p[6]=text;
   const b=document.createElement('button'),tag=document.createElement('span');
   b.textContent=p[0];tag.textContent=mask&(1<<i)?'✓':'?';b.append(tag);
   b.onclick=()=>{$('puzzle').close();jump(13+i)};
   $('bridgeList').append(b)
  })
 }
 function show(){
  if($('atlas').open)$('atlas').close();
  $('puzzle').showModal()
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
   refresh();msg(mask===127?'Семь мостов найдены · Ответ открыт на карте':name+' · '+count()+' из 7');
   // A through ride must keep rolling even when it collects the final bridge.
   if(mask===127&&state.mode==='walk')show();
   break
  }
 }
 return {show,check}
}
