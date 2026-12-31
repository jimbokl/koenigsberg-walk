// Public places and controls are searched locally. The map contains street
// labels, not a complete address register. Only the two documented addresses
// below may be returned in response to a request for a house number.
const stops=[
 ['boarding','Трамвай № 27','Выбрать линию и остановку',/^(трамва[ий](?: 27)?|трам|вагон(?: 27)?|маршрут(?:ы| 27)?|линии|остановки|27|tram(?: 27)?)$/],
 ['evening','На весь вечер','Поездка или полёт с музыкой',/^(ночь|вечер|ночной рейс|музыка|на весь вечер|плейлист|night)$/],
 ['deskFlight','Ночной полёт','Над крышами и Прегелем',/^(полет|пролет|ночной полет|крыши|с высоты|дрон|fpv)$/],
 ['event','Новогодняя полночь','Салют, колокола и повтор',/^(салют|фейерверк|огни|новый год|полночь|куранты|новогодняя ночь|2027)$/],
 ['giveTrip','Подарить место у окна','Билет с пожеланием',/^(билет|билеты|подарок|подарить|подарить билет|место у окна|ticket)$/],
 ['deskPhotos','Фотоархив','Снимки и сравнения с 3D',/^(снимки|история|фото|фотографии|фотоархив|архив)$/],
 ['thenNow','Тогда и сейчас','Две эпохи острова',/^(тогда и сейчас|две эпохи|сравнить|сравнение)$/],
 ['era','Вернуть город','От парка к улицам Кнайпхофа',/^(вернуть город|исчезнувший город|парк|эпохи)$/],
 ['dawn','Первый трамвай года','Рассвет на острове',/^(рассвет|первое утро|утро|первое января|1 января)$/],
 ['glass','Рисовать на стекле','Окно трамвая',/^(стекло|рисовать|рисунок|окно)$/],
 ['deskFpv','Фильм о замке','Семь глав · 80 МБ',/^(замок внутри|янтарная комната|залы замка|фильм|кино)$/]
];
const houses=[
 {street:/^(?:(?:altstadtische|альтштадтская) )?(?:langgasse|ланггассе|ланггасэ|типография)$/,number:/^29$/,site:'altstadt-3'},
 {street:/^(?:altstadt(?:ischer)? markt|альтштадтск(?:ая|ий) (?:рынок|(?:рыночная )?площадь)|(?:рынок|(?:рыночная )?площадь) альтштадта)$/,number:/^(?:13|14|15|13 15)$/,site:'altstadt-4'}
];
export function lookup(value,dialog){
 const cleaned=value.replace(/(^| )(?:ул|улица|пл|пер|переулок|д|дом|номер|haus|nr)(?= |$)/g,' ').replace(/\s+/g,' ').trim();
 const text=cleaned||value;
 const commands=[];
 for(const [id,title,caption,match] of stops){
  if(!match.test(text))continue;
  const control=document.getElementById(id)||document.querySelector('[data-trip="'+id+'"]');
  if(!control||control.hidden||control.disabled)continue;
  const b=document.createElement('button'),sub=document.createElement('span');
  b.type='button';b.dataset.action=id;sub.textContent=caption;
  b.append(title,sub);
  b.onclick=()=>{dialog.close();control.click()};
  commands.push(b)
 }
 const numbered=/^(.+?) (\d+(?: \d+)?)$/.exec(text);
 if(numbered&&!commands.length){
  const [,street,n]=numbered;
  const exact=houses.find(x=>x.street.test(street)&&x.number.test(n));
  if(exact)return {text,site:exact.site,commands};
  return {text:street,unknown:true,commands}
 }
 return {text,commands}
}
export function keyboard(input,list){
 let active=-1,serial=0;
 const clear=()=>{active=-1;for(const b of list.querySelectorAll('[data-pointed]'))delete b.dataset.pointed;input.removeAttribute('aria-activedescendant')};
 const key=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'&&active>=0){
   const b=list.querySelector('button[data-pointed]');
   if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}
   return
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  const rows=list.querySelectorAll(':scope > button:not(.klBookMore),.klBookPage .klBookActions button');
  if(!rows.length)return;
  e.preventDefault();
  if(rows[active])delete rows[active].dataset.pointed;
  active=active<0?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;
  const b=rows[active];b.dataset.pointed='1';
  if(!b.id)b.id='klCandidate-'+(++serial);
  input.setAttribute('aria-activedescendant',b.id);
  b.scrollIntoView({block:'nearest'})
 };
 input.setAttribute('aria-controls',list.id);
 input.addEventListener('keydown',key,true);input.addEventListener('input',clear);
 // A card replaces the result nodes. Never retain a pointer to a detached
 // candidate after returning to the results, even when the query is unchanged.
 input.addEventListener('blur',clear);
 const open=()=>{clear();for(const b of list.querySelectorAll('[data-pointed]'))delete b.dataset.pointed};
 input.closest('dialog').addEventListener('close',open);
 return ()=>{input.removeEventListener('keydown',key,true);input.removeEventListener('input',clear);input.removeEventListener('blur',clear);input.closest('dialog').removeEventListener('close',open)}
}
