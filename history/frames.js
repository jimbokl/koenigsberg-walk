import * as T from 'three';
import {X,Z} from '../blocks.js';
import {merchantMounts} from './altstadt.js';
import {mounts} from '../island/model.js';

const names={schmiede:'Кузнечный мост',hohe:'Высокий мост','alt-rathaus':'Ратуша Альтштадта','altstadt-3':'Ланггассе, 29','altstadt-4':'Дома на рынке',bank:'Банк у Зелёного моста',langgasse:'Вид Длинной улицы',rathaus:'Ратуша Кнайпхофа',
 cathedral:'Кафедральный собор',albertina:'Старый университет',exchange:'Биржа',synagogue:'Новая синагога',
 'castle-gate':'Ворота Альбрехта','castle-yard':'Замковый двор'};

// A single opaque draw, including the edge of the wooden frame. Keep the
// complete archive image inside the mat, even for vertical photographs.
function mount(image,label){
 const c=document.createElement('canvas'),g=c.getContext('2d');
 c.width=512;c.height=384;
 const border=(p,color)=>{g.fillStyle=color;g.fillRect(p,p,512-2*p,384-2*p)};
 border(0,'#342219');border(5,'#c59550');border(8,'#704328');border(14,'#482a1d');
 border(18,'#e6b96b');border(21,'#79522e');border(24,'#eddfc2');
 const s=Math.min(444/image.width,276/image.height),w=image.width*s,h=image.height*s;
 g.fillStyle='#504435';g.fillRect(255-w/2,170-h/2,w+2,h+2);
 g.drawImage(image,256-w/2,171-h/2,w,h);
 g.fillStyle='#362b21';g.font='400 27px Koenigsberg, Georgia';g.textAlign='center';
 g.fillText(label,237,345,376);
 g.strokeStyle='#65401c';g.lineWidth=3.5;g.beginPath();g.arc(443,333,10,0,Math.PI*2);
 g.moveTo(450,340);g.lineTo(460,350);g.moveTo(438,333);g.lineTo(448,333);g.moveTo(443,328);g.lineTo(443,338);g.stroke();
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 return texture
}

// Actual wall planes of the two bridge houses and the town hall.
function landing(u,v,a,b,along,across,h,width){
 const th=Math.atan2(b-v,a-u),c=Math.cos(th),s=Math.sin(th);
 return [X(u)+along*c-across*s,h,Z(v)+along*s+across*c,-s,c,width]
}
export function createFrames({scene,camera,canvas,nav}){
 const poses={...mounts,...merchantMounts,
  schmiede:landing(928.3,831.7,910.483,840.038,-3.1,-7.68,2.4,1.96),
  hohe:landing(1087.8,1302.6,1074.6,1336.1,2.1,-8.59,2.41,1.65),
  'alt-rathaus':landing(928.17,780.435,926.13,784.75,-3.69,.795,1.69,1.47),
  'castle-gate':[60.2597,2.12,-160.05718,.97344,.22895],
  'castle-yard':[-99.32002,1.95,-170.06823,.9294,.36906],
  exchange:[-404.8493,1.66,464.494,-.949235,-.314567],
  synagogue:[243.2951,1.66,467.2635,-.991562,.129634]
 };
 const boxes=[],byKey=new Map(),ray=new T.Raycaster(),ndc=new T.Vector2();
 for(const [key,[x,y,z,nx,nz,width=2.2]] of Object.entries(poses)){
  const g=new T.BoxGeometry(width,width*.75,.132);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)if(i<16||i>=20)uv.setXY(i,.005,.005);
  g.clearGroups();
  const o=new T.Mesh(g,new T.MeshBasicMaterial({toneMapped:false}));
  o.name='Фотография · '+names[key];o.position.set(x,y,z);o.rotation.y=Math.atan2(nx,nz);
  o.visible=false;o.userData={key,nx,nz};
  boxes.push(o);byKey.set(key,o);scene.add(o)
 }
 function load(o){
  const img=new Image(),{key}=o.userData;
  o.userData.loading=true;
  img.onload=()=>{
   o.material.map=mount(img,names[key]);o.material.needsUpdate=true
  };
  img.onerror=()=>{o.userData.retry=performance.now()+30000};
  img.src='history/small/'+key+'.jpg'
 }
 function update(state,on){
  let any=false;
  for(const o of boxes){
   const {x,z}=o.position,dx=state.x-x,dz=state.z-z,d=o.userData;
   const near=on&&dx*dx+dz*dz<85*85&&dx*d.nx+dz*d.nz>0;
   if(near&&!o.material.map&&(!d.loading||performance.now()>=d.retry))load(o);
   o.visible=near&&!!o.material.map;
   any||=o.visible
  }
  if(!any&&canvas.style.cursor)canvas.style.cursor=''
 }
 function pick(x,y){
  if(!boxes.some(o=>o.visible))return;
  const r=canvas.getBoundingClientRect();
  ndc.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);
  ray.setFromCamera(ndc,camera);
  for(const o of boxes){
   if(!o.visible)continue;
   const hit=ray.intersectObject(o,false)[0];
   if(!hit||hit.distance>56)continue;
   const {origin,direction}=ray.ray;
   // The plan includes buttresses. The building carrying the frame can
   // start up to 1.5 m before its rendered surface (west front of the Dom).
   const facing=-(direction.x*o.userData.nx+direction.z*o.userData.nz);
   if(facing<=0)continue;
   const limit=hit.distance-Math.min(5,1.67/facing);
   for(let s=.38;s<limit;s+=.35)
    if(nav.cell(origin.x+direction.x*s,origin.z+direction.z*s)===3)return;
   return o.userData.key
  }
 }
 function pose(key){
  const o=byKey.get(key);
  if(!o)return;
  const {x,y,z}=o.position,{nx,nz}=o.userData;
  for(const dist of [5.1,4.4,3.8,5.8,3.35]){
   const u=x+nx*dist,v=z+nz*dist;
   if(nav.valid(u,v))return {x:u,z:v,yaw:Math.atan2(-nx,nz),pitch:Math.atan2(y-1.82,dist),title:names[key]}
  }
 }
 return {pose,pick,update,has:key=>byKey.has(key)}
}
