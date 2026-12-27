// The corner at Schulgasse is identifiable. The market row is a group
// portrait: three fronts across the approximate widths of the traced plots.
// Use north-west corners as keys, not indices into an ordered lot list.
const profiles=new Map([
 ['905.37,762.88',{kind:'press',front:0,height:15.35,rise:5.1,paint:0xe1c79f}],
 ['918.58,776.2',{kind:'pilasters',front:0,height:18.1,rise:3.7,paint:0xb8846b}],
 ['915.96,781.38',{kind:'balustrade',front:0,height:15.6,rise:4.7,paint:0xe4c6a9}],
 ['910.72,791.74',{kind:'volutes',front:3,height:15.65,rise:6.7,paint:0xd9d3bb}]
]);
export const merchantProfile=row=>profiles.get(row[1]+','+row[2]);
export const merchantMounts={};

// A and B run right to left when seen from the street. All mouldings and
// window frames share the existing relief batch of this block.
export function merchantFront(e,lit,A,B,{kind,height:H,paint}){
 const w=Math.hypot(B[0]-A[0],B[1]-A[1]),angle=Math.atan2(B[1]-A[1],B[0]-A[0]);
 const a=Math.cos(angle),b=Math.sin(angle),X=(A[0]+B[0])/2,Z=(A[1]+B[1])/2;
 const pt=(x,y,d)=>[X-a*x+b*d,y,Z-b*x-a*d];
 const pale=0xffe6c6,iron=0x323837,stone=0xaf9070,oak=0x55382b,teal=0x344c47;
 const press=kind==='press',row=kind==='balustrade',tall=kind==='pilasters',curled=kind==='volutes';
 const trim=tall?0x905848:0xf0d4ad,glass=0x495960;
 const block=(x,y,d,width,h,z,c)=>{const [u,,v]=pt(x,y,d);e.box(u,y,v,width,h,z,c,angle)};
 const panel=(x,y,d,r,h,c,batch=e)=>batch.face([pt(x-r,y,d),pt(x+r,y,d),pt(x+r,y+h,d),pt(x-r,y+h,d)],c,null,[.55,.58,.97,1]);
 const bar=(x,y,u,v,d,width,c)=>{
  const s=width/Math.hypot(u-x,v-y)/2,m=(v-y)*s,n=(x-u)*s;
  e.face([pt(x-m,y-n,d),pt(x+m,y+n,d),pt(u+m,v+n,d),pt(u-m,v-n,d)],c)
 };
 function arc(x,y,rx,ry,r,d,c,start=0,end=Math.PI){
  for(let i=0;i<18;i++){
   const point=(k,t)=>[x+(rx+t)*Math.cos(start+k*(end-start)/18),y+(ry+t)*Math.sin(start+k*(end-start)/18)];
   e.face([point(i,0),point(i+1,0),point(i+1,r),point(i,r)].map(p=>pt(...p,d)),c)
  }
 }
 function windowAt(x,y,w,h,day,painted=pale,depth=0){
  if(depth>0){
   panel(x,y,depth,w/2,h,glass);
   for(const v of [.33,.67])panel(x,y+v*h,depth+.045,w/2,.055,stone);
   block(x,y,depth+.05,.06,h,.04,trim);return
  }
  panel(x,y-.15,.032,w/2+.24,h+.35,stone);
  panel(x,y,.056,w/2+.09,h,oak);
  panel(x,y+.07,.08,w*.49,h-.14,day?glass:0x566064,day?e:lit);
  if(day)e.face([pt(x-w*.47,y+.08,.087),pt(x+w*.46,y+h*.37,.087),pt(x+w*.46,y+h*.74,.087),pt(x-w*.47,y+h*.46,.087)],0x2d3536);
  for(const s of [-1,0,1])block(x+s*w/2,y,.118,.10,h,.08,painted);
  for(const u of [0,.38,.72,1])block(x,y+h*u,.119,w+.16,.088,.08,painted);
  block(x,y-.18,.16,w+.61,.19,.42,trim)
 }
 // The two ventilators over Langgasse 29 have their lower edge tilted
 // towards the street. Each open sash casts its own shadow in the reveal.
 function fanlight(x,y,r,h,depth){
  const top=(u,v)=>pt(x+u,y-v*h,.17+v*depth),w=.056;
  panel(x,y-h-.063,.139,r,h+.05,0x292621);
  e.face([top(-r,0),top(r,0),top(r,1),top(-r,1)],0x99a6a4,null,[.56,.54,.88,.92]);
  for(const s of [-1,1]){
   const u=s*r;
   e.face([top(u,0),top(u,1),pt(x+u,y-h,.17)],0x392d24);
   e.face([top(u+w,0),top(u+w,1),top(u-w,1),top(u-w,0)],oak)
  }
  block(x,y-h-w,.17+depth,2*r+.118,.079,.095,oak);
  block(x,y-h-.112,.17+depth,.08,.063,.071,stone)
 }
 function stoop(){
  const count=7,depth=.268,rise=.148;
  for(let i=0;i<count;i++){
   const d=.55+depth*(count-1-i),h=.12+rise*(i+1);
   block(0,.084,d,3.36,h-.093,.303,stone);
   block(0,h,d,3.39,.047,.35,pale)
  }
  for(const s of [-1,1]){
   const x=s*1.606;
   for(let i=0;i<count;i++){
    const d=.55+depth*(count-1-i),h=.148+rise*(i+1);
    block(x,h,d,.046,.83,.046,iron);
    if(i===0||i===count-1)block(x,h+.824,d,.102,.127,.102,iron)
   }
   for(const H of [.315,.844]){
    const end=(i,t)=>pt(x,H+.296+i*rise+t,.55+depth*(count-1-i));
    e.face([end(0,0),end(count-1,0),end(count-1,.052),end(0,.052)],iron)
   }
  }
 }
 // Folding timber trestles and hanging wreaths shown against the
 // Markt 13–15 façades. Leave a clear approach to the print and door.
 function trestle(x,d,h){
  const width=.652,timber=0x875b37;
  for(const side of [-1,1]){
   const at=y=>d+side*.395*(1-y/h);
   for(const s of [-1,1]){
    const p=(u,y,v)=>pt(x+s*width+u,y,at(y)+v);
    for(const k of [-.037,.037]){
     e.face([p(k,.083,-.03),p(k,h,-.03),p(k,h,.03),p(k,.083,.03)],oak);
     e.face([p(-.037,.083,k),p(-.037,h,k),p(.037,h,k),p(.037,.083,k)],timber)
    }
   }
   for(let i=1;i<=5;i++){
    const y=h*i/5-.085;
    block(x,y,at(y),width*2+.081,.073,.082,timber)
   }
  }
  for(const s of [-1,1]){
   block(x+s*width,h-.177,d,.103,.119,.155,iron);
   block(x+s*width,h*.385,d,.044,.058,.569,iron)
  }
  for(let j=0;j<2;j++){
   const y=h*(.765-.333*j),r=.305;
   for(let i=0;i<20;i++){
    const a=2*Math.PI*i/20;
    const point=(k,r)=>pt(x+r*Math.cos(k),y+r*Math.sin(k),d+.395*(1-(y+r*Math.sin(k))/h)+.063);
    e.face([point(a-.2,r-.057),point(a+.21,r-.053),point(a+.27,r+.081),point(a-.16,r+(i%2?.114:.077))],i%3?0x34553d:0x537047)
    if(i%3===0)e.face([point(a-.12,r-.028),point(a+.13,r+.02),point(a+.35,r+.126)],0x537047)
   }
   const ribbon=j?0xb49b6a:0x903d2e,z=d+.395*(1-(y+r)/h)+.147;
   for(const s of [-1,1]){
    e.face([pt(x,y+r,z),pt(x+s*.128,y+r+.067,z),pt(x+s*.117,y+r-.053,z)],ribbon);
    bar(x,y+r,x+s*.065,y+r-.18,z,.036,ribbon)
   }
   block(x,y+r-.03,z,.06,.06,.042,ribbon)
  }
  // Shallow flower boxes at the foot of the stalls in the plate.
  if(h>2.7){
   block(x,.095,d+.614,.96,.29,.45,oak);
   for(let i=0;i<3;i++)block(x,.132+i*.099,d+.843,1,.075,.025,timber);
   for(let i=-4;i<=4;i++){
    const u=x+i*.1,y=.435+.053*Math.sin(i*i);
    block(u,.348,d+.73,.039,y-.316,.04,0x405737);
    for(let s of [-1,1])bar(u,.404,u+s*.066,y,d+.746,.031,0x668555);
    arc(u,y+.041,.044,.044,.044,d+.761,i%3?0xe3cd9c:0xb26a52,0,Math.PI*2)
   }
  }
 }
 panel(0,-.12,0,w/2,H+.16,paint);
 block(0,0,.03,w,.61,.16,stone);
 for(const y of [4.67,H-.3,H-.05])block(0,y,.09,w+.03,.19,y<5?.31:.49,trim);
 const bay=w/3;
 for(let j=0;j<7;j++){
  const y=.62+j*.55;
  block(0,y,-.007,w,.035,.05,stone)
 }
 for(const s of [-1,1]){
  for(let i=0;i<8;i++)block(s*(w/2-.29),.44+i*.52,.06,.55,.48,.21,trim);
  block(s*(w/2-.09),4.73,.09,.16,H-4.9,.19,trim)
 }
 for(let j=-1;j<=1;j++){
  const x=j*bay;
  if((press||row)&&j===-1){
   block(x,.55,.03,3.38,3.74,.17,press?teal:stone);
   for(let j of [-1,1])block(x+j*1.6,.6,.11,.14,3.44,.15,trim);
   block(x,3.99,.23,3.65,.21,.53,pale);
   const id=press?'altstadt-3':'altstadt-4',[u,y,v]=pt(x,2.25,.214);
   merchantMounts[id]=[u,y,v,b,-a,2.55]
  }else if(j===0){
   const raised=tall||curled;
   block(0,.15,.07,2.6,4.32,.19,oak);
   for(const y of raised?[1.21,2.27,3.76,4.29]:[.48,1.52,3.76,4.29])block(0,y,.179,2.5,.1,.078,stone);
   for(const s of [-1,1]){
    block(1.43*s,.24,.14,.28,4.27,.45,trim);
    block(.59*s,raised?1.32:.47,.19,1.02,raised?.88:1.02,.051,0x76513b);
    windowAt(.58*s,raised?2.395:1.74,.94,raised?1.31:1.89,true,stone,.189);
    block(.141*s,raised?2.04:1.17,.23,.06,.36,.15,0xd1a357)
   }
   if(raised)stoop();
   else for(let i=0;i<3;i++)block(0,.07,.5-.15*i,3.25,.1+i*.11,.93-.17*i,stone)
  }else windowAt(x,.91,3.18,3.22,false,oak);
  const levels=press||curled||tall?2:3;
  const step=(H-4.9)/levels;
  for(let i=0;i<levels;i++){
   const y=5.47+i*step,ww=tall?2.54:press?2:2.31,hh=step*(press?.52:.67);
   windowAt(x,y,ww,hh,(j+i+levels)%3===0,press?oak:pale);
   if(press&&i===1&&j<=0)fanlight(x-.50,y+hh-.009,.421,.56,j===-1?.64:.42);
   if(i===levels-1&&(press||curled)){
    const r=press?bay*.448:1.55;
    arc(x,y+hh+.24,r,press?1.27:.59,.21,.22,trim);
    arc(x,y+hh+.24,r-.08,press?1.19:.51,.078,.23,stone);
    if(curled)block(x,y+hh+.1,.13,3.3,.15,.53,pale)
   }else if(!tall)block(x,y+hh+.14,.12,ww+.44,.16,.29,trim)
  }
 }
 for(const s of [-1,1])for(const x of [bay/2,w/2-.23]){
  if(curled){
   block(s*x,.41,.068,.25,H-.45,.2,trim);
   for(const y of [5.4,9.3,14.6])block(s*x,y,.14,.56,.27,.39,stone)
  }
  if(tall){
   block(s*x,.69,.14,.35,H,.41,trim);
   for(let y of [4.63,10.96,16.9,H])block(s*x,y,.2,.62,.27,.54,stone)
   for(const y of [5.66,12.41]){
    for(let i=0;i<4;i++)block(s*x,y+i*.29,.315,.393,.239,.133,trim);
    for(let i=-1;i<=1;i++)block(s*x+i*.102,y+1.16,.353,.054,3.18,.081,stone);
    block(s*x,y+4.41,.349,.47,.136,.181,stone)
   }
  }
  if(press){
   block(s*x,H-3.07,.06,.22,2.27,.27,trim);
   block(s*x,H-3.2,.09,.38,.24,.36,stone)
  }
 }
 if(press||curled){
  const h=curled?6.86:5.14;
  const points=curled?[[.5,0],[.5,.1],[.41,.2],[.4,.28],[.31,.34],[.24,.47],[.21,.56],[.19,.67],[.13,.77],[.13,.96],[0,1]]:
   [[.5,0],[.49,.12],[.45,.19],[.405,.245],[.37,.32],[.352,.415],[.352,.58],[.244,.58],[.226,.703],[.16,.83],[.084,.91],[0,.94]];
  for(const side of [-1,1]){
   const at=(i,d)=>pt(points[i][0]*side*w,H+points[i][1]*h,d);
   for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    for(const d of [-.32,.01])e.face([at(i-1,d),at(i,d),pt(u*side*w,H-.02,d),pt(x*side*w,H-.02,d)],paint);
    e.face([at(i-1,.01),at(i,.01),at(i,-.32),at(i-1,-.32)],trim);
    bar(x*side*w,H+y*h,u*side*w,H+v*h,.14,.23,trim)
   }
   arc(w*.305*side,H+1.01,.58,.58,.115,.12,stone,0,2*Math.PI);
   arc(w*.407*side,H+.48,.24,.24,.098,.12,stone,0,2*Math.PI)
  }
  block(0,H+.564*h,.08,(curled?.43:.716)*w,.21,.38,trim);
  windowAt(0,H+.32,2.13,h*.445,true,oak);
  if(curled){
   for(const s of [-1,1])windowAt(s*3.1,H+.22,1,h*.239,true,oak);
   block(0,H+h,.08,4.16,.22,.52,pale);
   for(const s of [-1,1])bar(0,H+h+.92,s*1.83,H+h+.04,.184,.22,trim);
   block(0,H+h,.08,.13,1.72,.13,iron)
  }else{
   arc(0,H+3.89,.44,.44,.15,.15,stone,0,2*Math.PI);
   arc(0,H+3.89,.293,.293,.29,.137,glass,0,2*Math.PI);
   block(0,H+3.873,.164,.63,.054,.072,oak);
   for(const s of [-1,1]){
    const x=s*w*.305;
    block(x,H+1.52,.149,.158,1.35,.124,stone);
    block(x,H+2.665,.182,.34,.23,.198,trim);
    for(let j=0;j<3;j++)block(x,H+1.841+j*.187,.229,.215,.084,.093,trim);
    arc(s*1.297,H+3.58,.351,.351,.087,.141,stone,0,2*Math.PI)
   }
   block(0,9.58,.44,w,.22,1.15,stone);
   for(let i=-2;i<=2;i++)block(i*2.35,8.52,.24,.16,1.08,.64,trim)
  }
 }else{
  const y=row?5.84:H-1.11;
  for(const s of [-1,1])bar(0,y+1.4,2.22*s,y+.04,.41,.26,trim);
  block(0,y,row?.84:.15,w,.22,.64,trim)
 }
 if(!press){
  const y=tall?5.17:4.86;
  block(0,y,.51,w,.23,1.34,stone);
  for(let i=0;i<=36;i++)block((i/36-.5)*(w-.25),y+.2,1.06,row?.146:.06,.92,.07,row?trim:iron);
  block(0,y+1.1,1.06,w,.12,.17,row?trim:iron)
 }
 if(tall){
  trestle(-bay-.95,2.1,2.53);
  trestle(-bay+.73,2.29,2.92);
  trestle(bay+.42,1.89,2.77)
 }
 if(row)trestle(bay+.475,1.79,2.36);
}
