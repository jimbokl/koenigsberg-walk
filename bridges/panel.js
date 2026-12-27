import {eulerWalk,land,ends,degree} from './path.js?impact1';
import {diagram} from './map.js?impact1';

// Notes belong to the bridges already found in town. Their order follows
// media/map.json. The two islands and their shores are named as in the era.
const stories=[
 'Старейшая из семи переправ связывала Альтштадт с Кнайпхофом. С южного конца моста начиналась Длинная улица.',
 'В конце XIV века у жителей появился второй путь с северного берега на Кнайпхоф. Отсюда до собора было ближе, чем с Лавочного моста.',
 'Прежде на Ломзе ходил паром. Людей и грузов становилось больше, и в 1404 году здесь построили мост.',
 'Последний из семи мостов дал жителям Кнайпхофа короткий путь на Ломзе. До этого пеший путь между островами шёл через берег.',
 'Путники из Альтштадта пересекали Лавочный мост, проходили Кнайпхоф насквозь и по Зелёному мосту выходили в Форштадт. Дальше дорога шла на юг.',
 'В XIV веке к востоку от Зелёного моста появилась ещё одна переправа в Форштадт. Так с южного берега можно было попасть прямо в восточную часть Кнайпхофа.',
 'Возле Высокого моста в 1899 году построили домик смотрителя. За стенами с остроконечной башенкой помещались механизмы для развода моста.'
];
const controls=`
 <div class="kb-tabs" role="tablist" aria-label="Семь мостов">
  <button type="button" role="tab" id="bridgeCollect" aria-controls="bridgeCollection">Коллекция <b id="bridgeCount"></b></button>
  <button type="button" role="tab" id="bridgePlay" aria-controls="eulerGame">Задача Эйлера</button>
 </div>
 <section id="bridgeCollection" role="tabpanel" aria-labelledby="bridgeCollect">
  <div class="kb-spread">
   <div class="kb-plate"></div>
   <div class="kb-places"></div>
  </div>
  <details id="bridgeStories" hidden>
   <summary>Истории найденных мостов</summary>
   <ul></ul>
  </details>
 </section>
 <section id="eulerGame" role="tabpanel" aria-labelledby="bridgePlay" hidden>
  <p class="kb-lede" id="eulerRule">Можно ли пройти все семь мостов подряд без повторов? Выберите берег или остров.</p>
  <div class="kb-spread">
   <div class="kb-plate">
    <div class="kb-route">
     <strong id="eulerCount"></strong>
     <ol id="eulerSteps" aria-label="Мосты по порядку"></ol>
    </div>
   </div>
   <div class="kb-panel">
    <div class="kb-position">
     <div role="status" aria-atomic="true">
      <strong id="eulerPosition"></strong>
      <p id="eulerHint"></p>
     </div>
     <button type="button" id="eulerExplain" aria-controls="eulerWhy" hidden>Почему?</button>
    </div>
    <button type="button" class="kb-toggle" aria-expanded="false" aria-controls="eulerChoices">Список мостов</button>
    <div id="eulerChoices" role="group" aria-label="Выберите мост"></div>
    <div class="kb-actions">
     <button type="button" id="eulerUndo" aria-keyshortcuts="Backspace">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5 4 11l6 6M5 11h8q7 0 7 8"/></svg>
      Отменить ход
     </button>
     <button type="button" id="eulerReset">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8.6 8.6 0 1 1 0 5"/></svg>
      Сначала
     </button>
    </div>
    <p class="kb-hotkeys">Клавиши 1–7 выбирают мост. Backspace отменяет ход.</p>
   </div>
  </div>
  <details id="eulerWhy">
   <summary>Как рассуждал Эйлер?</summary>
   <div class="kb-proof">
    <h3>Почему нельзя пройти все семь мостов</h3>
    <p>Для входа и выхода нужны два моста. Без пары мост может остаться лишь на старте и финише.</p>
    <ul class="kb-degrees" aria-label="Сколько мостов ведёт к каждому месту"></ul>
    <p>У каждого острова и берега нечётное число мостов. Мост без пары остаётся в четырёх местах. У пути только два конца. Значит, пройти все семь мостов без повторов нельзя.</p>
    <div class="kb-foot">
     <button type="button" id="eulerReturn">К схеме ↑</button>
     <a target="_blank" rel="noopener noreferrer" href="https://scholarlycommons.pacific.edu/euler-works/53/">Статья Эйлера в архиве университета ↗</a>
    </div>
   </div>
  </details>
 </section>`;

function button(label){
 const b=document.createElement('button');b.type='button';b.textContent=label;return b
}
export function createPanel(dialog,bridges,intro,help,list,card){
 dialog.insertAdjacentHTML('beforeend',controls);
 const get=id=>dialog.querySelector('#'+id);
 const tabs=[get('bridgeCollect'),get('bridgePlay')],collection=get('bridgeCollection'),game=get('eulerGame');
 const count=get('bridgeCount'),notes=get('bridgeStories'),walk=eulerWalk();
 const tally=get('eulerCount'),steps=get('eulerSteps'),position=get('eulerPosition'),hint=get('eulerHint');
 const undo=get('eulerUndo'),reset=get('eulerReset'),why=get('eulerWhy');
 const explain=get('eulerExplain'),choices=get('eulerChoices'),toggle=game.querySelector('.kb-toggle');
 const bridgeName=i=>bridges[i][0];
 function tab(index,focus){
  tabs.forEach((b,i)=>{
   b.tabIndex=i===index?0:-1;b.setAttribute('aria-selected',String(i===index))
  });
  collection.hidden=index!==0;game.hidden=index!==1;
  if(focus)tabs[index].focus({preventScroll:true});
  dialog.scrollTop=0
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>tab(i,true);
  b.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   if(!['Home','End','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();tab(e.key==='Home'?0:e.key==='End'?1:1-i,true)
  }
 });

 // Collection. Jump to the existing entry in the world. The position check
 // in bridgeHunt alone awards a find, including a tram crossing a bridge.
 const preview=diagram('bridgePlan',bridges,i=>list.children[i].click());
 intro.className='kb-lede';
 intro.textContent='Побывайте в середине каждого моста в любом порядке. Нажмите на номер для перехода в город.';
 help.textContent='На схеме показаны семь переправ из задачи Эйлера. Масштаб условный.';
 help.className='kb-caption';
 collection.prepend(intro,card);
 collection.querySelector('.kb-plate').append(preview.box,help);
 collection.querySelector('.kb-places').append(list);
 const award=document.createElement('strong');award.textContent='7 / 7';award.className='kb-award';
 card.prepend(award);
 const tryIt=button('Попробовать задачу Эйлера →');
 tryIt.onclick=()=>tab(1,true);
 card.querySelector('p').textContent='Вы побывали на всех семи переправах Прегеля.';
 card.append(tryIt);
 function refresh(mask){
  const n=mask.toString(2).split('1').length-1;
  count.textContent=n+' / 7';intro.hidden=n===7;
  notes.hidden=!n;
  const foundStories=notes.querySelector('ul');
  foundStories.replaceChildren();
  preview.gates.forEach((b,i)=>{
   const found=!!(mask&(1<<i));
   b.dataset.state=found?'used':'open';
   const item=list.children[i];
   item.dataset.german=bridges[i][1];item.title=found?stories[i]:bridges[i][1];
   b.setAttribute('aria-label',(i+1)+'. '+bridgeName(i)+(found?' найден.':'.')+' В город');
   if(found){
    const row=document.createElement('li'),heading=document.createElement('strong');
    heading.textContent=(i+1)+'. '+bridgeName(i);row.append(heading,stories[i]);foundStories.append(row)
   }
  })
 }

 // The game has its own transient state. It does not jump, set nav.visited,
 // inspect the avatar's position or write to the collection's saved mask.
 const map=diagram('eulerMap',bridges,cross,start);
 game.querySelector('.kb-plate').prepend(map.box);
 const links=bridges.map(([name],i)=>{
  const b=button(name);b.dataset.bridge=i+1;
  b.onclick=()=>cross(i);choices.append(b);return b
 });
 land.forEach((name,i)=>{
  const row=document.createElement('li'),n=document.createElement('strong');
  n.textContent=degree[i];row.append(name,n);why.querySelector('ul').append(row)
 });
 function paint(note=''){
  const state=walk.snapshot(),{at,states,stuck}=state;
  const n=state.steps.length;
  map.route(state);
  const available=[];
  states.forEach((status,i)=>{
   const order=state.steps.findIndex(step=>step.id===i)+1;
   if(status==='open')available.push(i+1);
   const other=ends[i].find(place=>place!==at);
   const info=status==='used'?'Пройден на шаге '+order:status==='far'?'Отсюда нет прохода':'Перейти · '+land[other];
   for(const b of [map.gates[i],links[i]]){
    b.dataset.state=status;
    b.setAttribute('aria-disabled',String(status!=='open'));
    b.setAttribute('aria-label',(i+1)+'. '+bridgeName(i)+'. '+info);
    b.title=bridgeName(i)+' · '+info
   }
   map.gates[i].setAttribute('aria-keyshortcuts',String(i+1));
   links[i].dataset.caption=status==='used'?'Шаг '+order:status==='open'?'→':''
  });
  tally.textContent=n+' из 7';
  steps.replaceChildren();
  bridges.forEach((_,i)=>{
   const step=state.steps[i],item=document.createElement('li');
   if(step){
    item.textContent=step.id+1;
    item.title=bridgeName(step.id)+' → '+land[step.to];
    item.setAttribute('aria-label',item.title)
   }else item.setAttribute('aria-hidden','true');
   steps.append(item)
  });
  for(const b of [undo,reset])b.setAttribute('aria-disabled',String(!n));
  position.textContent=(stuck?'Тупик':n?'Сейчас':'Старт')+' · '+land[at];
  game.dataset.stuck=String(stuck);explain.hidden=!stuck;
  const last=state.steps.at(-1);
  const open=available.length===1?'Доступен мост '+available[0]:'Доступны мосты '+available.join(', ');
  hint.textContent=note||(stuck?(n===6?'Шесть — максимум. Остался '+bridgeName(states.indexOf('far'))+'.':'Все мосты отсюда уже пройдены.'):(last?bridgeName(last.id)+'. ':'')+open+'.');
 }
 function start(i){
  if(walk.choose(i))paint();
  else paint('Чтобы сменить место старта, нажмите «Сначала».')
 }
 function cross(i){
  const result=walk.cross(i);
  if(result==='used')return paint(bridgeName(i)+' уже пройден. Повторять нельзя.');
  if(result==='far')return paint(bridgeName(i)+' не начинается здесь.');
  if(result!=='crossed')return;
  paint();
  if(walk.snapshot().stuck)why.open=true
 }
 function back(){
  if(!walk.undo())return;
  why.open=false;paint()
 }
 undo.onclick=back;
 reset.onclick=()=>{
  if(!walk.snapshot().steps.length)return;
  walk.clear();why.open=false;paint()
 };
 explain.onclick=()=>{
  why.open=true;why.querySelector('summary').focus({preventScroll:true});
  why.scrollIntoView({block:'start'})
 };
 get('eulerReturn').onclick=()=>{
  const {at,steps}=walk.snapshot();
  const target=steps.length?map.gates[steps.at(-1).id]:map.areas[at];
  target.focus({preventScroll:true});dialog.scrollTop=0
 };
 // Keep tab order in the same sequence as the actions and bridge list.
 const actions=game.querySelector('.kb-actions'),small=matchMedia('(max-width:767px)');
 function layout(){
  if(small.matches)toggle.before(actions);else choices.after(actions)
 }
 layout();small.addEventListener('change',layout);
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
 dialog.addEventListener('keydown',e=>{
  if(!dialog.open||game.hidden||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='Backspace'){e.preventDefault();if(!e.repeat)back();return}
  if(/^[1-7]$/.test(e.key)){
   e.preventDefault();if(e.repeat)return;
   const i=Number(e.key)-1;
   map.gates[i].focus();cross(i)
  }
 });
 dialog.classList.add('kb-sheet');
 tab(0,false);paint();
 return {refresh,collect:()=>tab(0,false)}
}
