import {K,X,Z,M} from './blocks.js';
export const places=[
 ['Королевский замок','Königliches Schloss',981,703.4,963,699,'У ворот Альбрехта начинается проезд во внутренний двор. Пройдите под аркой и посмотрите налево, в сторону Замковой башни.'],
 ['Замковый двор','Schlosshof',936,700,903,689,'В западном крыле над Замковой кирхой располагался Зал московитов. Его окна выходили во двор.'],
 ['Кафедральный собор','Dom zu Königsberg',920,904,934,907,'Западный фасад с двумя разными башнями обращён к улицам Кнайпхофа. За собором у воды стояли корпуса старого университета.'],
 ['Остров Канта','Kneiphof · Langgasse',807,859.86,840,795.65,'Купеческая Длинная улица пересекала остров между Зелёным и Лавочным мостами. На первых этажах домов работали магазины.'],
 ['Биржа','Börse',765,946,786,961,'Отсюда хорошо виден торец биржи. Вдоль набережной тянулись склады, к пристаням подходили речные суда.'],
 ['Замковый пруд','Schlossteich',1095,542,1076,597,'С пешеходного моста открывается длинная перспектива пруда. На юго-западе за крышами видна башня замка.'],
 ['Рыбный рынок','Oberer Fischmarkt',962,851,925,834,'Вдоль северного рукава Прегеля торговали свежей рыбой. На другом берегу, за домами Кнайпхофа, виден собор.'],
 ['Альтштадт','Altstädtischer Markt',936,775,883,750,'В Старом городе узкие поперечные улицы вели от подножия замка к рыбным рядам и мостам.'],
 ['Ратуша Кнайпхофа','Kneiphöfisches Rathaus',843,875.8,841,886,'Остров был отдельным городом со своей ратушей. В 1724 году Кнайпхоф, Альтштадт и Лёбенихт объединились.'],
 ['Штайндамм','Steindamm',833,550,858,533,'Одна из главных торговых улиц тянулась на северо-запад от замка. Рядом с ней стояла небольшая кирха.'],
 ['Новая синагога','Neue Synagoge',1031,957,1049,954,'У восточного конца Медового моста начинался остров Ломзе. Синагога стояла у самой Линденштрассе.'],
 ['Кёнигсгартен','Königsgarten',938,538,935,479,'За Замковым прудом, у Королевского сада, находились городской театр и новое здание университета.'],
 ['Альтштадтская кирха','Altstädtische Kirche',863,610,883,585,'Кирха стояла у пересечения Постштрассе и Юнкерштрассе. Её высокая башня служила ориентиром со стороны Штайндамма.']
];
export async function plan(d){
 let wasm;
 try {
  if(new URLSearchParams(location.search).get("wasm")!=="0"){
   const module=await WebAssembly.instantiate(await (await fetch("./lib/streets.wasm")).arrayBuffer());
   wasm=module.instance.exports;wasm.init()
  }
 }catch(e){wasm=null;console.warn("Проверка по JS",e)}
 document.documentElement.dataset.spatial=wasm?"Rust/WASM":"JS";
 const ctx=document.createElement('canvas').getContext('2d'),cells=new Map();
 function add(r,kind){
  if(wasm){
   const buffer=r.flatMap(a=>[a.length/2,...a]),ptr=wasm.reserve(buffer.length);
   new Float64Array(wasm.memory.buffer,ptr,buffer.length).set(buffer);wasm.insert(kind);return
  }
  const path=new Path2D();let l=Infinity,b=-Infinity,t=Infinity,h=-Infinity;
  for(let a of r){for(let j=0;j<a.length;j+=2){
   let x=a[j],y=a[j+1];l=Math.min(l,x);b=Math.max(b,x);t=Math.min(t,y);h=Math.max(h,y);
   if(j===0)path.moveTo(x,y);else path.lineTo(x,y)
  }path.closePath()}
  for(let i=l>>5;i<=b>>5;i++)for(let j=t>>5;j<=h>>5;j++){
   let k=j*100+i;if(!cells.has(k))cells.set(k,[]);cells.get(k).push([path,kind])
  }
 }
 for(let r of d.water)add(r,1);
 for(let [x,y,a,b,w,n,g] of d.bridges){
  let l=Math.hypot(a-x,b-y),u=(a-x)/l,v=(b-y)/l,k=w*.48;
  add([[x-u+v*k,y-v-u*k,a+u+v*k,b+v-u*k,a+u-v*k,b+v+u*k,x-u-v*k,y-v+u*k]],2);
  places.push([n,g,(x+a)/2,(y+b)/2,x,y,'Откройте план 1905 года в справке, чтобы сравнить расположение переправ со старой картой.'])
 }
 for(let a of d.lots)add([a.slice(1)],3);
 for(let a of d.walls)add(a,3);
 function cell(x,z){
  const [u,v]=M(x,z);if(wasm)return wasm.query(u,v);if(u<15||u>1886||v<28||v>1505)return 4;
  let c=0;for(let [p,k] of cells.get((v>>5)*100+(u>>5))||[])if(ctx.isPointInPath(p,u,v,'evenodd'))c=k;
  return c
 }
 let props=[],crossing;
 function setCrossings(check){crossing=check}
 function decorations(items){props=items}
 function valid(x,z,mode='walk',pad=mode==='boat'?1.06:.34){
  if(mode==='fly')return cell(x,z)!==4;
  if(crossing?.(x,z,pad,mode==='boat'))return false;
  if(mode!=='boat')for(const [u,v,r] of props)if((x-u)**2+(z-v)**2<(r+pad)**2)return false;
  for(let [a,b] of [[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]]){
   const f=cell(x+a,z+b);
   if(mode==='boat'?f!==1&&f!==2:f!==0&&f!==2)return false;
   if(!pad)break
  }
  return true
 }
 function nearest(x,z,mode='walk',max=85){
  if(valid(x,z,mode))return [x,z];
  for(let r=1;r<max;r*=1.23)for(let i=0;i<48;i++){
   let xx=x+r*Math.cos(i*Math.PI/24),zz=z+r*Math.sin(i*Math.PI/24);
   if(valid(xx,zz,mode))return [xx,zz]
  }
  return null
 }
 const streets=d.streets.map(([n,x,z])=>[n,'Улица на плане 1905 года',x,z,x+4,z-8]);
 const entries=[...places,...streets];
 const paths=arr=>{const p=new Path2D();for(let poly of arr)for(let a of poly){p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);p.closePath()}return p};
 const water=paths(d.water),blocks=paths(d.blocks),sites=paths(d.sites),parks=paths(d.parks);
 function draw(c,cx,cy,scale,x,z,yaw,mini=false,selected=0){
  let g=c.getContext('2d'),W=c.width,H=c.height;g.save();g.fillStyle='#efe4c8';g.fillRect(0,0,W,H);
  g.translate(W/2,H/2);g.scale(scale,scale);g.translate(-cx,-cy);g.lineJoin='round';
  for(let [p,f,s] of [[parks,'#bbc29c'],[water,'#82adb9','#618e99'],[blocks,'#c6af8a','#aa9679'],[sites,'#a46b4b','#845538']]){
   g.fillStyle=f;g.fill(p,'evenodd');if(s){g.lineWidth=.55;g.strokeStyle=s;g.stroke(p)}
  }
  for(let [x,y,a,b,w] of d.bridges){
   g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle='#856747';g.lineWidth=w;g.stroke();g.strokeStyle='#f6e8ca';g.lineWidth=w*.72;g.stroke()
  }
  if(mini==='base'){g.restore();return}
  if(this.route?.length){
   g.beginPath();
   for(let [a,b] of this.route)g.lineTo(a,b);
   g.lineWidth=(mini?5:6)/scale;g.strokeStyle='#a53a24';g.lineCap='round';g.stroke()
  }
  if(!mini){
   g.font='600 '+(20/scale)+'px Golos, sans-serif';g.textAlign='center';
   for(let [n,a,b] of [['Штайндамм',688,419],['Альтштадт',876,750],['Кнайпхоф',874,915],['Ломзе',1127,985],['Лёбенихт',1176,781],['Форштадт',798,1120],['Россгартен',1353,477],['Хаберберг',695,1378],['Трагхайм',962,332],['Лаак',578,607]]){
    g.strokeStyle='#f4e9d4';g.lineWidth=5/scale;g.strokeText(n,a,b);g.fillStyle='#524534';g.fillText(n,a,b)
   }
  }
  for(let i=0;i<places.length;i++){
   let [n,,a,b]=places[i];
   if(i>=13&&i<20&&!mini){
    const done=this.visited&(1<<(i-13));
    g.fillStyle=done?'#2a6555':'#9f4c27';g.strokeStyle='#fffae8';g.lineWidth=2/scale;
    g.beginPath();g.arc(a,b,13/scale,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#fffae8';g.font='600 '+(17/scale)+'px Golos, sans-serif';g.fillText(done?'✓':'?',a,b+5.9/scale);
    continue
   }
   if(i>12&&scale<1.6&&!mini)continue;
   g.fillStyle=i===selected?'#ca532f':'#24494a';g.strokeStyle='#fffae8';g.lineWidth=(mini?3:2)/scale;
   g.beginPath();g.arc(a,b,(mini?6:i===selected?13:8)/scale,0,Math.PI*2);g.fill();g.stroke()
  }
  g.translate(x,z);g.scale(1/scale,1/scale);g.rotate(yaw);
  g.beginPath();g.moveTo(0,-24);g.lineTo(15,14);g.lineTo(0,8);g.lineTo(-15,14);g.closePath();g.fillStyle='#c04e2d';g.lineWidth=4;g.strokeStyle='#fff9e6';g.stroke();g.fill();g.restore()
 }
 return {cell,valid,nearest,draw,entries,decorations,setCrossings}
}
