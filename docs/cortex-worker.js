import {buildCortex} from './cortex.js'
self.onmessage=event=>{
  const {vertices,indices}=buildCortex(event.data)
  self.postMessage({vertices,indices},[vertices.buffer,indices.buffer])
}