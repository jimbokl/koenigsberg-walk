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

// Cauer's Eva, see the 1928 Apfeldieb postcard and Mühlpfordt p. 37.
// Local +Z points along the spout and the figure's gaze. Her right
// hand is at -X. The garment and the square's precise survey point
// are interpretive. The fountain needs no per-frame animation.
function fountain(parent,{ball,arc},d){
 const g=new T.Group(),u=923.85,v=780.7,turn=PI+.41;
 g.name='Eva · 1906';g.position.set(X(u),0,Z(v));g.rotation.y=turn;parent.add(g);
 const base=batch(),jet=batch();
 const granite=0x817767,edge=0xa69b85,shade=0x5b5750,basin=0x434d4b;
 const ring=(x,z,r,h,y,cut)=>[
  [x-r+cut,y,z+h],[x+r-cut,y,z+h],[x+r,y,z+h-cut],[x+r,y,z-h+cut],
  [x+r-cut,y,z-h],[x-r+cut,y,z-h],[x-r,y,z-h+cut],[x-r,y,z+h-cut]
 ];
 const border=(bottom,top,color,ao)=>{
  for(let i=0;i<bottom.length;i++){
   const j=(i+1)%bottom.length;
   base.face([bottom[i],bottom[j],top[j],top[i]],color,null,ao)
  }
 };
 const block=(z,r,h,y,H,cut,color)=>{
  const top=ring(0,z,r,h,H,cut);
  border(ring(0,z,r,h,y,cut),top,color,[.64,.64,1,1]);
  base.face(top,color)
 };
 block(.33,.86,1.14,.026,.13,.09,granite);
 block(0,.61,.433,.12,.527,.064,granite);
 block(0,.62,.443,.52,.57,.066,edge);
 border(ring(0,0,.319,.313,.57,.027),ring(0,0,.29,.26,1.5,.018),granite,[.54,.54,1,1]);
 block(0,.34,.304,1.493,1.59,.02,shade);
 block(0,.347,.31,1.573,1.61,.019,edge);
 block(0,0.22,.192,1.61,1.69,.019,granite);
 block(0,.19,.171,1.69,1.713,.014,0x44483f);
 const outer=y=>ring(0,.819,.507,.493,y,.223),inner=y=>ring(0,.819,.426,.404,y,.188);
 border(outer(.12),outer(.562),granite,[.58,.58,1,1]);
 border(outer(.562),inner(.562),edge);
 border(inner(.562),inner(.275),shade);
 base.face(inner(.277),basin);
 base.face(inner(.46),0xc0d3d5);
 jet.face(inner(.484),0x455f5b);
 // Collision hulls follow the real plinth and the two trays, leaving
 // the space in front of the basin free on both sides.
 const outline=ring(0,.343,.76,1.065,0,.217);
 const footprint=pts=>d?.walls?.push([pts.flatMap(([x,,z])=>[
  u+(x*cos(turn)+z*sin(turn))/K,v+(z*cos(turn)-x*sin(turn))/K
 ])]);
 footprint(outline);
 for(const s of [-1,1]){
  const x=s*.452;
  for(const side of [-1,1]){
   const trim=(y,t)=>[s*(.299-.03*y+t),.57+.919*y,side*(.317-.053*y)];
   base.face([trim(0,-.013),trim(1,-.013),trim(1,.01),trim(0,.01)],edge);
   const line=(y,t)=>[side*(.324-.029*y),.57+.919*y,s*(.291-.054*y+t)];
   base.face([line(0,-.013),line(1,-.013),line(1,.01),line(0,.01)],edge)
  }
  for(const y of [.611,1.43]){
   const r=(y-.57)/.919;
   base.box(0,y,s*(.317-.053*r),.601-.072*r,.016,.009,edge);
   base.box(s*(.324-.029*r),y,0,.009,.016,.585-.107*r,edge)
  }
  base.box(x,.562,0,.302,.13,.59,shade);
  for(let j=0;j<3;j++)for(let k=0;k<5;k++)ball(base,x+(j-1)*.09,.698+.021*sin(j*k),.106*(k-2),.059,.063,.071,j===1?edge:granite,6)
 }
 arc(base,0,1.468,.298,.092,.092,0x474739,true,16,.061);
 for(let i=0;i<10;i++){
  const a=i*PI/5;
  ball(base,.096*cos(a),1.468+.096*sin(a),.288,.018,.018,.033,0x8c7c53,5)
 }
 arc(base,0,1.468,.318,.074,.018,0xa48b5d,true,16,.024);
 arc(base,0,1.468,.404,.038,.038,0x68604d,true,12,.116);
 arc(base,0,1.468,.412,.043,.013,bronze,true,12,.024);
 // Horizontal projection is linear, vertical travel follows gravity.
 for(let i=0;i<14;i++){
  const line=(t,phi)=>{
   const r=.024-.009*t+.006*t*t;
   return [cos(phi)*r,1.468-.09*t-.903*t*t+sin(phi)*r*(1-t),.403+.488*t+sin(phi)*r*t]
  };
  for(let j=0;j<9;j++){
   const at=(a,k)=>line((i+a)/14,(j+k)*2*PI/9);
   jet.face([at(0,0),at(0,1),at(1,1),at(1,0)],j%3===0?0xe9f9ff:0x9ebfc7)
  }
 }
 for(const r of [.085,.181,.292]){
  const p=(j,r)=>[r*cos(j*PI/12),.489,.894+r*sin(j*PI/12)];
  for(let j=0;j<24;j++)if((j+Math.floor(r*39))%8)jet.face([p(j,r),p(j+1,r),p(j+1,r+.012),p(j,r+.012)],0x99b3ae)
 }
 ball(jet,0,.485,.894,.071,.045,.072,0xe9f5fc,10);
 const stream=jet.done(g,material({emissive:0x445861}),false);
 stream.name='Wasserstrahl';
 parent.userData.setFrozen=frozen=>{stream.visible=!frozen};
 // Two small wooden trays. Keep the centre line to the spout open.
 for(const s of [-1,1]){
  const x=s*1.12,z=-.23;
  footprint(ring(x,z,.323,.22,0,.011));
  for(let i=0;i<3;i++){
   for(const a of [-1,1]){
    base.box(x,.11+i*.09,z+a*.209,.64,.071,.029,i%2?wood:0x926544);
    base.box(x+a*.313,.11+i*.09,z,.029,.071,.423,wood)
   }
  }
  for(const side of [-1,1])for(const end of [-1,1]){
   base.box(x+side*.274,.051,z+end*.172,.059,.329,.059,0x855634)
  }
  base.box(x,.18,z,.54,.145,.364,wood);
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
   ball(base,x+i*.112,.374+.032*cos(j+i*2),z+j*.114,.061,.059,.059,(s*i+j)%2?0xa64e2d:s===1?0x879040:0xd9a34a,6)
  }
 }
 base.done(g,material()).name='Granitbecken';
 // Cast bronze. Sections follow the changing cross-section of each
 // part. Pole rings close each shape without per-mesh transforms.
 const warm=0x7d745b,aged=0x687363,light=0xb09970,hair=0x4b5143,dark=0x464c40;
 const pivot=1.713,positions=[],colors=[],faces=[],tint=new T.Color();
 function shaped(rings,color,n=12,folds=0){
  // Share the vertices on each section: rounded cheeks and sleeves,
  // but keep the sharply carved edges of the stonework independent.
  tint.set(color);
  const start=positions.length/3;
  for(const [x,y,z,rx,rz] of rings){
   const row=positions.length/3;
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,k=1+folds*(cos(a*7)+.33*sin(a*11));
    positions.push(x+rx*k*cos(a),pivot+y,z+rz*k*sin(a));
    const f=1+.088*sin(y*44+a*3)+.046*cos(a*8+y*16);
    colors.push(tint.r*f,tint.g*f,tint.b*f);
    if(row>start){
     const i=row+j,q=row+(j+1)%n;
     faces.push(i-n,i,q,i-n,q,q-n)
    }
   }
  }
 }
 function oval(x,y,z,rx,ry,rz,c,n=10){
  const rings=[];
  for(let j=0;j<=7;j++){
   const t=(j/7-.5)*PI;
   rings.push([x,y+ry*sin(t),z,rx*cos(t),rz*cos(t)])
  }
  shaped(rings,c,n)
 }
 for(const s of [-1,1]){
  const x=s*.072,z=s*.036;
  oval(x,.036,z+.031,.054,.037,.103,dark);
  oval(x,.053,z+.022,.05,.023,.064,aged);
  shaped([[x,.033,z,.043,.053],[x,.113,z,.032,.037],[x,.245,z-.014,.051,.056],[x,.337,z*.7,.053,.054],[x,.371,z*.7+.01,.055,.061],[x,.521,z*.5,.063,.071]],warm)
 }
 // Tunic, gathered skirt, little sash and collar.
 shaped([[0,.441,0,.01,.01],[0,.442,0,.201,.154],[0,.474,0,.205,.152],[0,.585,0,.16,.133],[0,.726,0,.124,.103]],aged,32,.071);
 shaped([[0,.454,0,.208,.157],[0,.47,0,.21,.157]],light,32,.071);
 shaped([[0,.68,0,.121,.11],[0,.757,0,.135,.112],[0,.844,-.006,.155,.112],[0,.923,0,.149,.092],[0,.956,.006,.071,.061]],aged,24,.03);
 shaped([[0,.697,0,.144,.123],[0,.735,0,.143,.121]],light,20);
 oval(-.064,.717,.109,.032,.031,.023,aged);
 shaped([[0,.892,0,.067,.067],[0,1.062,.019,.052,.054]],warm);
 shaped([[0,.923,.004,.119,.084],[0,.954,.009,.079,.065]],light);
 for(const s of [-1,1]){
  const x=s*.145;
  oval(x,.863,0,.064,.073,.075,aged);
  const a=s<0?.135:-.043;
  shaped([[s*.214,.632,-.023,.045,.045],[s*.192,.715,-.021,.044,.043],[x,.849,0,.051,.053]],warm);
  shaped([[s*.219,.554,a,.026,.03],[s*.224,.59,a*.69,.037,.057],[s*.214,.625,a*.24,.046,.069],[s*.212,.661,-.024,.045,.047]],warm);
  oval(s*.221,.553,a,.038,.049,.043,warm);
  oval(s*.199,.574,a+.026,.019,.03,.021,light,8)
 }
 oval(-.216,.561,.198,.056,.055,.059,0xba874b,14);
 oval(-.218,.617,.195,.007,.02,.007,hair,6);
 oval(-.239,.615,.195,.028,.008,.013,aged,6);
 for(let i=0;i<3;i++)oval(-.248,.531+i*.014,.165,.013,.008,.033,warm,8);
 // Slightly raised chin and a high coil of hair above the nape.
 shaped([[0,.977,.076,.012,.013],[0,.993,.067,.052,.059],[0,1.047,.046,.094,.091],[0,1.116,.035,.107,.108],[0,1.171,.015,.1,.098],[0,1.213,.013,.046,.052]],warm,18);
 oval(0,1.151,-.016,.115,.118,.121,hair,16);
 oval(0,1.245,-.077,.074,.069,.069,aged,12);
 oval(0,1.287,-.084,.062,.047,.061,hair,12);
 oval(0,1.087,.139,.013,.024,.016,light);
 oval(0,1.031,.134,.022,.005,.008,dark,8);
 for(const s of [-1,1]){
  oval(.099*s,1.079,.004,.019,.029,.019,light,8);
  oval(.036*s,1.104,.135,.017,.007,.006,dark,8);
  oval(.04*s,1.125,.132,.029,.007,.009,light,8);
  oval(.065*s,1.182,.065,.044,.042,.039,hair)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(faces);geometry.computeVertexNormals();
 const statue=new T.Mesh(geometry,new T.MeshStandardMaterial({
  side:T.DoubleSide,roughness:.51,metalness:.18,vertexColors:true
 }));
 statue.name='Eva · Bronze';statue.castShadow=statue.receiveShadow=true;g.add(statue)
}

export function completeOldTown(scene,group,tools,d){
 fountain(group,tools,d);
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
