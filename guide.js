import {createFocus} from './guide/focus.js?winter30';
import {scenes} from './guide/scenes.js?impact2';

// Distances along the smoothed paths of the three routes, in metres. Each cue has
// a short boarding window so a late arrival never starts a story out of place.
const cathedral = [
 [0, 0, 55, 'welcome', 'Добрый вечер. Садитесь поближе к окну.', 3.13, 'Видите, как медленно падает снег?'],
 [0, 65, 101, 'tower', 'На башню замка каждый день поднимались четверо музыкантов.', 4.45, 'Представьте, двести сорок ступеней!'],
 [0, 137, 162, 'choral', 'В одиннадцать утра и в девять вечера над крышами звучал хорал.'],
 [1, 170, 225, 'towns', 'Альтштадт, Лёбенихт и Кнайпхоф.', 2.72, 'Три города на берегах одной реки. И у каждого своя ратуша.'],
 [1, 258, 319, 'island', 'Кнайпхоф занимал целый остров.', 2.45, 'Посмотрите за реку. Видите шпиль собора?'],
 [2, 357, 386, 'bridge', 'А вот и Кузнечный мост.', 1.94, 'Пока вагон пересекает реку, предлагаю вам одну задачу.'],
 [2, 411, 460, 'riddle', 'А можно ли пройти по всем семи мостам города так, чтобы ни на один не ступить дважды?'],
 [2, 509, 555, 'challenge', 'Если захотите попробовать, откройте карту.', 3.12, 'Там есть игра «Семь мостов».'],
 [3, 595, 622, 'park', 'А вы узнали остров Канта?', 2.14, 'Там, где сегодня шумят деревья, когда-то стояли дома.'],
 [3, 632, 677, 'close', 'Как близко друг к другу.', 2.15, 'Кажется, можно протянуть руку и коснуться соседнего окна.'],
 [3, 691, 735, 'organ', 'У северной стены собора похоронен Иммануил Кант.', 3.92, 'Когда в следующий раз пойдёте по парку, попробуйте представить эту улицу.'],
 [3, 781, 817, 'honey', 'Впереди Медовый мост.', 1.65, 'Согласитесь, самое сладкое название в городе.'],
 [4, 820, 842, 'wharf', 'По легенде, чтобы получить согласие на постройку моста, в ход пустили бочки с мёдом.'],
 [4, 852, 881, 'home', 'Вот и соседний остров.', 1.85, 'На обратном пути послушаем город.'],
 [4, 901, 924, 'wish', 'Пусть в новом году и вас кто-нибудь ждёт у окна.', 2.95, 'С праздником, Калининград!']
].map(([stop,from,to,id,text,split,second])=>({stop,from,to,id,text,split,second}));

const exchange = [
 [0, 2675, 2716, 'boarding', 'Наш трамвай идёт к Бирже.', 1.99, 'Проходите, у окна как раз два свободных места.'],
 [0, 2750, 2791, 'mittens', 'Посмотрите на окна.', 1.46, 'За одним из них сейчас, наверное, прячут подарки.'],
 [0, 2840, 2892, 'aunt', 'А что бы вы купили близкому человеку в подарок?'],
 [1, 2908, 2944, 'shops', 'Лавочный мост.', 1.3, 'Шестьсот лет он был деревянным.'],
 [1, 2994, 3053, 'long', 'За мостом начинается Длинная улица.', 3.06, 'Она пересекала остров от одного моста до другого.'],
 [2, 3111, 3143, 'gloves', 'Здесь можно было купить сорочку, воротничок, пару перчаток.'],
 [2, 3144, 3190, 'choice', 'Я бы выбрала перчатки.', 1.59, 'Тёплые, с подкладкой.'],
 [2, 3243, 3274, 'green', 'Вот и Зелёный мост.', 1.27, 'За ним, у самой воды, стоит Биржа.'],
 [3, 3282, 3299, 'lions', 'У лестницы главного входа сидят два льва.', 3.11, 'У каждого свой щит.'],
 [3, 3305, 3348, 'hall', 'В зале Биржи устраивали выставки и концерты.'],
 [3, 3364, 3388, 'depart', 'Конечная.', 1.29, 'А можно остаться в вагоне? Так не хочется выходить.']
].map(([stop,from,to,id,text,split,second])=>({stop,from,to,id,text,split,second}));
// The gate, square, church and north wing. Fire by distance from the
// gates so the clip follows a paused vehicle, including after a skip.
const ring=[
 [0, 0, 9, 'ring-01', 'Садитесь справа, у окна.', 2.6, 'Сегодня мы объедем замок по кругу.'],
 [0, 10, 43, 'ring-02', 'Вон там, за воротами, начинается замковый двор.'],
 [0, 60, 95, 'ring-03', 'Какой он длинный!', 1.65, 'А с чего здесь всё началось?'],
 [0, 119, 153, 'ring-04', 'С деревянной крепости.', 1.9, 'Её заложили в тысяча двести пятьдесят пятом году.'],
 [1, 182, 193, 'ring-05', 'Посмотрите, как высоко над крышами поднялся шпиль!'],
 [1, 233, 269, 'ring-06', 'На башне играли музыканты.', 2.29, 'Их было слышно по всему городу.'],
 [1, 329, 353, 'ring-07', 'А за этими окнами что было?'],
 [2, 364, 378, 'ring-08', 'Внизу была замковая церковь.', 2.32, 'Над ней — большой зал для приёмов.'],
 [2, 441, 478, 'ring-09', 'Мне бы хоть раз взглянуть оттуда на город.'],
 [3, 536, 551, 'ring-10', 'Замок строили веками.', 1.98, 'Посмотрите, как меняется кладка стен.'],
 [3, 601, 640, 'ring-11', 'А вон у той башни, на углу, можно насчитать восемь граней.'],
 [3, 694, 721, 'ring-12', 'Снова наши ворота.', 1.94, 'Останемся ещё на один круг?']
].map(([stop,from,to,id,text,split,second])=>({stop,from,to,id,text,split,second}));
// The silent ride uses measured decoded lengths (ms), including the same
// split between voices as the recordings. No MP3 is needed to read the trip.
const duration={"welcome":5487,"tower":7631,"choral":4977,"towns":6950,"island":5705,"bridge":6289,"riddle":6726,"challenge":5713,"park":6550,"close":6801,"organ":9809,"honey":4975,"wharf":5775,"home":4529,"wish":5830,"boarding":5649,"mittens":5574,"aunt":3814,"shops":3750,"long":6918,"gloves":4913,"choice":3245,"green":4070,"lions":4870,"hall":3708,"depart":4870,"ring-01":4753,"ring-02":3793,"ring-03":3644,"ring-04":5958,"ring-05":4060,"ring-06":4785,"ring-07":2716,"ring-08":5126,"ring-09":3366,"ring-10":4870,"ring-11":4495,"ring-12":3985};
const asset = path => new URL('./guide/'+path+(path.startsWith('ring-')?'?tram33':path.endsWith('.mp3')?'?duet29':''), import.meta.url).href;
function addStyle(){
 if(document.getElementById('tramGuideStyles'))return;
 const el=document.createElement('link');
 el.id='tramGuideStyles';el.rel='stylesheet';el.href=asset('style.css?impact2');
 document.head.append(el)
}

export function createGuide({msg,duck}){
 const focus=createFocus();
 let selected=0,cues=cathedral;
 let enabled=false, captions=true, paused=false, muted=false, audioOff=false;
 let ctx, activation, playing, pointer=0, lastStation, tripPaused=false;
 const clips=new Map();
 // Keep the street low after the question and when the park is revealed.
 // Use the narration clock: holding the ride must also hold the pause.
 const breath={welcome:.38,riddle:1.55,park:1.65,aunt:.95,'ring-03':.85};
 let restUntil=0,restStation;
 // Keep compressed audio only. Route selection and playback share even an
 // in-flight response; decoding uses a copy because Web Audio detaches it.
 function load(cue){
  if(clips.has(cue))return clips.get(cue);
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  const request=(window.klFetch??fetch)(asset(cue.id+'.mp3'),{signal:controller.signal,cache:'force-cache'})
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).finally(()=>clearTimeout(timer));
  clips.set(cue,request);
  if(clips.size>3)clips.delete(clips.keys().next().value);
  return request
 }
 function warmRoutes(){
  if(!window.AudioContext||document.hidden||!document.getElementById('itinerary')?.open)return;
  load(cathedral[0]);load(exchange[0]);load(ring[0])
 }
 function warmNext(){
  if(!audioOff&&!paused&&ctx&&cues[pointer])load(cues[pointer])
 }
 const caption=document.createElement('div');
 caption.id='tramCaptions';
 caption.setAttribute('role','status');
 caption.setAttribute('aria-atomic','true');
 caption.hidden=true;
 addStyle();
 document.body.append(caption);

 function show(){
  caption.hidden=!(playing?.ready && (captions||playing.silent));
  caption.replaceChildren();
  delete caption.dataset.cue;
  if(caption.hidden)return;
  const id=playing.cue.id,name=scenes[id]?.label;
  caption.dataset.cue=id;
  if(name){
   const label=document.createElement('strong');
   label.textContent=name;caption.append(label)
  }
  caption.append(playing.subtitle)
 }
 function setDuck(on){
  if(audioOff)on=false;
  if(muted===on)return;
  muted=on;
  duck(on)
 }
 function release(natural=false){
  const item=playing;
  if(!item)return;
  playing=null;
  clearTimeout(item.timer);
  if(item.source){
   item.source.onended=null;
   item.source.stop();
   item.source.disconnect()
  }
  if(item.voice){
   item.voice.onend=item.voice.onerror=null;
   if(item.started)speechSynthesis.cancel()
  }
  const rest=natural&&item.source&&!audioOff&&breath[item.cue.id];
  restUntil=rest?ctx.currentTime+rest:0;restStation=lastStation;
  if(!rest)setDuck(false);
  show()
 }
 function readSilently(item){
  if(playing!==item)return;
  item.silent=true;
  item.voice=null;
  item.time=undefined;
  item.subtitle=[item.cue.text,item.cue.second].filter(Boolean).join(' ');
  item.ready=true;
  item.remaining=Math.max(4500,item.subtitle.length*78);
  setDuck(false);
  show()
 }
 // Keep the reading and accessibility fallback on device. Never queue a
 // narration behind unrelated system speech.
 function fallback(item){
  if(audioOff)return readSilently(item);
  const synth=window.speechSynthesis;
  const ru=synth?.getVoices?.().find(v=>v.localService && /^ru\b/i.test(v.lang));
  if(!ru || !window.SpeechSynthesisUtterance || synth.speaking || synth.pending || synth.paused)return readSilently(item);
  const u=item.voice=new SpeechSynthesisUtterance(item.subtitle);
  u.lang='ru-RU';u.voice=ru;u.rate=.95;
  u.onend=()=>{if(playing===item){item.voice=null;release()}};
  u.onerror=()=>readSilently(item);
  item.ready=true;
  show();
  if(!paused)playVoice(item)
 }
 function playVoice(item){
  try{
   const synth=window.speechSynthesis;
   if(!item.started&&(synth.speaking||synth.pending||synth.paused))return readSilently(item);
   setDuck(true);
   if(item.started)synth.resume();
   else{
    item.started=true;
    item.remaining=Math.max(11000,item.subtitle.length*160);
    synth.speak(item.voice)
   }
  }catch{readSilently(item)}
 }

 async function narrate(cue){

  const item=playing={cue,subtitle:[cue.text,cue.second].filter(Boolean).join(' ')};
  if(audioOff&&duration[cue.id]){
   item.virtual=true;item.ready=true;item.time=performance.now();
   item.remaining=duration[cue.id]+120;item.subtitle=cue.text;
   show();return
  }
  if(!ctx)return fallback(item);
  const request=load(cue);
  function unavailable(){
   if(playing!==item||item.ready)return;
   if(clips.get(cue)===request)clips.delete(cue);
   fallback(item);
   warmNext()
  }
  // The deadline covers decoding as well as fetching. A late MP3 must never
  // play over the accessibility fallback or restart a superseded story.
  item.timer=setTimeout(unavailable,cue===cues[0]?8000:5000);
  try{
   const bytes=await request;
   if(playing!==item||item.ready)return;
   if(!bytes)throw Error('Missing audio');
   const buffer=await ctx.decodeAudioData(bytes.slice(0));
   // A warm clip can decode before resume() finishes after switching lines.
   if(!paused&&ctx.state!=='running')await activation;
   if(playing!==item||item.ready)return;
   clearTimeout(item.timer);
   if(!paused && ctx.state!=='running')throw Error('Audio unavailable');
   const node=ctx.createBufferSource();
   node.buffer=buffer;
   if(!audioOff)node.connect(ctx.destination);
   node.onended=()=>{if(playing===item)release(true)};
   item.start=ctx.currentTime+.12;
   node.start(item.start);
   item.source=node;
   item.ready=true;
   item.subtitle=cue.text;
   show();
   if(!paused)setDuck(true);
   warmNext()
  }catch{
   clearTimeout(item.timer);
   unavailable()
  }
 }
 function syncPause(){
  if(!enabled)return;
  const hold=tripPaused||document.hidden||!!document.querySelector('dialog[open]');
  if(hold===paused)return;
  paused=hold;
  if(playing)playing.time=undefined;
  if(ctx&&(!audioOff||playing?.source)){
   if(hold)ctx.suspend().catch(()=>{});
   else activation=ctx.resume().catch(()=>{})
  }
  if(playing?.voice){
   if(!hold)playVoice(playing);
   else if(playing.started)speechSynthesis.pause()
  }
  setDuck(!hold&&(restUntil>0||!!playing?.ready&&!playing.silent&&!playing.virtual))
  if(!hold&&playing?.ready)warmNext()
 }
 document.addEventListener('visibilitychange',()=>{syncPause();warmRoutes()});
 const itinerary=document.getElementById('itinerary');
 if(itinerary)new MutationObserver(warmRoutes).observe(itinerary,{attributes:true,attributeFilter:['open']});
 document.addEventListener('toggle',event=>{
  if(event.target.tagName==='DIALOG')syncPause()
 },true);
 document.addEventListener('close',syncPause,true);

 function enableSpeech(){
  try{
   ctx??=window.klDeparture?.take('speech')??new AudioContext();
   if(!paused)activation=ctx.resume().catch(()=>{});
  }catch{ctx=null}
 }
 function start(line=0,quiet=false,follow=true){
  if(enabled)return;
  audioOff=quiet;
  if(quiet){
   captions=true;
   document.getElementById('captions')?.setAttribute('aria-pressed','true')
  }
  selected=line;
  cues=[cathedral,exchange,ring][selected];
  if(!cues.length)return;
  enabled=true;focus.start(follow);
  pointer=0;
  paused=tripPaused=false;
  lastStation=null;
  if(!quiet)enableSpeech();
  syncPause();
  if(!quiet&&ctx&&!paused)load(cues[0])
 }
 function stop(){
  enabled=false;focus.stop();
  release();restUntil=0;setDuck(false);
  ctx?.suspend().catch(()=>{})
 }
 // Keep the playhead (and split captions) running when a rider turns off sound.
 // This never pauses unrelated system speech.
 function setMuted(off){
  if(!enabled||off===audioOff)return;
  audioOff=off;
  if(off)restUntil=0;
  else{
   // Switch on at a phrase boundary. Never join a sentence mid-syllable.
   enableSpeech();warmNext()
  }
  if(off){
   captions=true;
   document.getElementById('captions')?.setAttribute('aria-pressed','true');
   if(playing?.voice){
    playing.voice.onend=playing.voice.onerror=null;
    if(playing.started)speechSynthesis.cancel();
    readSilently(playing)
   }
  }
  if(playing?.source){
   if(off)playing.source.disconnect();
   else playing.source.connect(ctx.destination)
  }
  setDuck(!!playing?.ready&&!paused&&!playing.silent&&!playing.virtual);
  show()
 }
 function update({line,dir,stop:station,along,paused:hold,wrapped}){
  if(!enabled)return;
  if(selected===2&&line===2&&station===0&&(wrapped||lastStation===3)){
   stop();msg('Круг завершён · Трамвай продолжает путь');return
  }
  if(line!==selected || dir!==1){
   stop();
   if(line===selected && station===(selected?4:5))msg((selected?'Биржа':'Ломзе')+' · На обратном пути слушаем город');
   return
  }
  if(hold!==tripPaused){tripPaused=hold;syncPause()}
  if(paused)return;
  if(station!==lastStation){
   // Only the final cue may continue over the arrival bell. A skip
   // can leave a much earlier remark queued at either terminus.
   if(playing && (station!==(selected?4:5)||playing.cue!==cues.at(-1)))release();
   lastStation=station
  }
  if(restUntil){
   if(station===restStation&&ctx.currentTime<restUntil)return;
   restUntil=0;setDuck(false)
  }
  if(playing){
   const item=playing;
   if(item.source && item.cue.second && item.subtitle!==item.cue.second && ctx.currentTime-item.start>=item.cue.split){
    item.subtitle=item.cue.second;
    show()
   }
   if(item.virtual||item.silent||item.voice){
    const now=performance.now();
    item.remaining-=Math.min(250,now-(item.time??now));
    item.time=now;
    if(item.virtual&&item.cue.second&&item.subtitle!==item.cue.second&&
       duration[item.cue.id]-item.remaining>=item.cue.split*1000){
     item.subtitle=item.cue.second;show()
    }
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
  start,stop,update,active:()=>enabled,setMuted,busy:()=>!!playing,focus,
  view(state,ride,dt){
   const cue=cues[pointer];
   // Begin fading to black just before the spoken name when approaching a landmark.
   const anticipate=cue&&cue.stop===ride.stop&&ride.along<=cue.from&&
    cue.from-ride.along<Math.max(.15,ride.speed*.78);
   const nearby=cue&&cue.stop===ride.stop&&ride.along<=cue.from&&ride.speed>0&&
    cue.from-ride.along<ride.speed*4.8;
   const turning=ride.line===0&&ride.stop===3&&ride.elapsed<8;
   return focus.frame(state,playing?.cue,anticipate?cue:null,dt,nearby||turning)
  },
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
    <p>Трамвай следует по авторскому маршруту через город начала XX века. Остановки, зимняя ночь и реплики рассказчиков придуманы для прогулки. План улиц лежит в основе модели, облик отдельных домов приблизительный.</p>
    <p>В 1724 году Альтштадт, Лёбенихт и Кнайпхоф объединились. Кнайпхофская ратуша стала общей для трёх городов.</p>
    <ul>
     <li><a href="https://ru.wikipedia.org/wiki/Замковая_башня_(Кёнигсберг)#Хорал">Музыканты Замковой башни</a> · «Википедия»</li>
     <li><a href="https://altstadt.com/ru/loebenicht">Три города на Прегеле</a> · проект «Альтштадт»</li>
     <li><a href="https://kneiphof.ru/about/">Улицы, ратуша и рынки острова</a> · «Фотоархеология Кнайпхофа»</li>
     <li><a href="https://new.sobor-kaliningrad.ru/about/museum/">Могила Канта</a> · музей Кафедрального собора</li>
     <li><a href="https://visit-kaliningrad.ru/entertainment/sights/bridges/medovyj-most/">Медовый мост</a> · Туристический центр</li>
     <li><a href="https://kneiphof.ru/green-bridge-view-from-the-langgasse/">Магазины Длинной улицы</a> · «Фотоархеология Кнайпхофа»</li>
     <li><a href="https://kneiphof.ru/langgasse-view-of-the-green-gate/">Лавочный мост</a> · «Фотоархеология Кнайпхофа»</li>
     <li><a href="https://visit-kaliningrad.ru/entertainment/sights/gorodskie-zdaniya/zdanie-kenigsbergskoy-birzhi/">Львы и концерты в здании Биржи</a> · Туристический центр</li>
    </ul>
    <p>Изображения с Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:ID003746_B178_KneiphoefGymnasDom.jpg">Открытка B178</a> из собрания Landsmannschaft Ostpreußen e. V. находится в общественном достоянии. <a href="https://commons.wikimedia.org/wiki/File:Kant_island_in_Kaliningrad_-_2024-06-12.jpg">Фотография Александра Сигачёва</a> уменьшена для показа на сайте, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.</p>
    <p>Два синтетических голоса. Для озвучивания использована модель <a href="https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN">F5-TTS Russian v2</a> (Misha24-10, CC BY-NC 4.0).</p>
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
