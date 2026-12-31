import {postcard,restoreView} from './memories/card.js';
import {celebration} from './memories/party.js';

export function createMemories(api){
 const sheet=document.createElement('link');
 sheet.rel='stylesheet';sheet.href=new URL('./memories/memories.css?winter30',import.meta.url);
 document.head.append(sheet);
 const card=postcard(api),party=celebration(api);
 return {
  openCard:card.open,openCelebration:party.open,restore:()=>restoreView(api),
  // Both WebGPU and WebGL must be copied synchronously in the render task.
  update(){card.capture();party.update()}
 }
}
