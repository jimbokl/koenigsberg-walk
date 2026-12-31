// Public, versioned assets only. This module never intercepts page navigation,
// ticket URLs or range requests. Cache Storage can disappear at any time.
const storeName='kenigsberg-media-v1',maxAge=365*86400000;
// Only configure after checking every remote digest, CORS and Content-Encoding.
// Never take the origin from the query string, a ticket or localStorage.
const mirror='';
let remoteEnabled=!!mirror;
let opening;
// BEGIN asset digests
const catalog=new Map([
 ['media/city-27.glb',[4351732,'8aa894498e4118a34fe57aaff6b08a7954c5a18792fe711860f6a4366775c54a']],
 ['media/tram.glb',[409492,'315ca4de782bb516d07fad874aab62cbb8c91b7d58db27d7ac43a386b4b5e922']],
 ['media/plan-27.bin',[242127,'b130bb55a7bac6286b463198eb5d046d058a45ef52d068de39bae9126e15a6af']],
 ['media/foundry.glb',[54016,'ef6f493e35644f31a603de8244a35db1a2ddf0b33f90cad937713ece7e41b64c']],
 ['media/music/compact/abend.ogg',[1458388,'30d18a16db097f916644d9fab7ea184fe12985eecaa7c9be937c0adba2f5380a']],
 ['media/music/compact/dom.ogg',[1671216,'9323eb208d8f68e2b9d8f9ca06b7bf8eede75dc5b91eaeb5e58c12dd380a81a9']],
 ['media/music/compact/fahrgast.ogg',[2207967,'454b91d3e2c1cfe4df77bc65e48f56a8893bb1f1a4c38ba557554728e6b76b00']],
 ['media/music/compact/fluss.ogg',[2716206,'6d03c18eb341cf126b86069d24b7f5eee9b9d2f78a6decdbbc414da51e2a33d3']],
 ['media/music/compact/haltestelle.ogg',[2106568,'cb9714dd7eda6c588b604ee6e63f716e071d0661def6ad8d52f354ed54932f4d']],
 ['media/music/compact/honig.ogg',[2407840,'0c7850c559e6af6bb59cdf680b792a4c21d61bb0f7b4c1fc2a01f80c93cb9c14']],
 ['media/music/compact/kaffee.ogg',[2511401,'9b58c9c8d1035a642f03db8b0e96119fa66f0c79bda80910055baa040628700d']],
 ['media/music/compact/laternen.ogg',[2615725,'fe81cde41968a1d32fdf24d5672ee2613fde02beddd28028e9234c2951bcb5ef']],
 ['media/music/compact/markt.ogg',[1478940,'5abc9143dcacfa73a558a2c7c83736a47b4716ce171feaee8fd794c44b3d7739']],
 ['media/music/compact/morgen.ogg',[3016911,'b788592bebe95e1720c31d2881d556bee0655a9c3d181d71ae1f5d463a6aaf4a']],
 ['media/music/compact/nacht.ogg',[1701301,'71b325e7226e51c42d02f87633f27304259a2e2ce7c37ec12b9f5083f72baf2d']],
 ['media/music/compact/pregel.ogg',[1529561,'dca680d402b9fb4783d3103aef5065d577462bf55bd00813e75d23cbc9b23aa4']],
 ['media/music/compact/uhrwerk.ogg',[1994794,'6243ac90a0fbceb0d74c8186dafac01971d1cfbd85a618b1c5300de0bcddfce9']],
 ['media/music/abend.mp3',[2852391,'7c2aa7c874384317b32aa8e3f5e2306f8e8231fa6b8f4f87a0af6a8db5293919']],
 ['media/music/dom.mp3',[3261727,'47fc59de47efd73d776e14e9ef54b5dd1ca9bb38a5c2c4d7bfb9bc04ca740c12']],
 ['media/music/fahrgast.mp3',[3865266,'ed054e85cb7183e413f4571943c99b81a6bae5d2af6d6861c0c2eb934f816273']],
 ['media/music/fluss.mp3',[4021533,'752cb8c645d1620df07e92062e3bbd7f215aae9a0fe4f2c85f9ff3ff2e9e0b0f']],
 ['media/music/haltestelle.mp3',[3225054,'e04b24282681bd841e124540d4b185260493cdcd9bd4fa1e717e07ef78961a5e']],
 ['media/music/honig.mp3',[3886680,'3aa8856fbf21557106676c8a01881456ffb613a382b51be1ac83296ba3fd58c1']],
 ['media/music/kaffee.mp3',[3717080,'d25d3a9284c3d0c12cc430f36a74c82d7eb0ff34107cba06d661fbd6528298b3']],
 ['media/music/laternen.mp3',[4398059,'78b3deab6bdbb7f5924d3b39a56b55fa39dfa11d3eca9fd667b20a57dcb0e13c']],
 ['media/music/markt.mp3',[3243441,'dd55baf691c669be37241890bdaffb92031d54338d2a31f7f109d58daa3d9e0f']],
 ['media/music/morgen.mp3',[5243104,'e23a48c22368c55e393c1f92adc4196a62c6fa94d2d410c4c0b81d05e67f0824']],
 ['media/music/nacht.mp3',[3703750,'78f8bb3349358d9469152a802a5195e7ec2c4d9a195bcd7ab39c9c16bd6ef1f6']],
 ['media/music/pregel.mp3',[2904297,'7f13499b3b86e96355c4ea501740ded8080297a8603e8bce7cfe0f9957ded03b']],
 ['media/music/uhrwerk.mp3',[3009937,'75ad39ba14e63ef4dbe811b228f881cd5ee03a77bf139ed6734560a41f5304b1']],
 ['guide/aunt.mp3',[46412,'835d9e31d2469b7abb4fb78320e1943d4ce6e0bf9e955ec87882dbc8ff518c26']],
 ['guide/boarding.mp3',[68588,'b6873e55aff4efe0888d2d24f9c7bae5f79e243605a43fba51171c3525646e23']],
 ['guide/bridge.mp3',[76364,'0f2892877f4e8d8e3095f9b5854b55f3dfdd0ce029347d4ac35ff0dc6d678e7f']],
 ['guide/challenge.mp3',[69452,'66fff648c49d21383fca9b4b7104e195bbe0eacddd7012f64ae7c0742f2f0bb4']],
 ['guide/choice.mp3',[39788,'18c20387b928cde7c8f69a428f0d6a807c9bad03d48f3d3ab39b84611486d444']],
 ['guide/choral.mp3',[60524,'2e838973e59c267b01a1723c1441c60a392dcb0d75567a8573812416c9547dc7']],
 ['guide/close.mp3',[82412,'58b1265d8d146227fd8538e9b23665986d212024a3503c396cd361e25c53ac18']],
 ['guide/depart.mp3',[59084,'7068214b9f3ee761f6421f96017391d72dad9abf81996cad2ce3e546a9f0f54c']],
 ['guide/gloves.mp3',[59660,'11450618912c1d86a73f50a25c64c50368d1bc2847a005ce6c12676bfe373739']],
 ['guide/green.mp3',[49580,'e3554099d62619edcff88892f51893ec8df1e2fb08d36c42be5b43ac02290c40']],
 ['guide/hall.mp3',[45260,'6e25f021a076ec7076e1fa2f49f50cd7babf454cbb181adf489272b361743f1d']],
 ['guide/home.mp3',[55052,'cc676ca6c04b6863bdf47d1a28928c6b5ca8f2f68ffb99f96ca2eb0cf51d6711']],
 ['guide/honey.mp3',[60524,'736e754b09bc10c6f98976e38b0aa6205c0497803d715ab493c3c6127fb7381e']],
 ['guide/island.mp3',[69164,'07110f705dabd7eb5bcd7588af6feeb85231350975fd3f1abbf8d2f448df28d6']],
 ['guide/lions.mp3',[59084,'d0c17d739df9dbaa6ff4c37c13a15ec644d18f28539a29f0a8463915f8b07481']],
 ['guide/long.mp3',[83852,'dcec76e00f3747357d1c889113f58c6276f06b05a44682f3851aa4555623c16b']],
 ['guide/mittens.mp3',[67724,'70eef4cdd3e94b5b3d8157892009c6a6113f558512fbcf87bfcb1099933b2a13']],
 ['guide/organ.mp3',[118412,'f710e37e66511f1ec84a41287f3b3e87080a2518377d6da56f384bbaa23a7186']],
 ['guide/park.mp3',[79244,'baf7edd819180c4f82e606e308c4060a3dc5a088c7b7533b629f444c537cb0b9']],
 ['guide/riddle.mp3',[81548,'f46f1b4d93323bd4845478c6196f64ec8c836c7e4800612b28f2f52238b968bd']],
 ['guide/ring-01.mp3',[57932,'98482598918e46e6258387f2a6e506beffe58572a0fff53c270d64b95fcb7c86']],
 ['guide/ring-02.mp3',[46412,'f04bae8f2434754b4f033c18fa78e74a2cb1872333a2207feb773a9025a32d50']],
 ['guide/ring-03.mp3',[44396,'945172547d8cde2209d59c26a6a049d7b771e558c6fe4f63c3af8759b168509f']],
 ['guide/ring-04.mp3',[72332,'69fa82563e276779e7f618aacd228b0fd8cf767f1cb6e80109aae3b30ccd5b55']],
 ['guide/ring-05.mp3',[49580,'1b9912692f09c2ba21c86df41dc64dd8867164ebb5821f3612ce89f37fa71adb']],
 ['guide/ring-06.mp3',[58220,'e2eeb673c0c6e5bb53fc0336933bd7e38268b6bb0569796079db028d9a0e69a3']],
 ['guide/ring-07.mp3',[33452,'6c508f46d7c0e4cafd84d6207a029971cd4521891d4ddcff82f1e9ec9d915ee7']],
 ['guide/ring-08.mp3',[62252,'5fdbed16b7133585fd8f421734ca156e0dbcd8558d55415fcc5e7e8e18ad4e30']],
 ['guide/ring-09.mp3',[41228,'b71837d10bd614639f82f0a9971d3f7ba00bcce0fbec90c28d7707e3b3ef578d']],
 ['guide/ring-10.mp3',[59084,'1ec10c1631257f4eed99b6e5830c4dafb1e777a97ddb54ce3b0738e5f5935fd2']],
 ['guide/ring-11.mp3',[54764,'02ae2c1a9ccd9b3f53eb5e6c591327d9490ce430937fbdf63ecfad5606f25b06']],
 ['guide/ring-12.mp3',[48716,'4b61b2d5ab1b23f8e143ff3a4fe3da7e3e5f0cd33995f5a1e5e201c369d26e52']],
 ['guide/shops.mp3',[45836,'bf648cadacf29dffa35d3deb167b0fa39a9cea8c0ebdfdb1549449a18dbd525c']],
 ['guide/tower.mp3',[92204,'3845ad66aba36efca6980118bc7e0b19d84713a49606f15730b9bc4f661c04ff']],
 ['guide/towns.mp3',[84140,'c61937b0145e58e55d5c9c6e7d33d532e756b40289d4d3a7bc262309919e6fff']],
 ['guide/welcome.mp3',[66572,'d061f02ae870b7077665af6e23158a6138c90e66ee843939d216cbabf0a50376']],
 ['guide/wharf.mp3',[70028,'7c67030c370db3654e73b3e1b231c2186f9888f2034ae235d8c39cb155f3c0cf']],
 ['guide/wish.mp3',[70604,'b1eb75e5bcfbcb54bc9ec698b39ce5d721a8e4b9cadee27eb29ce27f951ffbbe']],
 ['media/rail.mp3',[261894,'abaec399a172f0b8adb8c49f47bc1c2f5acf8906b35c012a7219c57b23268221']],
 ['media/horse.mp3',[173026,'fc9158958ab2478c7ccd0859ba041b5e7bf8d5cc8322b7d18a8b131c0983826c']],
]);
// END asset digests

// Do not wait indefinitely for unavailable storage (private tabs, low disk).
function bounded(task,ms){
 let timer;
 return Promise.race([task,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms)})])
  .catch(()=>null).finally(()=>clearTimeout(timer))
}
function store(){
 if(!opening)opening=bounded(Promise.resolve().then(()=>caches.open(storeName)),350);
 return opening
}
async function matches(bytes,[length,sha]){
 if(bytes.byteLength!==length)return false;
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===sha
}
async function localCopy(storage,key,record){
 const hit=await storage.match(key);
 if(!hit)return null;
 const age=Date.now()-Number(hit.headers.get('x-kl-stored'));
 if(age>=0&&age<maxAge){
  const bytes=await hit.arrayBuffer();
  if(await matches(bytes,record))return new Response(bytes)
 }
 await storage.delete(key);
 return null
}
function remember(key,bytes){
 // Response copies the bytes before Web Audio or the GLB decoder can detach them.
 const response=new Response(bytes,{headers:{'x-kl-stored':String(Date.now())}});
 store().then(storage=>storage?.put(key,response)).catch(()=>{})
}
async function fromMirror(name,record,signal){
 const abort=new AbortController(),cancel=()=>abort.abort();
 const timer=setTimeout(cancel,6500);
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  const r=await fetch(mirror+'/v1/'+record[1]+'/'+name,{
   credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:abort.signal
  });
  if(r.status!==200)throw Error('Unavailable media');
  const bytes=await r.arrayBuffer();
  if(!await matches(bytes,record))throw Error('Unexpected media');
  return bytes
 }catch{
  // Do not make the visitor wait again for the same unavailable host.
  if(!signal?.aborted)remoteEnabled=false;
  return null
 }finally{
  clearTimeout(timer);signal?.removeEventListener('abort',cancel)
 }
}
export async function mediaFetch(input,options={}){
 const url=new URL(input,document.baseURI),name=url.pathname.slice(1),record=catalog.get(name);
 if(!record||url.origin!==location.origin||!globalThis.crypto?.subtle)return fetch(input,options);
 // One slot per file. A changed hash replaces the old bytes, not an entire album.
 const key=url.origin+'/'+name;
 const {signal}=options;
 if(options.cache!=='reload'){
  const storage=await store();
  const cached=storage&&await bounded(localCopy(storage,key,record),450);
  signal?.throwIfAborted?.();
  if(cached)return cached;
  if(remoteEnabled&&(name.startsWith('media/music/')||/\.(glb|bin)$/.test(name))){
   const bytes=await fromMirror(name,record,signal);
   signal?.throwIfAborted?.();
   if(bytes){remember(key,bytes);return new Response(bytes)}
  }
 }
 const r=await fetch(input,options);
 if(r.status!==200)return r;
 const data=await r.arrayBuffer();
 if(await matches(data,record).catch(()=>false))remember(key,data);
 // Preserve the original loader's fallback for incomplete or newer origin files.
 return new Response(data)
}
