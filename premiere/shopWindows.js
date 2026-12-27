// Window plays. The original emissive facade stays in place at distance.
// Two bays per shop, no real lights or offscreen renders. Everything in the
// glass, including reflected highlights, shares a single sorted strip of quads.
import * as T from 'three';
import {tiles,url} from './shopArt.js';
import {pavement} from './shopPeople.js';

const {sin,cos,min,max,abs,PI}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ice=0xe6e1d5,frame=0x291e23,gilt=0xedb568,white=0xffffff,paleSteam=0xfff0d7;
const A=0xffac54,B=0xffcd74,C=0xff9358,D=0xffe6ad;

// Left and right vignettes are composed separately. Names are fictional trades,
// never addresses. The first twelve keys follow the existing facade palette.
const repertoire={
 1: [B,'library','lamp book quill','studio','portrait globe lamp'],
 2: [A,'salon','lady coffee guest','dining','porcelain samovar coffee'],
 3: [C,'salon','parcel pie coffee','fire','pie parcel pie'],
 5: [C,'dining','wine candle guest','salon','guest wine lady'],
 6: [B,'clockwork','mantel candle tall','salon','mantel tall lantern'],
 7: [D,'shelves','jar mortar jar','window','mortar jar lantern'],
 9: [D,'greenhouse','flowers fir flowers','window','fir flowers wreath'],
 10:[A,'atelier','silk rose hats','studio','rose silk rose'],
 11:[B,'atelier','top hats parcel','studio','hats portrait top'],
 13:[A,'fire','basket loaves loaves','salon','loaves basket parcel'],
 14:[C,'dining','guest beer candle','salon','beer wine guest'],
 15:[D,'window','coffee porcelain flowers','dining','porcelain coffee samovar'],
 16:[B,'salon','horse bear parcel','town',''],
 17:[B,'studio','violin music candle','dining','music violin portrait'],
 18:[C,'studio','portrait camera portrait','salon','camera portrait lamp'],
 19:[D,'salon','pearls amber lamp','atelier','candle pearls parcel'],
 20:[B,'window','easel portrait flowers','studio','portrait easel quill'],
 21:[A,'shelves','tea samovar porcelain','dining','lady tea guest'],
 22:[B,'library','quill portrait parcel','studio','lamp quill globe'],
 23:[C,'dining','globe mantel portrait','atelier','lantern camera globe'],
 24:[D,'window','fish lantern fish','salon','lantern fish basket'],
 25:[C,'atelier','leather parcel leather','studio','leather silk top'],
 26:[B,'atelier','lantern candle lantern','window','candle lantern fir'],
 27:[A,'studio','amber pearls amber','salon','lamp amber pearls'],
 28:[B,'salon','lamp reception flowers','dining','guest candle lady'],
 29:[D,'studio','jar barber portrait','salon','top barber jar'],
 30:[C,'shelves','tea grocer jar','fire','basket grocer wine']
};
for(const entry of Object.values(repertoire)){
 entry[2]=entry[2].split(' ');entry[4]=entry[4].split(' ')
}

// The along-track survey is also a fallback for engines that only pass
// {x,z,theta,width,seed}. Seeds repeat in the city, so check position as well.
// Seed, X, Z, original trade, eaves, optional alternative, pavement scene.
const route=new Map([
 [34766,-164.76,-165.74,6,14.938],
 [34617,-172.14,-150.62,15,16.711,0,"gifts"],
 [34881,-183.97,-114.33,2,15.963,18],
 [32697,-170.98,-108.25,9,12.783],
 [29807,-167.49,-97.15,9,12.783,19,"child"],
 [29573,-181.27,-70.06,5,15.232,0,"letter"],
 [28500,-181.74,-34.42,14,12.381],
 [29703,-200.21,-41.01,9,13.028,0,"fir"],
 [28269,-187.84,-21.66,10,13.13],
 [28099,-193.93,-8.89,11,16.95],
 [29241,-215.65,-8.45,3,12.858],
 [27843,-199.8,3.41,7,14.642],
 [29200,-227.75,19.31,13,11.286,0,"baker"],
 [29122,-232.83,29.28,11,11.286,25],
 [25350,-457.77,462.51,5,10.923,24],
 [9359,98.53,-40.31,2,21.533,0,"sweep"],
 [9512,90.52,-24.77,11,21.533,29],
 [6915,65.06,-32.81,13,11.851,0,"baker"],
 [7759,54.58,-8.37,1,11.974,0,"letter"],
 [8044,65.85,-1.58,10,16.657,16],
 [8021,47.51,6.87,6,14.089,0,"child"],
 [8235,58.9,13.28,9,16.275],
 [8251,40.45,22.09,5,12.156,0,"gifts"],
 [8480,51.86,28.34,13,15.874,17],
 [8513,33.38,37.33,3,11.505,0,"sled"],
 [11788,62.45,51.48,14,12.109],
 [8850,15.29,75.76,11,18.16,0,"gifts"],
 [9664,26.63,85.59,9,13.965,20],
 [9890,20.64,99,7,14.831],
 [9206,4.67,99.16,1,21.278,22],
 [10104,14.64,112.41,2,12.052],
 [9628,-2.71,114.85,14,13.895,28,"sweep"],
 [10395,8.64,125.82,13,13.137],
 [9871,-9.16,129.07,7,16.542,21],
 [10736,3.16,138.08,5,16.466,23],
 [10611,-17.85,156.19,15,16.523,30,"fir"],
 [11008,-10.56,164.87,11,14.509,26],
 [67251,204.68,501.27,15,16.126,0,"letter"],
 [69114,210.29,506.48,15,16.126,27],
].map(row=>[row[0],row]));

function details(a){
 const row=route.get(a.seed),known=row&&abs(row[1]-a.x)<.06&&abs(row[2]-a.z)<.06;
 const style=a.style??(known&&row[3]),h=a.h??(known&&row[4]);
 if(!h||!style||!repertoire[style])return;
 const type=known&&row[5]||style,side=a.side??1;
 // Local X goes right as seen from outside, +Z is out of the building.
 const dx=-cos(a.theta)*side,dz=-sin(a.theta)*side;
 const x=a.x+.94*dz,z=a.z-.94*dx;
 return {x,z,dx,dz,type,seed:a.seed,width:a.width,h,known,actor:known&&row[6],row:repertoire[type]}
}

function stage(scene,map,stories){
 const atlas=stories?.rects||tiles,rows=1600*map.image.height/1200;
 const count=660,geo=new T.BufferGeometry(),indices=[];
 for(let i=0;i<4*count;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3);
 geo.setIndex(indices);
 function attr(name,size){
  const a=new T.BufferAttribute(new Float32Array(count*4*size),size).setUsage(T.DynamicDrawUsage);
  geo.setAttribute(name,a);return a.array
 }
 const pos=attr('position',3),uv=attr('uv',2),rgba=attr('color',4);
 // WebGPU's basic material also requests a normal. Lighting is painted.
 const normal=new Float32Array(count*12);
 for(let i=2;i<normal.length;i+=3)normal[i]=1;
 geo.setAttribute('normal',new T.BufferAttribute(normal,3));
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geo,mat);mesh.name='Schaufenster';mesh.frustumCulled=false;
 mesh.visible=false;mesh.renderOrder=-2;scene.add(mesh);
 const tint=new T.Color();
 let n=0,s,alpha,light;
 function begin(shop,fade,level){
  s=shop;alpha=fade;light=level
 }
 function vertex(x,y,d,u,v,a){
  pos[n*3]=s.x+x*s.dx-d*s.dz;pos[n*3+1]=y;pos[n*3+2]=s.z+x*s.dz+d*s.dx;
  uv[n*2]=u;uv[n*2+1]=v;
  rgba[n*4]=tint.r;rgba[n*4+1]=tint.g;rgba[n*4+2]=tint.b;rgba[n*4+3]=a;
  n++
 }
 // x,y are the lower left. The two optional offsets hinge the top edge
 // for the pendulum, or fold a plane onto the pavement for spilled light.
 function panel(id,x,y,z,w,h,color=white,a=1,shear=0,depth=0,pan=0,crop=0,spin=0,wing=0){
  if(n>=4*count||a<=0)return;
  const tile=atlas[id];
  const u=(tile[0]+1.6+(crop+pan)*tile[2])/2048;
  const v=1-(tile[1]+tile[3]-1.6)/rows;
  const u2=u+(tile[2]*(1-2*crop)-3.2)/2048,v2=1-(tile[1]+1.6)/rows;
  tint.setHex(color).multiplyScalar(light);
  a*=alpha;
  if(wing&&spin){
   // Clock hands turn in the plane of the projecting double-sided sign.
   const c=cos(spin),s=sin(spin),dx=c*w*.5*wing,dy=s*w*.5,tx=-s*h*.5*wing,ty=c*h*.5;
   y+=h*.5;
   vertex(x,y-dy-ty,z-dx-tx,u,v,a);vertex(x,y+dy-ty,z+dx-tx,u2,v,a);
   vertex(x,y+dy+ty,z+dx+tx,u2,v2,a);vertex(x,y-dy+ty,z-dx+tx,u,v2,a);return
  }
  if(wing){
   // Perpendicular iron signs viewed along the rails.
   const l=z-wing*w*.5,r=z+wing*w*.5;
   vertex(x,y,l,u,v,a);vertex(x,y,r,u2,v,a);
   vertex(x,y+h,r,u2,v2,a);vertex(x,y+h,l,u,v2,a);return
  }
  if(spin){
   const c=cos(spin),s=sin(spin),dx=c*w*.5,dy=s*w*.5,tx=-s*h*.5,ty=c*h*.5;
   x+=w*.5;y+=h*.5;
   vertex(x-dx-tx,y-dy-ty,z,u,v,a);vertex(x+dx-tx,y+dy-ty,z,u2,v,a);
   vertex(x+dx+tx,y+dy+ty,z,u2,v2,a);vertex(x-dx+tx,y-dy+ty,z,u,v2,a);return
  }
  vertex(x,y,z,u,v,a);vertex(x+w,y,z,u2,v,a);
  vertex(x+w+shear,y+h,z+depth,u2,v2,a);vertex(x+shear,y+h,z+depth,u,v2,a)
 }
 function end(){
  mesh.visible=n>0;
  geo.setDrawRange(0,n*1.5);
  if(n)for(const attr of [geo.attributes.position,geo.attributes.color,geo.attributes.uv]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
  }
  n=0
 }
 return {begin,panel,end,mesh}
}

// The upper transoms, carved sides and the door belong to the base elevation.
// Only replace the glazing between atlas rows 426 and 485 (facades.js).
function windowPlay(p,s,k,t,night,winter,near,moving,tram,stories){
 const W=s.width/504,H=(s.h+.08)/506;
 const width=W*176,high=H*59.7,y=H*24.45-.08;
 const x=k*145*W,L=x-width/2,offset=s.u-x;
 const turn=offset/Math.sqrt(s.front*s.front+offset*offset+1);
 const room=s.row[k<0?1:3],goods=s.row[k<0?2:4],toy=room==='town';
 const seed=s.seed+k*7,sec=t+seed*.53;
 const slide=toy?.026:.086;
 const tint=night?white:0xbfcbd0;
 // Parallax is bounded at grazing angles. All scenery stays inside the reveal.
 const scene=stories&&s.feature&&stories.play(p,s,k,x,y,width,high,t,moving,turn,tint);
 if(!scene)p(room,L,y,.014,width,high,tint,1,0,0,-turn*slide,slide);
 if(!scene&&toy){
  const f=moving?.5+.327*sin(t*.71+.55):.5;
  const carW=width*.229,carH=high*.394;
  p('car',x+(f-.5+.013*turn)*width-carW*.5,y+high*.173,.019,carW,carH);
  p('tramFront',L,y,.024,width,high*.35);
  p('glow',x+width*(f-.6),y+high*.234,.025,carW,high*.37,0xffcb74,.09);
 }else if(!scene){
  const hearth=room==='fire';
  if(hearth)p('glow',x-.26*width,y+.05*high,.016,width*.52,high*.82,0xff9931,.26+.085*sin(sec*5.2));
  if(near&&moving&&((seed%4===0)||(s.actor&&k===1))&&room!=='clockwork'&&!goods.includes('guest')){
   // An assistant crosses the lit aisle and stops at one display.
   const glide=Math.max(-1,Math.min(1,1.34*sin(sec*.39)));
   const size=min(high*.81,width*.38);
   p(seed%3?'staff':'owner',x+width*(.247*glide+.044*turn)-size/2,y+.04*high,.017,size,high*.86)
  }
  for(let i=0;i<3;i++){
   const id=goods[i];
   const itemH=high*(i===1?.93:.79),itemW=min(width*.342,itemH*(id==='tall'||id==='mantel'?1.02:1.13));
   const cx=x+width*((i-1)*.319+.019*turn);
   const floor=y+high*(i===1?.039:.01);
   p(id,cx-itemW*.5,floor,.022,itemW,itemH);
   if(id==='tall'){
    const swing=moving?.049*itemW*sin(sec*3.1):0;
    p('pendulum',cx-itemW*.163+swing,floor+itemH*.107,.023,itemW*.326,itemH*.32,white,1,-swing)
   }
   if((id==='coffee'||id==='samovar'||id==='guest')&&near&&moving){
    const a=sec*.45%1;
    p('steam',cx-itemW*.22,floor+itemH*(.58+.14*a),.025,itemW*.45,high*.28,paleSteam,.59*sin(PI*a))
   }
  }
 }
 // Window reflections are very faint in the evening, cooler by day.
 if(near)p('glare',L,y,.028,width,high,white,night?.46:.96,0,0,turn*.1,.106);
 if(tram&&near){
  const r=(s.tramU-x)/width;
  if(abs(r)<.43)p('glow',x+width*(r-.085),y+high*.15,.029,width*.17,high*.75,0xffdc98,.18*ease((.43-abs(r))*8))
 }
 const bar=W*(toy?2:3.35);
 for(const d of (toy||scene?[-.353,.353]:[-.169,.169])){
  const xx=x+d*width;
  p('white',xx-bar/2,y,.034,bar,high,frame);
  p('white',xx-bar/2,y,.035,bar*.17,high,gilt,.65)
 }
 p('white',L,y,.036,width,high*.035,frame);
 if(near){
  p('white',L,y-.12,.122,width,.093,0x684638);
  p('white',L,y-.03,.123,width,0,winter?ice:gilt,.83,0,-.116);
  if(winter)p('white',L,y-.052,.124,width,.035,ice,.87)
 }
 // Spill over the actual .13 m pavement and on to snow at street level.
 if(night&&winter){
  p('glow',L-width*.13,.135,-.65,width*1.26,0,s.row[0],.46,0,3.38);
  p('glow',L-width*.26,-.026,-1.62,width*1.52,0,s.row[0],.33,0,6.8)
 }
}
function sign(p,s,night){
 const W=s.width/504,H=(s.h+.08)/506;
 p('signBase',-242*W,111*H-.08,.018,484*W,36.5*H,night?0xc2b1ad:0xf8dfb8);
 p('sign'+(s.type-16),-151*W,115*H-.08,.025,302*W,29*H,night?0xe1b789:0xf7cd97)
}
function front(p,s,t,night,winter,near,moving,tram,stories){
 const W=s.width/504,H=(s.h+.08)/506;
 for(const k of [-1,1]){
  windowPlay(p,s,k,t,night,winter,near,moving,tram,stories);
  if(near){
   const u=6*k*W;
   p('white',u-.022,44*H-.08,.061,.044,12*H,0xc38951);
   p('white',u-.04,55*H-.08,.064,.08,.048,0xffce81)
  }
 }
 if(winter&&(s.seed%3===0||s.actor||s.type===16)){
  const r=min(.96,W*46,H*33);
  p('wreath',-r/2,75*H-.08-r/2,.082,r,r)
 }
 if(stories&&s.feature)stories.frame(p,s,H,near,t,night)
}

export async function makeWindows(scene,people=true,train,plays){
 const opts=new URLSearchParams(location.search);
 const image=new Image();image.src=url;
 await image.decode();
 let stories;
 try{
  const module=await plays;
  stories=await module?.theatre(image,tiles,opts)
 }catch(err){console.warn('Обычные витрины',err)}
 const map=new T.Texture(stories?.canvas||image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.needsUpdate=true;
 const display=stage(scene,map,stories),cast=people?pavement(scene):null,cache=new WeakMap();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const forward=new T.Vector3(),list=[];
 let visit,disposed=false;
 if(opts.get('miniature')==='1'){
  import('./shopFlight.js').then(m=>{if(!disposed)visit=m.miniature()})
   .catch(err=>console.warn('Прогулка без полёта из витрины',err))
 }
 let previous,nearby=[];
 function update(camera,state,t,weather,hour,profile,shops,rooms){
  const winter=weather===3,night=hour>=2,low=profile.shops<=16;
  const story=winter&&stories;
  const moving=!reduce.matches&&document.documentElement.dataset.motion!=='calm';
  if(shops!==previous){
   previous=shops;nearby=[];
   for(const a of shops){
    if(!cache.has(a)){
     const shop=details(a);
     if(shop?.known&&stories)shop.feature=stories.feature(shop);
     cache.set(a,shop)
    }
    const s=cache.get(a);if(s)nearby.push(s)
   }
  }
  const cap=low?2:profile.shops<=40?5:10;
  const reach=low?31:profile.shops<=40?48:60;
  const eye=camera.position,v=state.mode==='tram'?state.vehicle:train?.visible?train.position:null;
  list.length=0;
  forward.set(0,0,-1).applyQuaternion(camera.quaternion);
  const edge=1/Math.sqrt(1+(1+camera.aspect**2)*Math.tan(camera.fov*PI/360)**2);
  if(eye.y<reach)for(const s of nearby){
   const x=eye.x-s.x,z=eye.z-s.z;
   s.front=z*s.dx-x*s.dz;
   if(s.front<.08)continue;
   s.u=x*s.dx+z*s.dz;
   const d=Math.hypot(x,z,eye.y-1.6);
   if(d>66||-forward.x*x-forward.z*z-forward.y*(eye.y-1.6)<edge*d-s.width*.56)continue;
   // A change of detail budget must not change the name over the door.
   if(s.type>=16){
    display.begin(s,ease((66-d)/13)*ease(s.front/.44),night?1:.78);
    sign(display.panel,s,night)
   }
   if(d>reach)continue;
   s.distance=d;
   list.push(s)
  }
  list.sort((a,b)=>a.distance-b.distance);
  // At the right window the closest two shops can both be behind the
  // passenger. Keep the clock visible without adding a crowd or mesh.
  const clock=low&&story&&state.mode==='tram'&&v?.cab&&v.board===0
    &&list.find(s=>s.feature?.[0]==='astral'&&s.distance<21&&forward.x*s.dz-forward.z*s.dx>.8);
  const extra=clock&&list.indexOf(clock)>=cap;
  let model;
  for(let i=extra?cap:min(list.length,cap)-1;i>=0;i--){
   const s=i===cap?clock:list[i],d=s.distance;
   if(s.type===16)model=s;
   const fade=ease((reach-d)/9)*ease((s.front-.08)/.38);
   // Keep the train clock continuous when the distant sign comes into range.
   const regulator=story&&s.feature?.[0]==='astral'&&state.mode==='tram'&&v?.board===0;
   const tram=moving&&v&&(regulator||(v.x-s.x)**2+(v.z-s.z)**2<24**2);
   if(tram){
    s.tramU=(v.x-s.x)*s.dx+(v.z-s.z)*s.dz;
    s.tramDepth=(v.z-s.z)*s.dx-(v.x-s.x)*s.dz
   }
   const near=d<(low?13:24);
   s.ride=tram&&state.mode==='tram'&&s.tramDepth>0;
   const level=night?(hour===3?.84:.93)+(s.seed%7)*.019:.78;
   const seconds=moving?t:0;
   const local=story&&s.feature&&story.wind?story.wind(s,v,seconds):seconds;
   display.begin(s,fade,story&&night?level*story.light(s,local):level);
   front(display.panel,s,local,night,winter,near,moving,tram,story);
   if(i<cap&&cast&&winter&&s.actor&&d<(low?22:31))cast.play(s,t,moving,tram&&s.tramDepth>0,night,display.panel)
  }
  stories?.finish(display,cast,story&&rooms,camera,state,moving?t:0,moving,night,low,!!winter);
  display.end();cast?.end();
  visit?.frame(camera,state,t,model,!moving)
 }
 update.owns=stories?.owns;
 update.dispose=()=>{
  disposed=true;visit?.dispose();
  const mesh=display.mesh;
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();map.dispose();cast?.dispose()
 };
 return update
}
