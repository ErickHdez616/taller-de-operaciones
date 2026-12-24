import {buildFins} from './docs/form.js'

export function fallback(){
  const count=116, {vertices}=buildFins(2,count)
  const path=[]
  const rotate=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
  for(let i=0;i<count;i++){
    const points=[]
    let z=0
    for(let j=0;j<24;j++){
      const k=(i*168+72+j)*8
      let [a,b,c]=vertices.slice(k,k+3)
      ;[a,c]=rotate(a,c,-.24)
      ;[b,c]=rotate(b,c,-.49)
      ;[a,b]=rotate(a,b,.45)
      z+=c
      points.push([500+(a*1690)/(6-c),500-(b*1690)/(6-c)].map(Math.round).join(','))
    }
    path.push({z,d:`<path d="M${points.join(' ')}Z"/>`})
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" aria-hidden="true">
<defs><linearGradient id="metal" x2=".6" y2="1"><stop stop-color="#fafafa"/><stop offset=".34" stop-color="#555"/><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="#414141"/></linearGradient></defs>
<g stroke="url(#metal)" stroke-width="3" stroke-linejoin="round" fill="#101012">${path.sort((a,b)=>a.z-b.z).map(p=>p.d).join('\n')}</g></svg>`
}
