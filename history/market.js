import * as T from 'three';
import {batch,material,K,X,Z} from '../blocks.js';

const {cos,sin,PI}=Math;
const ivory=0xe5d5b9,deep=0x5e5045,metal=0x4c5852,slate=0x444749,
      pale=0xccb698,wood=0x66442d,ink=0x2d2926,bronze=0xad945b,lit=0x415564,
      glass=0x415052,brick=0x93492d,copper=0x5c776a;

// A local frontage, measured from left to right as seen from the street.
// The first two coordinates on each end are in the 1905 plan. Keep all
// details in metres. Only two draw calls per block, shared window light.
function front(group,shade,name,x,z,u,v,draw){
 const a=Math.atan2(v-z,u-x),W=K*Math.hypot(u-x,v-z);
 const g=new T.Group(),relief=batch(),light=batch();
 g.name=name;group.add(g);g.rotation.y=-a;
 g.position.set(X((x+u)/2),0,Z((z+v)/2));
 const b={
  box(x,y,z,w,h,d,c,t){(shade&&c===lit?light:relief).box(x,y,z,w,h,d,c,t)},
  face(points,c,uv,ao){(shade&&c===lit?light:relief).face(points,c,uv,ao)}
 };
 draw(b,W);
 relief.done(g,material());
 if(shade)light.done(g,shade,false)
}

function casement(b,x,y,z,w,h,c=ivory,on=true){
 const {box}=b;
 box(x,y-.07,z,w+.33,h+.26,.12,deep);
 box(x,y,z+.082,w,h,.067,on?lit:glass);
 for(const k of [-1,0,1])box(x+k*w*.5,y,z+.144,.075,h,.067,c);
 for(const k of [0,.28,.59,.79,1])box(x,y+h*k,z+.145,w+.078,.07,.07,c);
 box(x,y-.17,z+.155,w+.62,.17,.36,c);
 box(x,y+h+.13,z+.096,w+.42,.15,.25,c)
}
function awning(b,x,y,z,w,c){
 const {box,face}=b;
 for(const side of [-1,1]){
  const X=x+side*w*.5;
  face([[x,y+.37,z],[X,y,z],[X,y-.27,z+2.55],[x,y+.12,z+2.55]],c,null,[.84,.77,.94,1]);
  face([[x,y+.12,z+2.55],[X,y-.27,z+2.55],[X,y-.46,z+2.55],[x,y-.08,z+2.55]],c,null,[1,.86,.61,.68]);
  box(X,.1,z+2.36,.063,y-.27,.063,wood);
  box(X-side*.22,.08,z+.63,.13,.61,.15,wood)
 }
 box(x,.62,z+.45,w-.19,.34,.71,wood);
 box(x,.14,z+.38,w-.32,.45,.5,0x84614a);
 for(let j=0;j<4;j++){
  const u=x+(j-1.5)*(w-.27)/4;
  box(u,.91,z+.46,(w-.34)/4,.37,.77,0x96643e);
  box(u,1.28,z+.46,(w-.44)/4,.032,.66,[0x88713a,0x6a7644,0xa84b33,0xa88b4a][j]);
  for(let k=-1;k<=1;k++)box(u+k*.22,1.298,z+.46,.17,.12,.43,j%2?0xa9985c:0x82944e)
 }
}
function clock(b,z,arc,bar){
 const y=25.2;
 arc(b,0,y,z,1.64,1.64,ink,true,32,.2);
 arc(b,0,y,z+.05,1.7,.134,bronze,true,32,.17);
 for(let j=0;j<12;j++){
  const a=j*PI/6;
  bar(b,1.19*cos(a),y+1.19*sin(a),1.48*cos(a),y+1.48*sin(a),z+.12,.105,ivory)
 }
 for(const [a,r] of [[PI/6,1.21],[.79*PI,.86]])bar(b,0,y,r*cos(a),y+r*sin(a),z+.15,.108,ivory);
 arc(b,0,y,z+.17,.128,.128,bronze,true,10,.05)
}

// Two photographs of the Altstädtischer Markt (1927) show seven axes,
// a light belt course, an entrance above street level and an open lantern.
function rathaus(b,w,{arc,bar,lathe,ball}){
 const {box,face}=b;
 const plaster=0xb69b87,roof=0x504b49;
 box(0,.01,.17,w,14.58,.65,plaster);
 box(0,0,.32,w,2.1,.46,deep);
 for(const [y,h,d,c] of [[.22,.19,.53,pale],[2.02,.35,.68,pale],[7.56,.14,.67,deep],[7.72,.69,.76,ivory],[8.43,.17,.73,pale],[13.93,.19,.74,pale],[14.12,.27,1.06,ivory],[14.39,.24,1.21,deep]]){
  box(0,y,.35,w+.08,h,d,c)
 }
 for(const s of [-1,1])for(const x of [w/2-.23,w*1.52/7]){
  box(x*s,2.16,.52,.45,11.86,.24,pale);
  box(x*s,13.4,.56,.67,.54,.39,ivory)
 }
 for(let i=-3;i<=3;i++){
  const x=i*(w-1.33)/7;
  if(i){
   box(x,.63,.57,1.55,1.08,.12,ink);
   for(const v of [-1,0,1])box(x+v*.54,.64,.672,.05,1.06,.06,metal);
   casement(b,x,2.88,.55,1.66,3.98,pale,i%2!==0)
  }
  casement(b,x,9.16,.559,1.7,3.94,ivory,i%3!==0)
 }
 box(0,2.1,.61,3.14,5.23,.38,deep);
 box(0,2.24,.81,2.71,4.55,.18,wood);
 for(const a of [-1,1]){
  box(a*1.68,2.2,.79,.34,4.97,.45,pale);
  box(a*.63,2.47,.94,1.05,1.18,.09,deep);
  casement(b,a*.63,4.07,.91,.85,2.34,wood,false);
  box(a*.16,3.28,1.09,.071,.5,.13,bronze)
 }
 box(0,7.1,.74,4.01,.31,.89,ivory);
 for(let j=0;j<10;j++)box(0,.1,3.04-j*.24,4.78,.212*(j+1),.408,pale);
 for(const s of [-1,1]){
  box(s*2.35,.04,1.68,.37,2.36,2.07,deep);
  box(s*2.35,2.38,1.68,.46,.17,2.18,ivory);
  lathe(b,s*2.35,2.55,2.38,.139,1.15,.095,metal,8);
  lathe(b,s*2.35,3.7,2.38,.178,.49,.303,lit,6);
  lathe(b,s*2.35,4.19,2.38,.362,.28,.038,metal,6)
 }
 // Mansard and four dormers.
 box(0,14.58,-.4,w,4.64,1.43,roof);
 face([[-w/2,14.5,1.04],[w/2,14.5,1.04],[w/2,19.22,.36],[-w/2,19.22,.36]],roof);
 for(const x of [-9,-6,6,9]){
  box(x,15.03,.86,1.91,2.31,.79,roof);
  casement(b,x,15.27,1.234,1.06,1.71,pale,false);
  box(x,17.33,1.02,2.19,.16,1.04,metal)
 }
 box(0,14.48,-2.36,6.18,8.65,7.22,plaster);
 for(const x of [-2.7,2.7])box(x,14.69,1.22,.57,8.28,.44,pale);
 casement(b,0,16.58,1.35,1.65,3.02,metal,false);
 for(const x of [-.78,0,.78]){
  box(x,19.93,1.295,.45,1.38,.079,glass);
  arc(b,x,21.31,1.35,.224,.224,glass,false,8,.06)
 }
 arc(b,0,20.64,1.46,1.95,.204,pale,false,18,.24);
 for(const y of [22.96,23.33])box(0,y,-2.32,6.96,.36,7.92,ivory);
 const cz=-2.32;
 for(const [y,r,h,R] of [[23.68,3.69,1.62,3.57],[25.3,3.57,1.66,2.85],[26.96,2.85,.64,2.29],[27.6,2.5,.5,2.84],[28.1,2.86,.25,2.53]]){
  lathe(b,0,y,cz,r,h,R,metal,16)
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  clock({face:(ps,c)=>face(ps.map(([x,y,d])=>[x*cos(a)-d*sin(a),y,cz+x*sin(a)+d*cos(a)]),c)},3.61,arc,bar)
 }
 // Open sky is visible between the eight slender uprights.
 for(let j=0;j<8;j++){
  const a=(j+.5)*PI/4,x=2.05*cos(a),z=cz+2.05*sin(a);
  lathe(b,x,28.2,z,.176,4.42,.139,pale,8);
  for(const y of [28.34,32.23])lathe(b,x,y,z,.254,.32,.256,ivory,8)
 }
 for(const [y,r,h,R] of [[28.3,2.29,.21,2.29],[29.21,2.29,.14,2.29],[32.55,2.38,.35,2.77],[32.9,2.76,.83,1.52],[33.73,1.51,.73,1.95],[34.46,1.95,6.92,.1]]){
  lathe(b,0,y,cz,r,h,R,metal,12)
 }
 lathe(b,0,28.27,cz,2.52,.01,.001,metal,12);
 lathe(b,0,32.57,cz,2.44,.01,.001,metal,12);
 ball(b,0,41.45,cz,.266,.29,.266,bronze);
 lathe(b,0,41.45,cz,.053,.98,.038,bronze,6);
 // The shop next door has tall piers and canvas shades in the same views.
 const x=w/2+8.23;
 box(x,.03,.19,16.48,19.46,.57,0x896755);
 for(const y of [.5,5.3,11.53,18.05,19.45])box(x,y,.57,16.62,.26,.56,deep);
 for(let j=-2;j<=2;j++){
  const a=x+j*3.13;
  for(const y of [.7,5.89,12.17])casement(b,a,y,.535,2.33,y<1?4.03:5.28,metal,j%2===0);
  box(a+1.57,.43,.626,.48,18.9,.45,0x775b4c);
  if(j!==0)awning(b,a,3.56,.74,3.04,Math.abs(j)===1?ivory:0xbdb6a1)
 }
 for(const j of [-3,-2,2,3])awning(b,j*3.067,3.1,.83,2.98,j%2?0xc0ad8e:0xe6d9bb)
}

// The 1905 church symbol and the two photographic sight lines along
// Poststrasse / Junkerstrasse place the spire at the south-east end.
// Keep the original ground footprint. The north-west projection becomes
// a low annex. Only the exact old tower vertices in this GLB are removed.
function removeOldSpire(node){
 if(!node)return false;
 const a=.644,c=cos(a),s=sin(a),p=new T.Vector3();
 const parts=[];
 let verified=false;
 node.updateWorldMatrix(true,true);
 node.traverse(o=>{
  if(!o.isMesh||o.material.name==='slate')return;
  const g=o.geometry,idx=g.index?.array;if(!idx)return;
  const attr=g.attributes.position,old=[];
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
   const dx=p.x-X(883.5),dz=p.z-Z(585.7),u=c*dx+s*dz+24,v=-s*dx+c*dz;
   const corner=Math.abs(Math.abs(u)-4.755)<.064&&Math.abs(Math.abs(v)-4.755)<.064;
   if(corner&&Math.abs(p.y-36)<.06)verified=true;
   old.push((corner&&p.y<.1)||(p.y>26&&Math.hypot(u,v)<7.2))
  }
  const keep=[];
  for(let i=0;i<idx.length;i+=3)if(!old[idx[i]]||!old[idx[i+1]]||!old[idx[i+2]])keep.push(idx[i],idx[i+1],idx[i+2]);
  if(keep.length!==idx.length)parts.push([g,keep])
 });
 if(verified)for(const [g,keep] of parts)g.setIndex(keep);
 return verified
}

function church(b,w,{bar,lathe}){
 const {box,face}=b,red=0x8c4e35,cap=0xb66b44;
 box(0,0,-48,9.51,20.72,9.51,red);
 box(0,20.71,-48,9.87,.37,9.89,slate);
 box(0,.01,-4.31,9.62,36,9.6,brick);
 for(const side of [-1,1]){
  const x=side*4.54;
  box(x,.02,.535,.64,35.9,.45,red);
  box(side*4.72,0,-8.84,.49,36,.54,red);
  for(const z of [.3,-8.84]){
   box(x,35.98,z,.94,1.8,.94,brick);
   lathe(b,x,37.78,z,.68,2.77,.018,copper,4)
  }
  for(const i of [1,2,3]){
   const u=side*(4.4+i*2.08);
   box(u,.06,.25,.58,20.77,.52,red);
   lathe(b,u,20.78,.25,.501,2.19,.04,brick,4)
  }
  for(let j=0;j<=12;j++){
   const z=-2-j*3.79;
   box(side*(w*.5),0,z,.72,20.76,.49,red);
   lathe(b,side*w*.5,20.76,z,.496,1.58,.024,red,4)
  }
 }
 for(const y of [2.41,19.96,21,24.83,26.06,32,34.87,35.76])box(0,y,-4.18,10.06,.31,9.98,y>34?cap:red);
 for(const y of [20.41,25.79,31.54,34.44])box(0,y,-4.21,9.98,.16,9.92,pale);
 function lancet(x,y,r,h,z){
  box(x,y,z,2*r,h,.096,lit);
  face([[x-r,y+h,z+.044],[x,y+h+1.57*r,z+.044],[x+r,y+h,z+.044]],lit);
  for(const k of [-1,1]){
   bar(b,x+k*r,y+h,x,y+h+r*1.57,z+.103,.137,cap);
   box(x+k*r,y,z+.09,.135,h,.16,cap)
  }
  box(x,y,z+.104,.065,h+1.42*r,.098,deep)
 }
 for(const side of [-1,1]){
  lancet(side*1.125,6.18,.99,8.39,.718);
  for(const [w,z] of [[2.93,.878],[3.32,.798]])bar(b,side*w,14.01,0,18.16,z,.285,cap);
  box(side*3.14,5.67,.762,.36,8.64,.35,red);
  box(side*.845,.07,.766,1.57,3.98,.31,wood);
  box(side*1.82,.06,.88,.25,4.11,.34,cap);
  bar(b,side*1.91,4.17,0,5.45,.854,.25,cap)
 }
 for(const y of [7.6,9.2,10.8,12.4,14])box(0,y,.84,4.48,.089,.092,deep);
 for(let j=-2;j<=2;j++){
  lancet(j*1.49,21.88,.355,1.7,.678);
  lancet(j*1.49,26.91,.384,3.43,.67);
  lancet(j*1.49,32.59,.383,1.15,.66)
 }
 for(let n=1;n<4;n++){
  const t=n*PI/2,c=cos(t),s=sin(t);
  for(const [y,h] of [[22,2.13],[27,3.8],[32.6,1.58]])for(let k=-2;k<=2;k++){
   const x=k*1.45;
   const pts=[[x-.4,0],[x+.4,0],[x+.4,h-.46],[x,h],[x-.4,h-.46]];
   face(pts.map(([u,v])=>[c*u-4.85*s,y+v,-4.31+s*u+4.85*c]),lit);
   box(x*c-4.89*s,y,-4.31+x*s+4.89*c,.093,h-.15,.088,deep,t)
  }
 }
 for(let k=0;k<8;k++){
  const a=PI*(k+.5)/4,point=(r,y)=>[cos(a)*r,y,-4.23+sin(a)*r];
  face([point(4.43,36),point(4.61,36),point(.09,61.36)],pale)
 }
 lathe(b,0,35.98,-4.23,4.51,25.35,.037,copper,8);
 lathe(b,0,61.28,-4.23,.063,1.14,.051,bronze,6);
 box(0,62,-4.23,.72,.061,.061,bronze)
}

// The corner of Altstädtische Langgasse and Schmiedestrasse. The
// three-bay front and the stacked scrolls are read from the 1897 plate.
// The print does not give a dimension for the projecting entrance.
function kanter(b,w,{arc,bar,lathe}){
 const {box,face}=b,red=0x875648,sand=0xcfb091;
 box(0,.1,.26,w,15.92,.58,red);
 for(const s of [-1,1]){
  const e=s*w*.5;
  face([[e,15.91,.01],[0,22.94,.01],[0,22.94,-10.55],[e,15.91,-10.55]],0x684132);
  face([[e,15.91,-10.55],[0,22.94,-10.55],[0,15.91,-10.55]],red);
  box(e,14.06,-5.265,.17,1.98,10.57,red)
 }
 box(0,.1,.52,w,1.19,.25,deep);
 for(const x of [-w*.309,0,w*.309]){
  for(const [y,h] of [[6.2,2.4],[9.62,2.38],[13.07,2.25]]){
   casement(b,x,y,.61,2.1,h,ivory,true);
   bar(b,x-1.42,y+h+.28,x,y+h+.52,.92,.16,sand);
   bar(b,x+1.42,y+h+.28,x,y+h+.52,.92,.16,sand)
  }
  if(x)casement(b,x,1.49,.62,2.27,3.54,ivory,false)
 }
 for(const y of [5.67,9.12,12.55,15.98])box(0,y,.57,w+.15,.163,.4,sand);
 for(const s of [-1,1]){
  for(let i=0;i<20;i++)box(s*(w/2-.45),.41+i*.77,.63,.79,.725,.31,sand);
  if(s<0)for(let i=0;i<6;i++)box(0,.12,1.89-i*.226,3.32,.19*(i+1),.291,pale);
  box(s*1.41,1.11,.721,.37,4.35,.38,sand)
 }
 box(0,1.19,.67,2.34,2.25,.25,wood);
 arc(b,0,3.42,.84,1.18,1.18,glass,false,12,.1);
 arc(b,0,3.42,1.02,1.36,.196,ivory,false,14,.18);
 box(0,1.24,.863,.12,2.13,.124,deep);
 box(0,5.25,.76,3.43,.25,.6,ivory);
 for(let i=0;i<4;i++){
  const y=16.09+i*1.85,width=w*(1-.226*i);
  box(0,y,.22,width,1.88,.8,red);
  box(0,y+1.77,.27,width+.151,.149,1,sand);
  for(const s of [-1,1]){
   const x=s*(width/2-.88);
   arc(b,x,y+.92,.736,.665,.13,sand,true,14);
   bar(b,x+s*.68,y+.92,x-s*1.32,y+2.67,.76,.158,sand);
   if(i<3)lathe(b,x,y+1.89,.44,.194,.74,.049,ivory,6)
  }
  if(i<3)for(let k=-2+i;k<=2-i;k++){
   box(k*2.15,y+.18,.656,.962,1.44,.14,glass);
   for(const a of [-1,1])box(k*2.15+a*.56,y+.15,.771,.15,1.5,.16,sand)
  }
 }
 for(const s of [-1,1])face([[0,24.51,.64],[0,23.42,.64],[s*2.52,23.42,.64]],sand);
 lathe(b,0,24.36,.31,.25,.98,.061,bronze,8)
}

function waterfront(group){
 const b=batch();
 for(const [x,z,u,v,count] of [[907.81,809.97,925.37,821.69,6],[934.75,829.73,959.54,842.08,8]]){
  const a=Math.atan2(v-z,u-x),c=cos(a),s=sin(a);
  const local=(X0,Y0,Z0)=>[X(x)+X0*c-Z0*s,Y0,Z(z)+X0*s+Z0*c];
  const row={
   box:(U,Y,V,...args)=>b.box(...local(U,Y,V),...args,a),
   face:(pts,...args)=>b.face(pts.map(p=>local(...p)),...args)
  };
  const span=Math.hypot(u-x,v-z)*K/count;
  for(let i=0;i<count;i++){
   const k=(i+.5)*span;
   awning(row,k,3.13+(i%3)*.131,.32,span*.72,[0xc8ae85,0xf3dec0,0x95a59b][i%3]);
   if(i%3===0){
    row.box(k,7.23,.64,3.54,.18,1.38,pale);
    row.box(k,8.35,1.27,3.55,.09,.08,metal);
    for(let n=-8;n<=8;n++)row.box(k+n*.21,7.38,1.27,.048,1,.05,metal)
   }
  }
 }
 const o=b.done(group,material());o.name='Fischmarkt · Markisen'
}

export function completeOldTown(scene,group,tools){
 let shade;
 const old=scene.getObjectByName('Altstadt');
 old?.traverse(o=>{if(o.material?.name==='shade')shade=o.material});
 front(group,shade,'Altstädtisches Rathaus',930.21,776.12,926.13,784.75,(b,w)=>rathaus(b,w,tools));
 front(group,shade,'Buchhandlung Kanter',945.88,775.53,951.87,778.24,(b,w)=>kanter(b,w,tools));
 waterfront(group);
 if(removeOldSpire(old)){
  const c=cos(.644),s=sin(.644),x=883.5+24*c/K,z=585.7+24*s/K;
  front(group,shade,'Altstädtische Kirche',x-11.5*s/K,z+11.5*c/K,x+11.5*s/K,z-11.5*c/K,(b,w)=>church(b,w,tools))
 }
}
