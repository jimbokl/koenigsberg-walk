import * as T from 'three';
import {batch} from './blocks.js';

const {sin,cos,PI}=Math;
const gold=0xe5ae5d,light=0xffdaa0,bronze=0xad6834,shade=0x663817,
 iron=0x29302d,black=0x111719,walnut=0x6a381e;

// All turned parts share one buffer per moving assembly. Bake the warm cabin
// highlights into the profile, then let sunlight and the sky shade the relief.
function fittings(){
 const xyz=[],rgb=[],indices=[],color=new T.Color();
 function point(x,y,z,c,t){
  xyz.push(x,y,z);color.setHex(c);rgb.push(color.r*t,color.g*t,color.b*t)
 }
 function turn(x,z,rows,n=24){
  let base=xyz.length/3;
  for(const [j,[height,radius,tint,gloss=1]] of rows.entries()){
   for(let i=0;i<n;i++){
    const a=2*PI*i/n;
    const glint=.81+.11*cos(a+2)+.55*Math.max(0,cos(a*3+2.1))**8+.32*Math.max(0,cos(a*5-.4))**12;
    point(x+cos(a)*radius,height,z+sin(a)*radius,tint,1+(glint-1)*gloss);
    if(j){
     const u=base+i,v=base+(i+1)%n;
     indices.push(u-n,u,v,u-n,v,v-n)
    }
   }
   base+=n
  }
 }
 function beam(x,y,z,w,h,d,c,rot=0){
  const u=cos(rot),v=sin(rot);
  const corners=[];
  for(const H of [y,y+h])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])
   corners.push([x+(w*a*u-d*b*v)*.5,H,z+(w*a*v+d*b*u)*.5]);
  for(const [j,face] of [[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0],[4,7,6,5],[0,1,2,3]].entries()){
   const k=xyz.length/3;
   for(const i of face)point(...corners[i],c,i<4?.53:j===4?1.18:.93);
   indices.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 function done(parent,material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,material);parent.add(o);return o
 }
 return {turn,beam,done}
}

// Vitreous enamel scale, engraved once. Its zero points across the sill and
// the marks follow the same arc as the end of the handle.
function dial(parent,x,z){
 const c=document.createElement('canvas');c.width=c.height=768;
 const g=c.getContext('2d');g.translate(384,384);
 const enamel=g.createRadialGradient(0,0,85,0,0,384);
 for(const [at,color] of [[0,'#0c1415'],[.35,'#192a29'],[.64,'#243534'],[1,'#101d20']])
  enamel.addColorStop(at,color);
 g.fillStyle=enamel;g.fillRect(-384,-384,768,768);
 function ring(r,tint,w=2){
  g.beginPath();g.arc(0,0,r,0,PI*2);g.strokeStyle=tint;g.lineWidth=w;g.stroke()
 }
 ring(375,'#e2af62',6);ring(365,'#efc27f');ring(308,'#dbad6c',3);ring(302,'#c59756');
 ring(221,'#a57d45');ring(214,'#eac48b',3);ring(130,'#976836');
 g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<=12;i++){
  g.save();g.rotate(i*PI/12);
  g.fillStyle=i===0?'#d97f41':'#ffeba7';
  g.fillRect(313,-2,8,4);
  g.translate(340,0);g.rotate(-i*PI/12);g.font='bold 43px Georgia, serif';
  g.fillText(i<=6?String(i):String(12-i),0,-2);g.restore()
 }
 g.fillStyle='#e5c080';g.font='bold 39px Georgia, serif';g.fillText('KÖNIGSBERG',0,-251);
 g.font='bold 26px Georgia, serif';g.fillText('Nº  27',0,-169);
 for(const side of [-1,1]){
  g.fillStyle='#e5bc70';g.fillRect(side*159-36,-222,72,3);
  g.fillStyle=enamel;g.fillRect(side*214-68,-86,136,40);
  g.fillStyle='#e5bc70';g.fillText(side<0?'BREMSE':'FAHRT',side*214,-66)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const face=batch(),r=.216;
 for(let i=0;i<48;i++){
  const a=i*PI/24,b=a+PI/24;
  face.face([[x,1.666,z],[x+r*cos(a),1.666,z+r*sin(a)],[x+r*cos(b),1.666,z+r*sin(b)]],0xffffff,
   [[.5,.5],[.5+.5*sin(a),.5+.5*cos(a)],[.5+.5*sin(b),.5+.5*cos(b)]])
 }
 return face.done(parent,new T.MeshBasicMaterial({map,side:T.BackSide}),false)
}

function controller(f,x,z){
 f.turn(x,z,[
  [.605,.206,iron],[1.536,.206,iron],[1.543,.216,black],[1.547,.221,bronze],
  [1.553,.221,gold],[1.556,.216,bronze],[1.558,.215,black],[1.599,.215,iron],
  [1.602,.222,shade],[1.608,.224,light],[1.615,.224,bronze],[1.621,.221,shade],
  [1.627,.221,bronze],[1.65,.221,gold],[1.654,.224,bronze],[1.659,.224,gold],
  [1.666,.22,light],[1.668,.215,gold],[1.664,.211,shade]
 ],40);
 for(let i=0;i<=12;i++){
  const a=i*PI/12,px=x-.151*sin(a),pz=z+.151*cos(a);
  f.turn(px,pz,[[1.664,.018,shade],[1.669,.018,bronze],[1.674,.015,light],
   [1.674,.011,gold],[1.676,.009,bronze],[1.677,.0001,gold]],10);
  f.beam(px,1.6771,pz,.002,.0008,.013,shade,a+.5)
 }
 f.turn(x,z,[[1.665,.063,black],[1.673,.062,bronze],[1.676,.055,gold],[1.677,.048,shade],
  [1.684,.045,iron],[1.709,.044,black],[1.712,.042,bronze]]);
}
function handle(f){
 // A shorter cranked handle clears both the windscreen and the sight line
 // straight down the rails. Dimensions here are local to the controller pivot.
 const reach=.223;
 f.beam(0,-.013,.115,.043,.024,.223,bronze);
 f.beam(0,.011,.115,.038,.005,.217,gold);
 f.beam(0,.016,.115,.016,.001,.175,shade);
 f.beam(0,.017,.115,.009,.001,.167,light);
 f.turn(0,0,[[-.017,.047,shade],[-.012,.052,gold],[.015,.052,bronze],[.021,.048,light],
  [.022,.042,gold],[.023,.039,shade],[.024,.036,iron],[.024,.028,black],[.028,.025,bronze],[.029,.023,light],[.029,.0001,gold]]);
 f.beam(0,.029,0,.005,.0015,.038,shade,-.35);
 f.turn(0,reach,[[-.017,.029,shade],[-.012,.034,bronze],[.016,.034,gold],[.021,.03,light],
  [.026,.023,shade],[.03,.024,bronze],[.034,.029,light],[.039,.029,gold],[.041,.028,bronze],
  [.044,.025,black],[.048,.025,iron],[.052,.024,black],[.074,.023,iron],
  [.096,.027,black],[.116,.031,iron],[.133,.031,black],[.137,.032,gold],[.141,.032,light],
  [.144,.031,bronze],[.148,.03,black],[.158,.026,iron],[.163,.018,iron],[.165,.009,black],[.166,.0001,black]],20)
}

function brake(f,x,z){
 f.turn(x,z,[[.68,.035,bronze],[1.527,.035,bronze],[1.532,.045,light],[1.539,.045,gold],
  [1.54,.041,shade],[1.572,.036,bronze],[1.577,.05,iron],[1.588,.05,black],
  [1.592,.057,bronze],[1.598,.057,light],[1.604,.054,bronze],[1.637,.054,gold],
  [1.64,.053,light],[1.647,.05,bronze],[1.648,.045,black],[1.65,.042,iron],
  [1.652,.032,gold],[1.653,.029,light],[1.653,.0001,bronze]]);
 f.turn(x,z,[[1.65,.022,bronze],[1.666,.022,gold],[1.669,.019,light],[1.669,.0001,gold]],6);
 for(let i=0;i<6;i++){
  const a=PI*i/3,px=x+cos(a)*.134,pz=z+sin(a)*.134;
  f.beam(px,1.609,pz,.19,.021,.024,bronze,a);
  f.beam(px,1.629,pz,.19,.004,.018,gold,a);
  f.beam(px,1.634,pz,.147,.001,.004,bronze,a);
  f.beam(x+.216*cos(a),1.607,z+.216*sin(a),.024,.029,.035,gold,a)
 }
 const round=[];
 for(let i=0;i<=10;i++){
  const t=PI*i/5;
  round.push([1.62+.018*sin(t),.239+.018*cos(t),sin(t)>.89?0x70472c:sin(t)>.28?0x483126:0x231e19])
 }
 f.turn(x,z,round,48)
}

function joinery(f){
 for(const s of [-1,1]){
  const z=s*.61;
  // Glazing bead, varnished jamb and the small brass catches at the bottom.
  f.beam(3.591,1.54,z,.022,1,.038,walnut);
  f.beam(3.577,1.54,z+.014*s,.01,1,.01,bronze);
  f.beam(3.577,1.54,z-.014*s,.01,1,.006,gold);
  f.beam(3.569,1.565,z,.024,.094,.046,bronze);
  for(const y of [1.57,1.639])f.beam(3.567,y,z,.03,.013,.047,gold);
  f.beam(3.565,1.587,z,.046,.048,.026,walnut);
  f.beam(3.561,1.59,z,.046,.038,.019,gold);
  f.beam(3.585,2.481,z,.035,.038,.044,bronze)
 }
 f.beam(3.495,1.535,0,.14,.012,2.09,walnut);
 for(let i=0;i<9;i++)f.beam(3.435+i*.014,1.547,0,.002,.001,2.08,i%2?0x794329:0x522d1b);
 f.beam(3.394,1.527,0,.045,.016,2.09,0x743c1d);
 f.beam(3.374,1.524,0,.007,.015,2.09,gold);
 f.beam(3.379,1.505,0,.007,.004,2.09,bronze);
 f.beam(3.584,1.548,0,.014,.006,2.08,gold);
 f.beam(3.548,2.514,0,.017,.011,2.07,bronze);
 f.beam(3.542,2.533,0,.013,.011,2.07,walnut)
}

export function instruments(equipment,control){
 const frame=fittings(),lever=fittings();
 // Keep the knob to the left of the track even in its neutral position.
 control.position.z-=.054;
 const {x,z}=control.position;
 controller(frame,x,z);brake(frame,3.43,.374);joinery(frame);handle(lever);
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.1,roughness:.43,
  emissive:0x161009});
 const cabin=frame.done(equipment,metal);
 cabin.name='Cab fittings';
 lever.done(control,metal).name='Controller handle';
 const plate=dial(equipment,x,z);
 return state=>{
  // Skip the close-up geometry entirely during the chase and aerial shots.
  cabin.visible=control.visible=plate.visible=state.vehicle.cab;
 }
}
