// Distances along the smoothed path of track 16, in metres. Each cue has
// a short boarding window so a late arrival never starts a story out of place.
const cues = [
 [0, 0,   55, 'welcome', 'Добрый вечер. Садитесь поближе к окну.', 3.8, 'Как звучал Кёнигсберг? Над городом пели трубы.'],
 [0, 84, 106, 'tower', 'Каждое утро четверо музыкантов поднимались на башню. Двести сорок ступеней.', 6.9, 'В одиннадцать утра и в девять вечера над крышами звучал хорал.'],
 [1, 170,225, 'towns', 'Сейчас мы едем по улицам одного города. А когда-то здесь было целых три.'],
 [1, 258,319, 'island', 'У каждого была своя ратуша. Одну из них мы бы нашли на острове, за рекой.'],
 [2, 357,386, 'bridge', 'А вот и Кузнечный мост. Представьте, что сегодня у нас с вами редкий выходной.'],
 [2, 411,460, 'riddle', 'Успеем ли мы за день обойти все семь старых мостов, ни разу не ступив на один и тот же мост дважды?'],
 [2, 509,555, 'challenge', 'Попробуйте сами после поездки. На карте города выберите «Семь мостов».'],
 [3, 595,654, 'park', 'Узнаёте остров Канта? Там, где мы сегодня гуляем под деревьями, стояли дома, тесно, плечом к плечу.'],
 [3, 691,735, 'organ', 'Подойдите мысленно к северной стене собора. Здесь похоронен Иммануил Кант.'],
 [3, 781,817, 'honey', 'У последнего моста на нашем пути самое сладкое в городе имя. Медовый.'],
 [4, 820,842, 'wharf', 'К здешним причалам и правда привозили мёд. А ещё свежую рыбу и овощи.'],
 [4, 855,877, 'home', 'Вот и соседний остров. Дальше вагон поедет обратно, к замку.'],
 [4, 905,924, 'wish', 'Пусть в новом году и вас кто-нибудь ждёт у окна. С праздником, Калининград.']
].map(([stop,from,to,id,text,split,second])=>({stop,from,to,id,text,split,second}));

const asset = path => new URL('./guide/'+path, import.meta.url).href;
function addStyle(){
 if(document.getElementById('tramGuideStyles'))return;
 const el=document.createElement('link');
 el.id='tramGuideStyles';el.rel='stylesheet';el.href=asset('style.css');
 document.head.append(el)
}

export function createGuide({msg,duck}){
 let enabled=false, captions=true, paused=false, muted=false;
 let ctx, playing, pointer=0, lastStation, tripPaused=false;
 const caption=document.createElement('div');
 caption.id='tramCaptions';
 caption.setAttribute('role','status');
 caption.setAttribute('aria-atomic','true');
 caption.hidden=true;
 addStyle();
 document.body.append(caption);

 function show(){
  caption.hidden=!(playing?.ready && (captions||playing.silent));
  caption.textContent=caption.hidden?'':playing.subtitle
 }
 function setDuck(on){
  if(muted===on)return;
  muted=on;
  duck(on)
 }
 function release(){
  const item=playing;
  if(!item)return;
  playing=null;
  item.controller.abort();
  clearTimeout(item.timer);
  if(item.source){
   item.source.onended=null;
   item.source.stop();
   item.source.disconnect()
  }
  if(item.voice){
   item.voice.onend=item.voice.onerror=null;
   speechSynthesis.cancel()
  }
  setDuck(false);
  show()
 }
 function readSilently(item){
  if(playing!==item)return;
  item.silent=true;
  item.voice=null;
  item.ready=true;
  item.remaining=Math.max(4500,item.subtitle.length*78);
  setDuck(false);
  show()
 }
 // Keep the reading and accessibility fallback on device. Never queue a
 // narration behind unrelated system speech.
 function fallback(item){
  const synth=window.speechSynthesis;
  const ru=synth?.getVoices().find(v=>v.localService && /^ru\b/i.test(v.lang));
  if(!ru || synth.speaking || synth.pending)return readSilently(item);
  const u=item.voice=new SpeechSynthesisUtterance(item.subtitle);
  u.lang='ru-RU';u.voice=ru;u.rate=.95;
  u.onend=()=>{if(playing===item)release()};
  u.onerror=()=>readSilently(item);
  item.ready=true;
  show();
  if(!paused)playVoice(item)
 }
 function playVoice(item){
  setDuck(true);
  if(item.started)speechSynthesis.resume();
  else{
   item.started=true;
   speechSynthesis.speak(item.voice)
  }
 }

 async function narrate(cue){

  const item=playing={cue,subtitle:[cue.text,cue.second].filter(Boolean).join(' '),controller:new AbortController()};
  if(cue.id==='challenge'){if(captions)readSilently(item);else release();return}
  if(!ctx)return fallback(item);
  item.timer=setTimeout(()=>item.controller.abort(),3800);
  try{
   const response=await fetch(asset(cue.id+'.mp3'),{signal:item.controller.signal});
   if(!response.ok)throw Error('Missing audio');
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
   if(playing!==item)return;
   clearTimeout(item.timer);
   if(!paused && ctx.state!=='running')throw Error('Audio unavailable');
   const node=item.source=ctx.createBufferSource();
   node.buffer=buffer;
   node.connect(ctx.destination);
   node.onended=()=>{if(playing===item)release()};
   item.ready=true;
   item.subtitle=cue.text;
   item.start=ctx.currentTime+.12;
   show();
   if(!paused)setDuck(true);
   node.start(item.start)
  }catch{
   clearTimeout(item.timer);
   if(playing===item)fallback(item)
  }
 }
 function syncPause(){
  if(!enabled)return;
  const hold=tripPaused||document.hidden||!!document.querySelector('dialog[open]');
  if(hold===paused)return;
  paused=hold;
  if(ctx)(hold?ctx.suspend():ctx.resume()).catch(()=>{});
  if(playing?.voice){
   if(!hold)playVoice(playing);
   else if(playing.started)speechSynthesis.pause()
  }
  setDuck(!!playing?.ready && !hold && !playing.silent)
 }
 document.addEventListener('visibilitychange',syncPause);
 document.addEventListener('toggle',event=>{
  if(event.target.tagName==='DIALOG')syncPause()
 },true);

 function start(){
  if(enabled)return;
  enabled=true;
  pointer=0;
  paused=tripPaused=false;
  lastStation=null;
  try{
   ctx??=new AudioContext();
   ctx.resume().catch(()=>{});
  }catch{ctx=null}
  syncPause()
 }
 function stop(){
  enabled=false;
  release();
  ctx?.suspend().catch(()=>{})
 }
 function update({line,dir,stop:station,along,paused:hold}){
  if(!enabled)return;
  if(line!==0 || dir!==1){
   stop();
   if(line===0 && station===5)msg('Ломзе · На обратном пути слушаем город');
   return
  }
  if(hold!==tripPaused){tripPaused=hold;syncPause()}
  if(paused)return;
  if(station!==lastStation){
   if(playing && station!==5)release();
   lastStation=station
  }
  if(playing){
   const item=playing;
   if(item.source && item.cue.second && item.subtitle!==item.cue.second && ctx.currentTime-item.start>=item.cue.split){
    item.subtitle=item.cue.second;
    show()
   }
   if(item.silent){
    const now=performance.now();
    item.remaining-=Math.min(250,now-(item.time??now));
    item.time=now;
    if(item.remaining<=0)release()
   }
   return
  }
  while(pointer<cues.length){
   const cue=cues[pointer];
   if(station<cue.stop || (station===cue.stop && along<cue.from))break;
   pointer++;
   if(station===cue.stop && along<=cue.to){
    narrate(cue);
    break
   }
  }
 }
 return {
  start,stop,update,active:()=>enabled,
  toggleCaptions(){captions=!captions;show();return captions},
  openHistory
 }
}

function openHistory(){
 let dialog=document.getElementById('tramHistory');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.className='paper';
  dialog.id='tramHistory';
  dialog.setAttribute('aria-labelledby','pastTitle');
  dialog.innerHTML=`
   <div class="guideDismiss"><button class="close" aria-label="Закрыть" autofocus>×</button></div>
   <div class="guidePoster">
    <button class="guideHalf archive" data-view="archive" aria-label="Показать старую открытку целиком">
     <img src="${asset('kneiphof.jpg')}" alt="За окнами гимназии видны башни собора. У берега теснятся лодки.">
    </button>
    <button class="guideHalf present" data-view="present" aria-label="Показать современный снимок целиком">
     <img src="${asset('kant.jpg')}" alt="Собор и зелёный берег острова с высоты">
    </button>
    <div class="guideLettering" aria-hidden="true">
     <span class="guideOldName">Кёнигсберг</span>
     <span class="guideOldPlace">Кнайпхоф · Старая открытка</span>
     <span class="guideBridge">один остров</span>
     <span class="guideNewName">Калининград</span>
     <span class="guideNewPlace">Остров Канта · 12 июня 2024</span>
    </div>
   </div>
   <div class="guideViews" role="group" aria-label="Вид фотографий">
    <button data-view="poster">Афиша</button>
    <button data-view="archive">Открытка</button>
    <button data-view="present">Фото 2024</button>
   </div>
   <div class="guideEssay">
   <div class="guideSource" hidden>
    <span aria-live="polite"></span>
    <a class="guideOriginal">Открыть в полном размере ↗</a>
   </div>
   <h2 id="pastTitle">Где прятался собор</h2>
   <p>Найдите шпиль на старой открытке. Вдоль берега тянется здание гимназии, из-за которого едва видна крыша собора. Сегодня между собором и водой растут деревья.</p>
   <p class="photoNote">Остров показан с разных сторон. Точная дата открытки неизвестна.</p>
   <details><summary>Источники и границы реконструкции</summary>
    <p>Трамвай следует по авторскому маршруту через город начала XX века. Остановки, зимняя ночь и реплики рассказчика придуманы для прогулки. План улиц лежит в основе модели, облик отдельных домов приблизительный.</p>
    <p>В 1724 году Альтштадт, Лёбенихт и Кнайпхоф объединились. Кнайпхофская ратуша стала общей для трёх городов.</p>
    <ul>
     <li><a href="https://ru.wikipedia.org/wiki/Замковая_башня_(Кёнигсберг)#Хорал">Музыканты Замковой башни</a> · «Википедия»</li>
     <li><a href="https://altstadt.com/ru/loebenicht">Три города на Прегеле</a> · проект «Альтштадт»</li>
     <li><a href="https://kneiphof.ru/about/">Улицы, ратуша и рынки острова</a> · «Фотоархеология Кнайпхофа»</li>
     <li><a href="https://new.sobor-kaliningrad.ru/about/museum/">Могила Канта</a> · музей Кафедрального собора</li>
     <li><a href="https://visit-kaliningrad.ru/entertainment/sights/bridges/medovyj-most/">Медовый мост</a> · Туристический центр</li>
    </ul>
    <p>Изображения с Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:ID003746_B178_KneiphoefGymnasDom.jpg">Открытка B178</a> из собрания Landsmannschaft Ostpreußen e. V. находится в общественном достоянии. <a href="https://commons.wikimedia.org/wiki/File:Kant_island_in_Kaliningrad_-_2024-06-12.jpg">Фотография Александра Сигачёва</a> уменьшена для показа на сайте, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.</p>
    <p>Рассказ озвучен синтетическим голосом Viktor Menelaos, <a href="https://huggingface.co/coqui/XTTS-v2">XTTS v2</a>.</p>
   </details></div>`;
  for(const a of dialog.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
  const views=dialog.querySelectorAll('.guideViews button'),original=dialog.querySelector('.guideOriginal');
  const source=dialog.querySelector('.guideSource');
  const images=dialog.querySelectorAll('.guideHalf');
  function show(view){
   const poster=view==='poster';
   dialog.dataset.view=view;
   for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===view));
   for(const b of images){
    b.hidden=!poster&&b.dataset.view!==view;
    if(!b.hidden&&!poster)original.href=b.querySelector('img').src;
    b.disabled=!poster
   }
   source.hidden=poster;
   if(!poster)source.querySelector('span').textContent=view==='archive'?'Кёнигсберг · Старая открытка B178':'Калининград · 12 июня 2024';
   dialog.scrollTop=0
  }
  for(const b of dialog.querySelectorAll('[data-view]'))b.onclick=()=>{
   show(b.dataset.view);
   if(b.disabled)dialog.querySelector('.guideViews [aria-pressed=true]').focus({preventScroll:true})
  };
  dialog.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const i=[...views].findIndex(b=>b.dataset.view===dialog.dataset.view);
   const next=views[(i+(e.key==='ArrowLeft'?2:1))%views.length];
   show(next.dataset.view);next.focus({preventScroll:true})
  });
  show('poster');
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
   if(e.target!==dialog)return;
   const box=dialog.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
  };
  document.body.append(dialog)
 }
 if(dialog.dataset.view!=='poster')dialog.querySelector('.guideViews [data-view=poster]').click();
 dialog.querySelector('details').open=false;
 dialog.showModal();
 dialog.scrollTop=0
}
