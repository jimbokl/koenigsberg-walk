// Optional (?miniature=1). Never touches a ride or registers a canvas gesture.
// A single accessible target appears on the miniature when walking up to it.
// Mode changes go through the existing controls so HUD, map and navigation
// stay in sync. No secondary renderer, RAF, audio or pointer capture.
import {Vector3,Quaternion} from 'three';
export function miniature(){
 const hud=document.getElementById('hud');
 const fly=document.querySelector('#modes [data-mode="fly"]');
 const walk=document.querySelector('#modes [data-mode="walk"]');
 if(!hud||!fly||!walk)return;
 const marker=document.createElement('button');
 marker.type='button';marker.className='ink';marker.hidden=true;
 marker.style.cssText='position:absolute;translate:-50% -50%;color:var(--gold);font-size:13px;border:1px solid #f2d19488;padding:0 15px;min-height:42px;';
 const point=new Vector3(),target=new Vector3(),eye=new Vector3(),rotation=new Quaternion();
 let origin,active,worldState,begin,now,shop,wasReduced;
 function clear(){
  origin=active=null;marker.hidden=true;marker.remove()
 }
 function show(label,left,top){
  if(marker.textContent!==label)marker.textContent=label;
  marker.style.left=left;marker.style.top=top;
  if(!marker.isConnected)hud.append(marker);
  marker.hidden=false
 }
 function returnButton(){
  const toast=document.getElementById('message')?.getBoundingClientRect();
  const y=Math.min(innerHeight*.58,Math.max(innerHeight*.25,(toast?.bottom||0)+33));
  show('К витрине № 27','50%',Math.round(y)+'px');
  active.width=innerWidth;active.height=innerHeight
 }
 marker.onclick=()=>{
  const state=worldState;
  if(active){
   if(state.mode==='fly'&&location.hash===active.hash&&!walk.disabled){
    Object.assign(state,origin);
    walk.click();
    if(state.mode==='walk'){
     Object.assign(state,origin);
     // The ordinary walk button shortens named deep links to a numeric place.
     if(location.hash!==active.hash){
      const link=new URL(location.href);link.hash=active.hash;
      history.replaceState(history.state,'',link)
     }
    }
   }
   clear();return
  }
  if(!shop||state.mode!=='walk'||fly.disabled)return;
  const {x,z,h,yaw,pitch}=state;
  origin={x,z,h,yaw,pitch};
  begin=now;marker.hidden=true
 };
 function frame(camera,state,t,model,reduced){
  now=t;worldState=state;
  if(active){
   if(state.mode!=='fly'||location.hash!==active.hash||document.getElementById('player')?.hidden===false)clear();
   else if(active.width!==innerWidth||active.height!==innerHeight)returnButton();
   return
  }
  if(origin){
   if(state.mode!=='walk'||!model||model!==shop||state.x!==origin.x||state.z!==origin.z||
     state.yaw!==origin.yaw||state.pitch!==origin.pitch||fly.disabled){clear();return}
   const r=wasReduced?1:Math.min(1,(t-begin)/.87);
   const k=r*r*(3-2*r);
   // Only the render camera moves until the viewer is looking into the model.
   rotation.copy(camera.quaternion);
   camera.position.lerp(eye,k);camera.lookAt(target);
   camera.quaternion.slerp(rotation,1-k);
   if(r===1){
    fly.click();
    if(state.mode!=='fly'){clear();return}
    const {x,z}=origin;
    // From above the same block, turn north-west to the real castle.
    Object.assign(state,{x,z,h:102,pitch:-.428,yaw:Math.atan2(-51-x,z+151)});
    active={hash:location.hash};
    returnButton()
   }
   return
  }
  if(!model||state.mode!=='walk'||model.front<.6||model.front>7.5){
   if(shop){clear();shop=null}
   return
  }
  const u=model.width*145/504;
  if(Math.abs(model.u-u)>4.4){clear();shop=null;return}
  target.set(model.x+model.dx*u,(model.h+.08)*54/506-.08,model.z+model.dz*u);
  eye.set(target.x-.81*model.dz,target.y,target.z+.81*model.dx);
  camera.updateMatrixWorld();
  point.copy(target);point.y-=Math.min(1.03,model.front*.225);point.project(camera);
  if(point.z>1||point.z<0||Math.abs(point.x)>.57||Math.abs(point.y)>.48){
   if(shop){clear();shop=null}
   return
  }
  shop=model;wasReduced=reduced;
  show('№ 27 · В полёт',((1+point.x)*50).toFixed(2)+'%',((1-point.y)*50).toFixed(2)+'%')
 }
 return {frame,dispose:clear}
}
