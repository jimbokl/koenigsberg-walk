// Four opaque surfaces have no lettering. Paint them while the main thread
// fetches the tram. Return the PRNG state as well so all shop fronts match.
function bricks(kind,rand){
 const tile=kind=='roof',pave=kind=='paving',stone=kind=='quay';
 const rows=tile?24:stone?12:32,cols=pave?26:tile?28:stone?6:14, w=1024/cols,h=1024/rows;
 const canvas=typeof document==='undefined'?new OffscreenCanvas(1024,1024):document.createElement('canvas');
 canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');
 const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 R(0,0,1024,1024,tile?'#6a5442':pave?'#968d84':stone?'#766957':'#cebaa3');
 for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
 const x=w*(j+((i%2&&!tile)?.5:0)),y=i*h;let b=Math.round((stone?144:pave?176:tile?194:176)+rand()*59);
 const fill='rgb('+b+','+(b-rand()*(pave?9:18))+','+(b-rand()*(pave?18:32))+')'
 R(x+1,y+1,w-2,h-2,fill);
 if(tile){R(x+1,y+2,w*.25,h-4,'#35211544');R(x+w*.28,y+1,w*.15,h-2,'#fff8df55');R(x,y+h-5,w,5,'#35201555')}
 else{R(x+2,y+2,w-5,h*.07,'#ffffee75');R(x,y+h-3,w,2,'#462c1f60')}
 }
 const img=c.getImageData(0,0,1024,1024),d=img.data,grain=tile?32:42;
 for(let i=0;i<d.length;i+=4){
  const g=grain*(rand()+rand()-1);d[i]+=g;d[i+1]+=g;d[i+2]+=g
 }
 return img
}
export function paint(){
 let state=375;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const maps={};
 for(const id of ['roof','brick','quay','paving'])maps[id]=bricks(id,rand);
 return {maps,state}
}
if(typeof DedicatedWorkerGlobalScope!=='undefined'&&self instanceof DedicatedWorkerGlobalScope){
 try{
  const bundle=paint();
  self.postMessage(bundle,Object.values(bundle.maps).map(img=>img.data.buffer))
 }catch{self.postMessage(null)}
 self.close()
}
