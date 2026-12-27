// rustc --edition 2021 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=3 -C lto=yes -C panic=abort -C strip=symbols streets.rs
use std::cell::RefCell;
const W: usize=128;
struct Feature { kind:u8,rings:Vec<Vec<[f64;2]>> }
#[derive(Default)]
struct Plan { features:Vec<Feature>, bins:Vec<Vec<usize>>, buf:Vec<f64> }
thread_local!{static MAP:RefCell<Plan>=RefCell::new(Plan::default());}
#[no_mangle]
pub extern "C" fn init() { MAP.with(|m| m.borrow_mut().bins=vec![Vec::new();W*W]); }
#[no_mangle]
pub extern "C" fn reserve(n:usize)->*mut f64 {
 MAP.with(|m|{let mut map=m.borrow_mut();map.buf.resize(n,0.);map.buf.as_mut_ptr()})
}
#[no_mangle]
pub extern "C" fn insert(kind:u8){
 MAP.with(|m|{
  let mut map=m.borrow_mut();let mut rings=Vec::new();
  let (mut l,mut r,mut t,mut b)=(W-1,0,W-1,0);
  let mut it=map.buf.iter();
  while let Some(&size)=it.next(){
   let mut ring=Vec::new();
   for _ in 0..size as usize {
    let (Some(&x),Some(&y))=(it.next(),it.next()) else{return};
    let (u,v)=((x as usize)>>4,(y as usize)>>4);
    l=l.min(u);r=r.max(u);t=t.min(v);b=b.max(v);ring.push([x,y])
   }
   if ring.len()>=3{rings.push(ring)}
  }
  let id=map.features.len();map.features.push(Feature{kind,rings});
  for j in t..=b.min(W-1){for i in l..=r.min(W-1){map.bins[j*W+i].push(id)}}
 })
}
#[no_mangle]
pub extern "C" fn query(x:f64,y:f64)->u8 {
 if !(15.0..=1886.0).contains(&x)|| !(28.0..=1505.0).contains(&y){return 4}
 MAP.with(|m|{
  let map=m.borrow();
  for &id in map.bins[((y as usize)>>4)*W+((x as usize)>>4)].iter().rev(){
   let f=&map.features[id];let mut inside=false;
   for ring in &f.rings{
    let [mut a,mut b]=*ring.last().unwrap();
    for &[u,v] in ring{
     if (b>y)!=(v>y)&&x < (u-a)*(y-b)/(v-b)+a {inside=!inside;}
     a=u;b=v
    }
   }
   if inside{return f.kind}
  }0
 })
}
