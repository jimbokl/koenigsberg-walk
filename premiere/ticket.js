// The router can decide synchronously. Defer the dialog, fonts, art and QR
// encoder until a person asks for a ticket or follows a valid invitation.
const clean=(s,limit)=>s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u2028-\u202e\u2066-\u2069\ufeff]/g,' ')
 .replace(/\s+/g,' ').trim().slice(0,limit).replace(/[\ud800-\udfff]/gu,'').trimEnd();
const encode=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)))
 .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

function url({number,line,start,name,wish}){
 // Never inherit ?card=, debug flags or a fragment from another trip.
 const payload=encode(JSON.stringify([1,number,line,start,clean(name),clean(wish)]));
 return new URL(location.pathname,location.origin).href+'#ticket='+payload
}

function decode(hash){
 if(typeof hash!=='string'||hash.length>820||!/^#?ticket=[A-Za-z0-9_-]+$/.test(hash))return;
 try{
  const payload=hash.slice(hash.indexOf('=')+1);
  const bytes=Uint8Array.from(atob(payload.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const fields=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!Array.isArray(fields)||fields.length!==6)return;
  const [v,number,line,start,name,wish]=fields;
  if(v!==1||!Number.isInteger(number)||number<0||number>999999||
     (line!==0&&line!==1)||!Number.isInteger(start)||
     (start!==0&&(start<1704067200||start>4102444799))||
     typeof name!=='string'||name.length>28||typeof wish!=='string'||wish.length>84||
     name!==clean(name)||wish!==clean(wish)||
     encode(JSON.stringify(fields))!==payload)return;
  return {number,line,start,name,wish}
 }catch{return}
}

// The early page and the scene use one desk. A late attachment must not
// reset a draft or punch the same ticket twice.
const api={};
let desk,loading,request=0;
async function show(gift,hash,invalid=false){
 const id=++request;
 try{
  loading??=import('./ticket/desk.js').then(m=>m.createDesk(api,{url,clean}));
  desk=await loading;
  if(id===request&&hash===location.hash){
   desk.attach();
   if(!desk.visible(hash))desk.show(gift,invalid);
   document.getElementById('kt-early')?.remove()
  }
 }catch{
  loading=null;
  if(id===request)api.msg?.('Не удалось открыть билет. Попробуйте ещё раз.')
 }
}

export function earlyTicket(hash){
 if(api.world||desk?.visible(hash))return;
 const gift=decode(hash),invalid=hash!=='#ticket'&&!gift;
 // Even the short wait for engraving, type and the QR encoder is optional.
 document.getElementById('kt-early')?.remove();
 const card=document.createElement('section');
 card.id='kt-early';card.lang='ru';
 card.style.cssText='position:fixed;inset:0;display:grid;place-items:center;overflow:auto;z-index:10001;background:#11332f;color:#163833;padding:1rem';
 const sheet=document.createElement('div');
 sheet.style.cssText='padding:2rem 1.6rem;max-width:24rem;background:#fff0cd;outline:3px double #935738;outline-offset:-10px;text-align:center;font:20px/1.4 Koenigsberg,Georgia,serif;overflow-wrap:anywhere';
 const title=document.createElement('h2'),note=document.createElement('p'),close=document.createElement('button');
 title.textContent=gift?(gift.name?gift.name+', этот билет для вас':'Для вас оставили место у окна'):invalid?'Ссылка на билет неполная':'Подарить место у окна';
 note.textContent=gift?.wish||(invalid?'Попросите прислать полную ссылку или картинку.':'Зимний Кёнигсберг');
 close.type='button';close.textContent='К городу';close.style.cssText='margin-top:16px;padding:8px 18px;font:16px Golos,sans-serif;border:1px solid currentColor;border-radius:20px';
 close.onclick=()=>{location.hash='island'};
 sheet.append('Трамвай № 27',title,note,close);card.append(sheet);document.body.append(card);
 addEventListener('hashchange',()=>card.remove(),{once:true});
 show(gift,hash,invalid)
}

export function createTicket(args){
 Object.assign(api,args);
 return {
  open(){return show(null,location.hash)},
  restore(hash=location.hash){
   const gift=decode(hash);
   if(!gift&&(hash!==location.hash||!hash.startsWith('#ticket=')))return false;
   show(gift,location.hash,!gift);return true
  },
  update(dt){desk?.update(dt)}
 }
}
