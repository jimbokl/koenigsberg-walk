import * as T from 'three';
let s=375;
const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
function texture(w,h,draw,grain=0){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(pts,col){c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 draw(c,rect,path);
 if(grain){
 let a=c.getImageData(0,0,w,h),d=a.data;
 for(let i=0;i<d.length;i+=4){let g=grain*(rand()+rand()-1);d[i]+=g;d[i+1]+=g;d[i+2]+=g}
 c.putImageData(a,0,0)
 }
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function bricks(kind){
 const tile=kind=='roof',pave=kind=='paving',stone=kind=='quay';
 const rows=tile?24:stone?12:32,cols=pave?26:tile?28:stone?6:14, w=1024/cols,h=1024/rows;
 return texture(1024,1024,(c,R)=>{
 R(0,0,1024,1024,tile?'#6a5442':pave?'#968d84':stone?'#766957':'#cebaa3');
 for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
 const x=w*(j+((i%2&&!tile)?.5:0)),y=i*h;let b=Math.round((stone?144:pave?176:tile?194:176)+rand()*59);
 const fill='rgb('+b+','+(b-rand()*(pave?9:18))+','+(b-rand()*(pave?18:32))+')'
 R(x+1,y+1,w-2,h-2,fill);
 if(tile){R(x+1,y+2,w*.25,h-4,'#35211544');R(x+w*.28,y+1,w*.15,h-2,'#fff8df55');R(x,y+h-5,w,5,'#35201555')}
 else{R(x+2,y+2,w-5,h*.07,'#ffffee75');R(x,y+h-3,w,2,'#462c1f60')}
 }
 },tile?32:42)
}
function facade(style){
 let shop=style>=5, col=['#f5eee0','#fffaf1','#f5eede','#eee8de','#f6edde','#efe4d4','#f2eee5','#e7dfd1'][style];
 return texture(768,256,(c,R,P)=>{
 R(0,0,768,256,col);
 if([1,3,5,7].includes(style))for(let i=0;i<8;i++){R(0,i*32,768,2,'#55453348');R(0,i*32+2,768,2,'#fff9')}
 for(let j=0;j<4;j++){
 c.save();c.translate(j*192,0);
 let w=shop?149:[86,92,98,78,88][style],x=(192-w)/2,y=shop?66:46,h=shop?162:148;
 // moulded architrave, deep reveals, timber sash and curtains
 R(x-10,y-7,w+32,h+26,'#48291044');R(x-10,y-10,w+20,h+22,'#fff9e9');R(x-5,y-5,w+10,h+10,'#746857');
 R(x,y,w,h,shop?'#252627':'#3b3b38');
 for(let k=0;k<2;k++)for(let n=0;n<3;n++){
 let b=Math.round(44+rand()*53),px=x+6+k*w/2,py=y+7+n*(h/3);
 R(px,py,w/2-9,h/3-7,'rgb('+b+','+(b+9)+','+(b+13)+')');
 if(j==1||j==3)R(px+(k?w/2-22:0),py,13,h/3-7,'#fdeec252');
 }
 const frame=shop?'#504332':style===3?'#d7c6a9':'#fff4db';
 R(94,y,4,h,frame);R(x,y+h*.32,w,5,frame);R(x,y+h*.66,w,2,frame);
 R(x,y,w,12,'#140c0866');R(x,y,7,h,'#20100677');
 R(x-16,y+h+10,w+37,11,'#3b241466');R(x-17,y+h+6,w+34,8,'#fffae9');
 if(style==1||style==4){
 R(x-19,y-17,w+40,13,'#6a523886');R(x-22,y-20,w+44,9,'#fffbef');
 if(style==1){P([[x-22,y-20],[96,3],[x+w+22,y-20]],'#fff9e8');P([[x,y-20],[96,10],[x+w,y-20]],'#bbaa94')}
 }
 if(shop){
 R(0,12,192,42,['#3d514d','#814836','#413832'][style-5]);R(0,11,192,2,'#efe29c');R(0,51,192,2,'#d7bb79');
 c.font='bold 17px Georgia';c.fillStyle='#ffecb8';c.textAlign='center';c.fillText([['BÜCHER','KONDITOREI','BLUMEN','CAFÉ'],['BÄCKEREI','KAFFEE','HÜTE','WEINSTUBE'],['UHREN','SEIDE','APOTHEKE','SCHUHE']][style-5][j],96,39)
 }
 c.restore()
 }
 R(0,0,768,6,'#47342236');R(0,250,768,6,'#fff9')
 },16)
}
function arch(blind=false){
 return texture(256,512,(c,R,P)=>{
 R(0,0,256,512,'#904c35');
 for(let y=0;y<512;y+=9){R(0,y,256,1,'#dda88999');for(let x=(y%2)*10;x<256;x+=22)R(x,y,1,9,'#ecb68566')}
 function lancet(x,y,w,h,col){
 c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w*.8);c.quadraticCurveTo(x-w*.5,y-h+w*.36,x,y-h);
 c.quadraticCurveTo(x+w*.5,y-h+w*.36,x+w*.5,y-h+w*.8);c.lineTo(x+w/2,y);c.closePath();c.fillStyle=col;c.fill()
 }
 lancet(128,487,228,478,'#c5815a');lancet(128,482,213,465,'#4e2a21');lancet(128,472,195,443,blind?'#d8c6a6':'#202325');
 if(blind)return;
 for(let x=68;x<=188;x+=60){lancet(x,468,49,326,'#475159');for(let i=0;i<14;i++){R(x-24,196+i*19,48,3,'#222627');R(x-2,163,3,305,'#232222')}R(x-30,175,5,293,'#cab19b')}
 for(let [x,y,r] of [[128,107,29],[90,127,17],[166,127,17]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle='#c9a88a';c.lineWidth=6;c.stroke();c.fillStyle='#434848';c.fill()}
 R(12,484,232,8,'#ddb590')
 },25)
}
export function generate(){
 const tex={};for(let id of ['roof','brick','quay','paving'])tex[id]=bricks(id);
 for(let i=0;i<8;i++)tex['fac'+i]=facade(i)
 tex.goth=arch();tex.niche=arch(true);
 tex.clock=texture(512,512,(c,R)=>{
 R(0,0,512,512,'#1c272b');c.translate(256,256);
 for(let r of [241,234,157]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#ffcf73';c.stroke()}
 c.font='bold 56px Georgia';c.fillStyle='#ffe593';c.textAlign='center';
 for(let i=1;i<=12;i++){let a=Math.PI*i/6;c.fillText(i,Math.sin(a)*194,18-Math.cos(a)*194)}
 c.rotate(-Math.PI*.33);R(-7,-135,14,175,'#ffdf89');c.rotate(Math.PI*.64);R(-5,-194,10,224,'#ffdf89')
 })
 return tex
}
