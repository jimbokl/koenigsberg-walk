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

export function createTicket({world,state,msg,tours,enter,slug,music,setSky,director,stopGuide}){
 let desk,loading,request=0;
 const api={world,state,msg,tours,enter,slug,music,setSky,director,stopGuide};
 async function show(gift,hash){
  const id=++request;
  try{
   loading??=import('./ticket/desk.js').then(m=>m.createDesk(api,{url,clean}));
   desk=await loading;
   if(id===request&&hash===location.hash)desk.show(gift)
  }catch{
   loading=null;
   if(id===request)msg('Не удалось открыть билет. Попробуйте ещё раз.')
  }
 }
 return {
  open(){return show(null,location.hash)},
  restore(hash=location.hash){
   const gift=decode(hash);
   if(!gift)return false;
   show(gift,location.hash);return true
  },
  update(dt){desk?.update(dt)}
 }
}
