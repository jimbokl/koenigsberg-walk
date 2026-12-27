// KG27. The small JSON header carries names and bridge metadata verbatim.
// Rings use alternate x/y differences in hundredths or thousandths of a plan unit.
export function readPlan(bytes){
 const fail=()=>{throw new Error('Неверный формат плана города')};
 if(bytes[0]!==75||bytes[1]!==71||bytes[2]!==50||bytes[3]!==55)fail();
 let at=4;
 const uint=()=>{
  let x=0;
  for(let n=0;n<28&&at<bytes.length;n+=7){
   const b=bytes[at++];x|=(b&127)<<n;
   if(b<128)return x
  }
  fail()
 };
 const delta=()=>{const v=uint();return (v>>>1)^-(v&1)};
 const length=uint();
 if(length>100000||at+length>bytes.length)fail();
 const plan=JSON.parse(new TextDecoder().decode(bytes.subarray(at,at+length)));at+=length;
 if(!Array.isArray(plan.bridges)||!Array.isArray(plan.streets))fail();
 const rows=fn=>{
  const n=uint();if(n>60000||n>bytes.length-at)fail();
  const a=new Array(n);for(let i=0;i<n;++i)a[i]=fn();
  return a
 };
 for(const key of ['water','land','tram','trees','walls','parks','blocks','sites','lots']){
  const scale=key==='tram'||key==='walls'?1000:100;
  const lot=key==='lots',tree=key==='trees';
  let x=0,y=0;
  function line(){
   const n=tree?1:uint();
   if(n>200000||n*2>bytes.length-at)fail();
   const a=lot?[uint()]:[];
   for(let i=0;i<n;i++){
    x+=delta();y+=delta();
    a.push(x/scale,y/scale)
   }
   return a
  }
  plan[key]=rows(tree||lot||key==='tram'?line:()=>rows(line))
 }
 if(at!==bytes.length)fail();
 return plan
}
export async function expandPlan(data){
 const plain=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
 return readPlan(new Uint8Array(await new Response(plain).arrayBuffer()))
}
