// The book is a supplement to the route map. Load it only when the map opens.
import {views} from './stops.js?impact1';
import {addresses} from './addresses.js?impact1';
const kind={place:'Ориентир',district:'Район',water:'Водоём',bridge:'Мост',address:'Адрес',street:'Улица'};
const byId=new Map(addresses.map(r=>[r.id,r]));
const houseCount=addresses.filter(r=>r.number).length;
const standard=s=>s.toLowerCase()
 .replace(/пр[. -]*т(?=\s|[.,]|$)|просп\./g,'проспект').replace(/наб\./g,'набережная').replace(/ё/g,'е').replace(/ß/g,'ss')
 .replace(/ä|ae/g,'a').replace(/ö|oe/g,'o').replace(/ü|ue/g,'u')
 .replace(/str\.(?=\s|$)|str\b/g,'strasse')
 .normalize('NFD').replace(/и\u0306/g,'й').replace(/[\u0300-\u036f]/g,'')
 .replace(/[^a-zа-я0-9]+/g,' ').replace(/(^| )(?:ул|улица|пл|пер|переулок|д|дом|номер|haus|nr)(?= |$)/g,' ').trim().replace(/\s+/g,' ');
const compact=s=>standard(s).replaceAll(' ','');
const title=r=>r.street+(r.number?' '+r.number.replace(/-/g,'–'):'')||r.aliases[0]||'';
const present=addresses.filter(r=>r.modern);
const short=s=>compact(s).replace(/проспект|площадь|набережная|переулок/g,'');
const index=addresses.map(r=>{
 const parent=byId.get(r.streetId);
 const label=r.modern?.name||'';
 const fields=[r.label,r.street,...r.aliases,label].map(compact).filter(Boolean);
 // The printed label can include the landmark and the street address.
 const today=[...new Set([label,...label.split('·')])].map(part=>parse(part));
 const names=parent?[parent.street,...parent.aliases].map(compact):[];
 return {r,fields,names,today}
});
function parse(s){
 const m=/^(.+?)[\s,№]+(?:(?:дом|д\.?|№|nr\.?|haus)\s*)?([0-9]+[a-zа-я]?(?:\s*[-–—/]\s*[0-9]+[a-zа-я]?)?)\s*$/i.exec(s.trim());
 if(!m)return {q:standard(s)};
 const n=m[2].toLowerCase().replace(/\s/g,'').replace(/[–—]/g,'-').replace(/а/g,'a').replace(/б/g,'b');
 return {q:standard(m[1]),n}
}
export function findAddresses(s,onlyHouses=false,onlyModern=false){
 const {q,n}=parse(s),key=q.replaceAll(' ',''),terms=q.split(' ');
 const matches=[];
 if(!key&&n)return {items:[],number:n};
 for(const {r,fields,names,today} of index){
  if(onlyModern&&!r.modern)continue;
  if(onlyHouses&&!r.number)continue;
  if(n){
   // Never attach a present-day house number to the old street name.
   const modern=today.some(v=>v.n===n&&(compact(v.q)===key||
     (short(v.q)===key&&key.length>=4)||(key==='канта'&&compact(v.q)==='иканта')));
   if(modern){matches.push({r,score:0});continue}
   if(!r.number||r.number.toLowerCase()!==n)continue;
   const exact=names.includes(key);
   const abbreviated=['langgasse','ланггассе'].includes(key)&&names.some(name=>name.endsWith(key));
   if(!exact&&!abbreviated)continue;
   matches.push({r,score:exact?0:1});continue
  }
  if(key&&!fields.some(x=>x.includes(key))&&!terms.every(w=>fields.some(v=>v.includes(w))))continue;
  const score=!key?0:fields.includes(key)?0:fields.some(v=>v.startsWith(key))?1:2;
  matches.push({r,score})
 }
 matches.sort((a,b)=>a.score-b.score||Number(!!b.r.number)-Number(!!a.r.number));
 return {items:matches.map(m=>m.r),number:n}
}
const el=(tag,text,cls)=>{
 const n=document.createElement(tag);if(cls)n.className=cls;
 if(text)n.textContent=text;return n
};
function btn(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
function link(text,href){
 const a=el('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a
}
export function addressBook({dialog,input,list,photos,filter}){
 const toggle=document.getElementById('bookToggle'),hint=document.getElementById('mapHint');
 const baseHint=hint.textContent,basePrompt=input.placeholder;
 let book=false,houses=false,modern=false,card=null,lastQuery='',scroll=0;
 const route=['bridge2','bridge3','B11','D52','s58','s35-1'].map(id=>byId.get(id)).filter(r=>r?.modern);
 let step=-1;
 const point=(r,go=false)=>dialog.dispatchEvent(new CustomEvent('kl:address',{detail:{r,go,stops:step>=0?route:null,select:tour}}));
 function mode(value){
  book=value;card=null;houses=false;modern=false;step=-1;
  dialog.querySelector('#mapTitle').textContent=value?'Адресная книга':'Карта города';
  toggle.setAttribute('aria-pressed',String(value));
  toggle.textContent=value?'Карта города':'Справочник';
  input.placeholder=value?'Улица, лавка, адрес…':basePrompt;
  dialog.classList.toggle('klBook',value);
  hint.textContent=baseHint
 }
 function finish(){
  mode(false);lastQuery='';point(null);
 }
 function back(){
  step=-1;card=null;hint.textContent=baseHint;dialog.querySelector('#mapTitle').textContent=book?'Адресная книга':'Карта города';point(null);
  input.value=lastQuery;filter();list.scrollTop=scroll;
  input.focus({preventScroll:true})
 }
 function tour(i=0){
  if(!route[i]){back();return}
  step=i;dialog.querySelector('#mapTitle').textContent='Шесть снимков';display(route[i])
 }
 function display(r){
  if(!card){lastQuery=input.value;scroll=list.scrollTop}
  card=r;point(r);
  const approx=r.precision==='street',view=r.precision==='view';
  hint.textContent=step>=0?'Выберите номер снимка':approx?'Показана улица, границы дома неизвестны':view?'Место съёмки · приблизительно':r.kind==='street'?'Улица на плане 1905 года':'Ориентир на плане 1905 года';
  const page=el('article',null,'klBookPage');
  const top=btn('← К результатам',back,'klIndexBack');
  const headline=el('h3',r.label);headline.tabIndex=-1;
  if(step>=0){
   const controls=el('div',null,'klRouteNav');
   const prev=btn('←',()=>step?tour(step-1):back());
   prev.setAttribute('aria-label',step?'Предыдущая точка':'К результатам');
   const count=btn((step+1)+' из '+route.length,back);count.setAttribute('aria-label','В справочник · фото '+(step+1)+' из '+route.length);
   controls.append(prev,count,btn(step===route.length-1?'Готово':'Далее →',()=>tour(step+1)));
   page.append(controls)
  }else page.append(top);
  page.append(headline,el('div',title(r),'klBookName'));
  if(r.modern){
   const now=el('aside',null,'klToday');
   now.append(el('strong','Калининград'),el('div',r.modern.name),el('p',r.modern.note),link('Источник сопоставления ↗',r.modern.source));
   page.append(now)
  }
  if(step>=0&&r.photo){
   const picture=btn(null,()=>photos.open(r.photo),'klStopPhoto');
   const image=el('img');image.alt='Открыть архивный снимок · '+r.label;
   image.src='history/small/'+r.photo+'.jpg';image.onerror=()=>picture.remove();
   picture.append(image);
   const credit=el('div',null,'klCredit');
   const [date,author,source,license,licenseUrl]=views[r.id];
   credit.append(date+' · '+author+' · ',link('Снимок',source),' · ',link(license,licenseUrl));
   page.querySelector('.klToday').before(picture,credit)
  }
  const description=approx?'Номер указан в архиве. На плане показана улица. Где именно стоял дом, пока неизвестно.':view?'Сохранилась фотография. На карте отмечен примерный ракурс.':'Подпись на плане 1905 года. Границы и застройка в 3D приблизительные.';
  const actions=el('div',null,'klBookActions');
  if(r.photo)actions.append(btn('Архивное фото',()=>photos.open(r.photo)));
  if(!['district','water'].includes(r.kind))actions.append(btn(approx||r.kind==='street'?'К улице в 3D':'К месту в 3D',()=>point(r,true)));
  const source=link(r.source.startsWith('/')?'Фрагмент плана ↗':'Источник ↗',r.source);
  const share=btn('Ссылка',async()=>{
   const url=new URL('./',location.href);url.search='';url.hash='address='+r.id;
   try{await navigator.clipboard.writeText(url.href);share.textContent='Скопировано'}
   catch{
    const box=el('input');box.value=url.href;box.readOnly=true;box.setAttribute('aria-label','Ссылка на место');
    share.replaceWith(box);box.select()
   }
  });
  const links=el('div',null,'klBookLinks');
  links.append(source,share,link('Уточнить ↗','feedback/#address='+r.id));
  page.append(actions,el('p',description),links);
  if(step>=0){
   links.append(link('Листать без 3D ↗','book/#stop-'+(step+1)));
   page.append(btn('← В справочник',back,'klIndexBack'))
  }
  const parent=r.streetId||r.id;
  const neighbors=addresses.filter(x=>x.streetId===parent&&x.id!==r.id);
  if(step<0&&neighbors.length){
   page.append(el('h4','На этой улице'));
   for(const other of neighbors)page.append(row(other))
  }
  list.replaceChildren(page);list.scrollTop=0;headline.focus({preventScroll:true})
 }
 function row(r){
  const button=btn(r.label,()=>display(r),'klBookHit');
  button.dataset.address=r.id;
  const details=title(r);
  if(details&&details!==r.label)button.append(el('span',details));
  if(r.modern)button.append(el('span','Сейчас · '+r.modern.name,'klNowName'));
  let tag=r.photo?'Есть снимок':r.precision==='street'?'Адрес по архиву · До улицы':kind[r.kind]+' · План 1905 года';
  button.append(el('span',tag,'wh-level'));
  return button
 }
 function refresh(search){
  const s=input.value.trim();
  if(card){step=-1;card=null;point(null);hint.textContent=baseHint}
  if(!book&&(!s||s.length<3||search.site||search.commands.length))return;
  if(!book&&/^(калининград|сегодня|современный калининград)$/i.test(s)){
   list.replaceChildren(btn('От Деревянного моста к Бирже →',()=>{
    mode(true);modern=true;input.value='';filter();tour()
   }));return
  }
  const {items,number}=findAddresses(s,houses,modern);
  if(!book){
   if(!items.length)return;
   if(number)list.replaceChildren(...items.map(row));
   else{
    const existing=new Set(Array.from(list.querySelectorAll('button'),b=>compact(b.firstChild?.textContent||'')));
    const more=items.filter(r=>!existing.has(compact(r.label))&&!existing.has(compact(title(r))));
    if(!more.length)return;
    const empty=!list.querySelector('button');
    if(empty)list.replaceChildren();
    const group=document.createDocumentFragment();
    const label=btn('В справочнике · '+items.length+' →',()=>{mode(true);filter()},'klBookMore');
    group.append(label,...more.slice(0,6).map(row));
    if(empty||list.childElementCount<=4)list.append(group);
    else list.children[2].after(group)
   }
   return
  }
  const filters=el('div',null,'klFilters');
  const change=i=>{
   houses=i===1;modern=i===2;filter();
   list.querySelectorAll('.klFilters button')[i]?.focus({preventScroll:true})
  };
  ['Все','Дома','Сегодня'].forEach((label,i)=>{
   const tab=btn(label,()=>change(i));
   tab.setAttribute('aria-pressed',String([!houses&&!modern,houses,modern][i]));
   filters.append(tab)
  });
  const count=el('span',String(items.length));count.setAttribute('aria-live','polite');filters.append(count);
  list.replaceChildren(filters);
  if(!s&&!houses){
   const lead=el('div',null,'klBookLead');
   lead.append(el('h3',modern?'Калининград сегодня':'Город по адресам'),el('p',modern?'У '+present.length+' мест есть современные ориентиры. На плане показан старый город.':'В книге '+houseCount+' архивных адресов. Ищите на русском или немецком, например «Кантер» или «Ленинский проспект, 83».'));
   if(route.length)lead.append(btn('От Деревянного моста к Бирже →',()=>tour(),'klWalkNow'));
   list.append(lead)
  }
  if(!items.length)list.append(el('p',number?'Такого номера в справочнике пока нет. Попробуйте название улицы.':'Совпадений нет. Попробуйте часть названия.'));
  const credit=el('div',null,'klBookCredit');
  credit.append(link('План 1905 года · Furfur','https://commons.wikimedia.org/wiki/File:K%C3%B6nigsberg_Stadtplan_1905.svg'),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
  const ordered=s?items:[...items].sort((a,b)=>a.label.localeCompare(b.label,'ru'));
  if(!s&&!houses)list.append(credit);
  list.append(...ordered.map(row));
  if(s||houses)list.append(credit)
 }
 function open(){
  const m=/^#address=([a-z0-9_-]+)$/i.exec(location.hash);
  const trail=location.hash==='#kaliningrad'||dialog.dataset.now==='yes';
  delete dialog.dataset.now;
  if(!trail&&location.hash!=='#book'&&!m)return;
  mode(true);modern=trail;filter();
  if(modern)tour();
  if(m){
   const r=byId.get(m[1]);
   if(r)display(r);else list.prepend(el('p','Эту запись не нашли. Выберите другую из справочника.'))
  }
 }
 function toggleMode(){mode(!book);point(null);filter();input.focus({preventScroll:true})}
 toggle.onclick=toggleMode;toggle.disabled=false;
 // Keep the card, scroll position and route beneath its photo. A jump to 3D
 // leaves both panels. Browser Back can close the map first.
 const album=document.getElementById('album');
 const leave=e=>{if(dialog.open&&e.target.closest('#albumFly,#albumVisit,#albumWide'))dialog.close()};
 const collapse=e=>{if(e.newState==='closed'&&album?.open)album.close()};
 album?.addEventListener('click',leave);
 dialog.addEventListener('beforetoggle',collapse);
 const close=()=>{if(!dialog.open){delete dialog.dataset.now;finish()}};
 dialog.addEventListener('close',close);
 return {refresh,open,dispose(){
  album?.removeEventListener('click',leave);dialog.removeEventListener('beforetoggle',collapse);
  dialog.removeEventListener('close',close);toggle.onclick=null
 }}
}
