import {Matrix4} from 'three';
const {sin,cos,min,max,floor,hypot}=Math;
const clamp=x=>max(0,min(1,x)),wrap=(v,l)=>v-l*floor(v/l+.5);

// Keep the preview's seeded rain samples. The stratification is interleaved,
// so changing quality never reshuffles the first 600 particles.
export function drift(small,drops,world){
 const rot=new Matrix4(),near=[],width=small?36:48;
 const seeds=drops.map(([x,y,z,r,f],i)=>{
  const layer=i%32===0?2:i%4===1?0:1;
  const w=[78,small?24:32,12][layer],h=[54,24,11][layer];
  return {x:x*w/width,y:y*h/32,z:z*w/width,w,h,f,layer,
   r:layer===2?.077+r*.55:layer===1?.018+r*.53:.055+r*.56,
   fall:.56+.66*x/width+3.1*r,phase:z/width*6.28,turn:.61+.51*y/32}
 });
 let lastX=Infinity,lastZ=Infinity,lastCar,previousX,previousZ,previousT,speed=0;
 return (camera,t,amount,boost,state,quad)=>{
  const p=camera.position,m=rot.makeRotationFromQuaternion(camera.quaternion).elements;
  const evening=world.hour>=2,lite=amount<=600;
  const tanY=1.05/camera.projectionMatrix.elements[5],tanX=tanY*camera.aspect;
  function sprite(tile,x,y,z,w,h,light,alpha){
   quad(tile,x,y,z,m[0]*w,m[1]*w,m[2]*w,m[4]*h,m[5]*h,m[6]*h,
    .82+light*.43,.89+light*.045,1-light*.44,alpha)
  }
  if((lastX-p.x)**2+(lastZ-p.z)**2>25){
   lastX=p.x;lastZ=p.z;near.length=0;
   for(const l of world.lamps){
    const d=(l.x-p.x)**2+(l.z-p.z)**2;
    if(d<29**2){l.d=d;near.push(l)}
   }
   near.sort((a,b)=>a.d-b.d);near.length=min(near.length,8)
  }
  // Prefer the vehicle's signed heading from the tour. With the original
  // engine contract, use the actual closest visible carriage transform.
  const horse=state?.mode==='carriage',own=horse||state?.mode==='tram';
  let cx=0,cz=0,fx=0,fz=0,car;
  if(own&&state.vehicle){
   const v=state.vehicle;
   cx=v.x;cz=v.z;fx=sin(v.a);fz=-cos(v.a);speed=v.speed;car=v
  }else{
   let best=24**2;
   for(const o of world.cars){
    if(!o.visible)continue;
    const d=(o.position.x-p.x)**2+(o.position.z-p.z)**2;
    if(d<best){best=d;car=o}
   }
   if(car){
    cx=car.position.x;cz=car.position.z;fx=cos(car.rotation.y);fz=-sin(car.rotation.y);
    const dt=t-previousT;
    if(car!==lastCar||dt>.35||dt<0)speed=0;
    else if(dt>0)speed=min(8,hypot(cx-previousX,cz-previousZ)/dt)
   }
  }
  lastCar=car;previousX=cx;previousZ=cz;previousT=t;
  const wake=car?clamp(speed/(horse?3.5:6)):0;
  let wind=0;
  for(const a of world.bridges)wind=max(wind,clamp((a.radius**2-(p.x-a.x)**2-(p.z-a.z)**2)*a.fade));
  const gust=sin(t*.57)*(.43+wind*.65)+.26*sin(t*.31);
  const sway=cos(t*.42)*(.37+wind*.4);
  const count=min(seeds.length,Math.round(amount*boost));
  for(let i=0;i<count;i++){
   const a=seeds[i],k=t*a.turn+a.f;
   let dx=wrap(a.x-p.x+.47*t+gust+.48*sin(k),a.w);
   let dz=wrap(a.z-p.z+sway+.39*cos(k*.78+a.phase),a.w);
   let dy=wrap(a.y-p.y-t*a.fall+.095*sin(k*1.35+a.phase),a.h);
   let light=0;
   const y=p.y+dy;
   if(y<-3.37)continue;
   if(car&&y<3.62&&y>0){
    const x=p.x+dx-cx,z=p.z+dz-cz;
    const along=x*fx+z*fz,side=z*fx-x*fz;
    if(!horse&&Math.abs(side)<1.07&&Math.abs(along)<3.68&&y<3.16)continue;
    if(evening&&!horse&&along>3.9&&along<16){
     const r=.55+(along-3.9)*.245;
     light=clamp(1-(side*side+(y-1.08)**2)/(r*r))*clamp((16-along)*.12)
    }
    if(!horse&&along< -3.6&&along> -12&&Math.abs(side)<3){
     const q=clamp(1-Math.abs(side)*.34)*clamp(1-Math.abs(along+6)*.17)*wake;
     const curl=q*sin(k*2.7+along);
     dx-=curl*fz;dz+=curl*fx;dy+=q*(.48+.38*cos(k*2.7+along))
    }
   }
   const depth=-(dx*m[8]+dy*m[9]+dz*m[10]);
   if(depth<.4||Math.abs(dx*m[0]+dy*m[1]+dz*m[2])>tanX*depth+.18||
    Math.abs(dx*m[4]+dy*m[5]+dz*m[6])>tanY*depth+.18)continue;
   const edge=min(a.w*.5-max(Math.abs(dx),Math.abs(dz)),a.h*.5-Math.abs(dy));
   let fade=clamp(edge*7/a.h)*clamp((depth-.45)*.83)*clamp((y+3.37)*3);
   if(fade<=0)continue;
   if(y<5.1){
    // Albrechtstor vault in the castle model. Ease into the rain shadow at
    // both ends of the passage and leave the street beyond it untouched.
    const x=p.x+dx-53.39,z=p.z+dz+156.90;
    if(Math.abs(x)<7&&Math.abs(z)<5&&Math.abs(.229*x-.973*z)<2.06){
     fade*=.08+.92*clamp((Math.abs(.973*x+.229*z)-3.4)/2.65)
    }
    if(y<0&&wind)for(const b of world.bridges){
     const x=p.x+dx-b.x,z=p.z+dz-b.z;
     if(Math.abs(x*b.dx+z*b.dz)<b.length&&Math.abs(x*b.dz-z*b.dx)<b.width)fade*=.06
    }
   }
   if(evening&&y<5.4&&y>0)for(let j=0;j<near.length;j++){
    const l=near[j],d=l.y-y;
    if(d<-.72)continue;
    const radius=1.27+.68*d;
    light=max(light,1-((p.x+dx-l.x)**2+(p.z+dz-l.z)**2)/(radius*radius))
   }
   const soft=a.layer===2;
   const alpha=(soft?.45:a.layer===0?.52:.83)+light*.23;
   const r=min(depth*(soft?.032:.019),a.r*(1+light*.39+.085*sin(k*2))*(lite?1.27:1)*boost);
   sprite(soft?1:0,p.x+dx,p.y+dy,p.z+dz,r,r*(1.11+.12*cos(k)),light,fade*min(1,alpha))
  }
  if(lite||!wake||!car||p.y>14)return;
  // Loose snow at the wheel rims and hooves. Travel is measured relative to
  // the vehicle, with a ballistic rise and a rapid, soft dispersal.
  for(let i=0;i<36;i++){
   const side=i%2?1:-1,hoof=horse&&i%4<2;
   const u=(t*(hoof?2.45:horse?1.55:1.16)+seeds[i].phase)%1;
   const sideOffset=side*((hoof?.21:horse?.79:.58)+u*(.21+.53*seeds[i].turn)*wake);
   const along=(hoof?1.27:horse?-2.23:-1.64)-u*(horse?1.61:4.85)*wake;
   const x=cx+fx*along-fz*sideOffset,z=cz+fz*along+fx*sideOffset;
   const h=.065+u*(1-u)*(.7+seeds[i].turn)*wake;
   const w=(.14+.56*u)*(horse?.68:1);
   sprite(2,x,h,z,w,w*.79,0,wake*(1-u)*.42)
  }
 }
}

// Local world-space impressions. The short ring replaces a moving texture
// upload. Long jumps reset the emitter and never draw tracks between places.
export function tracks(){
 const ring=Array.from({length:96},()=>({}));let index=0,mode,x,z,step=0,side=1,last,bladeX,bladeZ;
 function reset(){
  if(last===undefined)return;
  mode=undefined;index=step=0;last=undefined;for(const m of ring)m.end=0
 }
 function draw(s,t,flat){
  if(t<last)reset();
  last=t;
  const tram=s.mode==='tram',coach=s.mode==='carriage',skate=s.mode==='boat';
  const player=tram||coach?s.vehicle:s;
  if(player&&(tram||coach||skate||s.mode==='walk')){
   const dx=player.x-x,dz=player.z-z,len=hypot(dx,dz),stride=skate?.47:tram||coach?.68:.71;
   if(mode!==s.mode||len>3){step=0;bladeX=player.x;bladeZ=player.z}
   else if(len>0){
    const fx=dx/len,fz=dz/len;
    for(let d=stride-step;d<=len;d+=stride){
     const m=ring[index++%ring.length];
     m.x=x+fx*d;m.z=z+fz*d;m.dx=fx;m.dz=fz;
     m.tile=tram||coach?6:skate?5:4;
     m.offset=tram?.733:coach?.786:skate?.118:.096;
     if(skate){
      // Join samples in world space, including during a change of heading.
      const arc=.061*sin(index*.58),u=m.x-fz*arc,v=m.z+fx*arc;
      const l=hypot(u-bladeX,v-bladeZ);
      m.x=(u+bladeX)*.5;m.z=(v+bladeZ)*.5;m.length=l*.552;
      m.dx=(u-bladeX)/max(.001,l);m.dz=(v-bladeZ)/max(.001,l);
      bladeX=u;bladeZ=v
     }
     m.side=side=-side;
     m.end=t+(skate?36:tram||coach?12:28)
    }
    step=(step+len)%stride
   }
   x=player.x;z=player.z;mode=s.mode
  }else mode=undefined;
  for(const m of ring){
   if(!(t<m.end))continue;
   const a=clamp((m.end-t)/9),{dx,dz,offset,tile}=m;
   if(tile===6||tile===5){
    const blade=tile===5;
    for(let k=-1;k<=1;k+=2)flat(tile,m.x-k*dz*offset,blade?-3.359:.011,m.z+k*dx*offset,
     dx,dz,blade?.063:.128,blade?m.length:.39,1,1,1,(blade?.35:.62)*a)
   }else{
    const d=offset*m.side;
    flat(tile,m.x-dz*d,.004,m.z+dx*d,dx-dz*d,dz+dx*d,.097,.18,1,1,1,.32*a)
   }
  }
 }
 return {draw,reset}
}
