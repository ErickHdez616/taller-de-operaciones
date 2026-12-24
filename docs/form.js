/**
 * A closed sweep of individually machined fins. A periodic local frame
 * aligns each rounded rectangle with the tangent of a smooth space curve.
 * Coordinates in model units, normals of length 1. Interleaved output.
 */
const tau = 2 * Math.PI
const {sin, cos, PI, hypot} = Math
const sub = (a,b) => a.map((x,i)=>x-b[i])
const unit = v => { const len=hypot(...v); return v.map(x=>x/len) }
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a]
const sum = (a,b,m,n) => a.map((x,i)=>m*x+n*b[i])

function center(t, model){
  if(model===2) return [
    .45*sin(t)+.82*sin(2*t),
    .45*cos(t)-.82*cos(2*t),
    -.38*sin(3*t)
  ]
  if(model===3) return [1.1*cos(t), .61*sin(2*t), .52*sin(t)]
  const radius = .91+.055*cos(3*t)
  return [radius*cos(t),radius*sin(t),.33*sin(2*t+.56)]
}

export function buildFins(model=2,count=162){
  if(![1,2,3].includes(model) || !Number.isInteger(count) || count<36 || count>320)
    throw new RangeError('Shape or fin count out of range')
  const vertices=[], indices=[]
  const cornerSteps=5, points=4*(cornerSteps+1), step=tau/count
  for(let i=0;i<count;i++){
    const t=i*step, origin=center(t,model)
    const velocity=sub(center(t+step/2,model),center(t-step/2,model))
    const along=unit(velocity)
    const outward=unit(cross(along,[0,0,1]))
    const up=cross(along,outward)
    const twist=(model===2?t:t*1.5)+.17*sin(3*t)+.65
    const a=sum(outward,up,cos(twist),sin(twist))
    const b=sum(outward,up,-sin(twist),cos(twist))
    const width=model===1 ? .435:.30
    const height=model===1 ? .168:.140
    const corner=.073
    const half=.31*hypot(...velocity)
    const bevel=half*.36
    const first=vertices.length/8
    // Follow the section from the lower face to the upper face.
    for(let band=0;band<=6;band++){
      const end=band===6||band===0
      const side=Math.sign(band-3)
      const angle=[-PI/2,-PI/2,-PI/4,0,PI/4,PI/2,PI/2][band]
      const depth=band===3?0:side*(half-bevel)+bevel*sin(angle)
      const radius=corner-bevel*(1-cos(angle))
      for(let q=0;q<4;q++){
        for(let k=0;k<=cornerSteps;k++){
          const v=(q+k/cornerSteps)*PI/2
          const x=(q===0||q===3?1:-1)*(width-corner)+radius*cos(v)
          const y=(q<2?1:-1)*(height-corner)+radius*sin(v)
          const offset=sum(a,b,x,y)
          const normal=sum(sum(a,b,cos(v),sin(v)),along,cos(angle),sin(angle))
          const p=origin.map((o,j)=>o+along[j]*depth+(end ? 0 : offset[j]))
          const index=vertices.length/8
          vertices.push(...p,...normal,end ? .003 : band===1 || band===5 ? .105 : 1, (i%7)/7)
          const next=index+((index-first+1)%points===0?1-points:1)
          if(band===0) indices.push(index,next+points,index+points)
          else if(band===5) indices.push(index,next,index+points)
          else if(band!==6) indices.push(index,next,index+points,next,next+points,index+points)
        }
      }
    }
  }
  return {vertices:new Float32Array(vertices), indices:new Uint16Array(indices)}
}
