import * as T from 'three';
import {batch,material} from './blocks.js';

export function cab(train){
 const equipment=new T.Group();
 train.add(equipment);
 const parts=batch(),brass=0xb48447,wood=0x5c3421,black=0x222522,cream=0xe6c78a;
 const metal=new T.MeshStandardMaterial({color:brass,metalness:.18,roughness:.43});
 const grip=new T.MeshStandardMaterial({color:black,roughness:.68});
 const axis=(x,y,z,geo,mat)=>{
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);equipment.add(o);return o
 };
 for(const k of [-1,1]){
  parts.box(k*3.48,1.446,0,.196,.091,2.1,wood);
  parts.box(k*3.62,1.50,0,.074,.044,2.11,brass);
  parts.box(k*3.63,2.51,0,.16,.135,2.15,wood);
  for(const z of [-.61,.61]){
   parts.box(k*3.62,1.49,z,.046,1.07,.041,cream);
   parts.box(k*3.63,1.49,z,.025,1.03,.026,brass);
   parts.box(k*3.62,1.5,z,.067,.135,.067,wood)
  }
  for(const z of [-.71,0,.71])parts.box(k*3.62,.67,z,.035,.68,.045,0x672120);
  parts.box(k*3.625,.627,0,.036,.034,2.061,brass)
 }
 // Controller case, brass contacts, handle and brake wheel on the open platform.
 const drum=(x,y,z,r,h,m=metal)=>axis(x,y,z,new T.CylinderGeometry(r,r,h,32),m);
 drum(3.43,1.105,-.276,.216,1.01,grip);
 drum(3.43,1.627,-.276,.222,.045);
 drum(3.43,1.655,-.276,.185,.021,grip);
 for(let i=0;i<13;i++){
  const a=i/12*Math.PI;
  drum(3.43-.155*Math.sin(a),1.675,-.276+.155*Math.cos(a),.018,.021)
 }
 drum(3.43,1.69,-.276,.046,.09);
 parts.box(3.43,1.72,-.119,.043,.045,.36,brass);
 drum(3.43,1.8,.046,.034,.15,grip);
 drum(3.43,1.142,.374,.043,.91);
 axis(3.43,1.621,.374,new T.TorusGeometry(.24,.018,8,36),grip).rotation.x=Math.PI/2;
 for(let a of [0,Math.PI/3,Math.PI*2/3])parts.box(3.43,1.61,.374,.467,.02,.025,brass,a);
 drum(3.43,1.63,.374,.042,.061);
 parts.done(equipment,material(),false);
 const boards=['DOM','BÖRSE','SCHLOSS'].map(n=>{
  const c=document.createElement('canvas');c.width=512;c.height=88;
  const g=c.getContext('2d');g.fillStyle='#322a20';g.fillRect(0,0,512,88);
  g.strokeStyle='#e7c888';g.lineWidth=5;g.strokeRect(4,4,504,80);
  g.textAlign='center';g.fillStyle='#ffedbd';g.font='bold 67px Georgia';g.fillText(n,256,66);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:t})
 });
 const sign=axis(-3.724,2.66,0,new T.PlaneGeometry(1.69,.294),boards[0]);sign.rotation.y=-Math.PI/2;
 return s=>{
  equipment.visible=s.mode==='tram';
  if(equipment.visible)sign.material=boards[s.vehicle.board]
 }
}
