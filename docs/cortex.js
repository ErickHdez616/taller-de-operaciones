// Two cortical surfaces on a subdivided icosahedron. X separates the
// hemispheres, Y points up and +Z points towards the frontal pole.
const {PI,cos,sin,abs,exp,max,min,sqrt,hypot,pow,atan2}=Math
const TAU=PI*2
const delta=(a,b)=>a.map((v,i)=>v-b[i])
const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=p=>{const m=hypot(...p);return p.map(x=>x/(m||1))}
const cap=(t,a=0,b=1)=>min(b,max(a,t))
const smooth=(a,b,t)=>{let h=cap((t-a)/(b-a));return h*h*(3-2*h)}
const bell=t=>exp(-t*t)
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]

function pathTube(add,ring,curve,radius,n,facets,type,anodized,closed=false){
  let prev=0,axis=null
  for(let j=0;j<=n;j++){
    const t=j/n,c=curve(t)
    let dir=unit(delta(curve(closed?t+.001:min(1,t+.001)),curve(closed?t-.001:max(0,t-.001))))
    if(!axis)axis=abs(dir[1])>.9?[1,0,0]:[0,1,0]
    const side=unit(cross(dir,axis))
    axis=unit(cross(side,dir))
    const r=typeof radius==='number'?radius:radius(t)
    let offset
    for(let i=0;i<facets;i++){
      const a=TAU*i/facets, norm=axis.map((v,k)=>v*cos(a)+side[k]*sin(a))
      const idx=add(c.map((v,k)=>v+norm[k]*r),norm,type,anodized)
      if(!i)offset=idx
    }
    if(j)ring(prev,offset,facets)
    prev=offset
  }
}


function globe(level){
  const f=(1+sqrt(5))/2
  const points=[[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]].map(unit)
  let faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
  const parents=[]
  let coarseFaces
  let length
  for(let i=0;i<level;i++){
    const edges=new Map(),out=[]
    const midpoint=(a,b)=>{
      const k=min(a,b)*100000+max(a,b)
      if(edges.has(k))return edges.get(k)
      const idx=points.length
      points.push(unit(mix(points[a],points[b],.5)))
      edges.set(k,idx)
      if(i>=5)parents.push([a,b])
      return idx
    }
    for(const [a,b,c] of faces){
      const x=midpoint(a,b),y=midpoint(b,c),z=midpoint(c,a)
      out.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])
    }
    faces=out
    if(i===4){length=points.length;coarseFaces=faces}
  }
  return {points,faces,parents,length,coarseFaces}
}

// A local activator and a more diffuse inhibitor create meandering folds.
// Computing at the coarser level keeps both detail settings in register.
function folds(sphere,random){
  const {length:n,points,parents}=sphere
  const edges=new Uint16Array(6*n)
  const degrees=new Uint8Array(n)
  for(const [a,b] of parents){
    edges[a*6+degrees[a]++]=b
    edges[b*6+degrees[b]++]=a
  }
  const diffuse=(x,y,rate)=>{
    for(let i=0;i<n;i++){
      const j=i*6
      let avg=x[edges[j]]+x[edges[j+1]]+x[edges[j+2]]+x[edges[j+3]]+x[edges[j+4]]
      if(i>=12)avg+=x[edges[j+5]]
      y[i]=x[i]+rate*(avg/degrees[i]-x[i])
    }
  }
  let a=new Float32Array(n),b=a.slice(),u=a.slice(),v=a.slice()
  for(let j=0;j<n;j++)a[j]=random()-.487
  for(let i=0;i<94;i++){
    diffuse(a,u,.525)
    if(i%4===0){
      diffuse(a,v,.94)
      diffuse(v,b,.94)
      for(let pass=1;pass<7;pass++){
        diffuse(b,v,.94)
        diffuse(v,b,.94)
      }
    }
    for(let j=0;j<n;j++){
      const p=a[j],q=b[j]
      a[j]=u[j]+.248*(p-p*p*p-1.65*q+.029)
    }
  }
  const raw=new Float32Array(points.length)
  raw.set(a)
  for(let j=0;j<parents.length;j++){
    const [p,q]=parents[j]
    raw[j+n]=(a[p]+a[q])*.5
  }
  return raw
}

function hemisphere([q,w,d],sign){
  const x=.009+1.099*pow((q+1)*.5,2.08)
  const y=.295+.813*w*(1.065-.125*x)+.026*d+.063*d*d
  const z=1.169*d*(1.086-.209*x)-.035-.075*w
  return [sign*(x*(1-.068*z*z)+.008*sin(12*y+3*z)+.008*sin(z*7-2*y)), y+.037*sin(x*3.7-2*z)+.052*bell((d-.73)*4),z]
}
function hemiNormal([q,w,d],sign){
  return unit([sign*(q-.19+.053*d)*1.24,w*1.094,d*.78])
}
function angled(a,b){return [sin(a),cos(a)*sin(b),cos(a)*cos(b)]}
function point(a,b,offset=0){
  const p=angled(a,b),n=hemiNormal(p,1)
  return hemisphere(p,1).map((x,i)=>x+offset*n[i])
}
const cache=new Map()
export function buildCortex(quality=1){
  if(![.5,1].includes(quality))throw new RangeError('Detail level')
  if(cache.has(quality))return cache.get(quality)
  const verts=[],ids=[]
  const add=(p,n,tag,tone)=>{const index=verts.length/8;verts.push(...p,...n,tag,tone);return index}
  function ring(a,b,len,wrap=true){
    for(let i=0;i<len-(wrap?0:1);i++){
      const j=(i+1)%len
      ids.push(a+i,a+j,b+i,b+i,a+j,b+j)
    }
  }
  const tube=(...args)=>pathTube(add,ring,...args)
  let seed=79315
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const sph=globe(6)
  const field=folds(sph,random)
  const surface=(pts,faces,tag)=>{
    const base=verts.length/8
    const normals=pts.map(()=>[0,0,0])
    for(const [a,b,c] of faces){
      const p=pts[a][0],q=pts[b][0],r=pts[c][0]
      const n=cross(delta(p,q),delta(p,r))
      for(const k of [a,b,c]){
        normals[k][0]+=n[0];normals[k][1]+=n[1];normals[k][2]+=n[2]
      }
      ids.push(a+base,b+base,c+base)
    }
    pts.forEach(([p,tone],i)=>add(p,unit(normals[i]),tag,tone))
  }
  for(const sign of [-1,1]){
    const pts=(sign===-1?sph.points:sph.points.slice(0,sph.length)).map((direction,k)=>{
      const p=hemisphere(direction,sign),n=hemiNormal(direction,sign)
      const [q,w,d]=direction
      const lateral=.106*bell((w+.105-.23*d-.064*sin(d*8))/.079)*smooth(.21,.65,q)*smooth(-.74,-.26,d)
      const central=.063*bell((d-.081+.24*q-.052*sin(q*8))/.062)*smooth(.08,.63,w)
      const h=field[k]
      const ridge=smooth(-.621,.096,h)
      const tone=.033+.967*smooth(-.57,.549,h)
      const inset=sign===-1?.074*(ridge-.76)+.053*h-lateral-central:-.016+.009*h
      return [p.map((x,i)=>x+n[i]*inset*(i?1:smooth(.015,.21,abs(p[0])))),sign===-1?tone:.42]
    })
    surface(pts,sign===-1?sph.faces:sph.coarseFaces,sign===-1?6:7)
  }
  // A right-hand rack of metal laminations, interrupted by groups of
  // printed traces. Tracks share the ellipsoid's surface coordinates.
  const fine=quality===1
  const rails=fine?47:38
  for(let i=0;i<rails;i++){
    const a=-1.01+2.50*(i+.5)/rails
    const depth=.015+.009*random()
    const wave=b=>.058*sin(2*b-.33)+.048*sin(4.8*b+.5)*cos(a)
    const circuit=i%9===1||i%17===3
    const arc=(b,off)=>point(a+wave(b),b,off)
    const start=-.94+.17*random()
    const end=3.62+.47*random()
    const breaks=[start,start+.68+random()*.52,start+2.04+random()*.48,start+3.25+random()*.5,end]
    const route=(b,r)=>{
      const skew=.085*(cap((b-.81)/.12)-cap((b-.99)/.115))-.096*(cap((b-1.99)/.15)-cap((b-2.72)/.165))
      return point(a+wave(b)+skew,b,r)
    }
    for(let k=0;k<4;k++){
      const gap=.022+.16*random()
      const a0=breaks[k]+gap,b0=breaks[k+1]
      const len=max(4,Math.round((b0-a0)*(fine?24:17)))
      const tag=circuit&&k!==3?4:(i%7===4?8:3)
      const radius=(.011+.005*random())*cos(a*.88)
      tube(t=>route(a0+(b0-a0)*t,depth),radius,len,fine?8:6,tag,.48+.49*random())
      if((k+i)%6===0)tube(t=>route(a0+.01+(b0-a0-.02)*t,depth+radius),.0028,len,4,4,.94)
      if(i%3!==1){
        const u=route(a0,depth)
        const n=hemiNormal(angled(a+wave(a0),a0),1)
        const X=unit(cross(n,abs(n[0])>.94?[0,0,1]:[1,0,0])),Y=unit(cross(X,n))
        const r=radius*1.08
        tube(t=>u.map((x,j)=>x+n[j]*.005+r*(X[j]*cos(t*TAU)+Y[j]*sin(t*TAU))),radius*.39,10,5,k%2===0?4:5,.91,true)
      }
    }
  }
  // Strips on the outer rim and across the lateral lobes.
  for(let j=0;j<17;j++){
    const a=j/17*TAU
    tube(u=>point(.789+.666*u,a+sin(PI*u)*.33,.056),u=>.003+.009*sin(PI*u),24,6,j%3===1?4:3,.95)
  }

  // The die sits on a tangent plane with four banks of contacts.
  // The etched monogram uses the same proportions as the favicon.
  {
    const a=.452,b=.315
    const normal=unit(cross(delta(point(a+.001,b),point(a-.001,b)),delta(point(a,b+.001),point(a,b-.001))))
    const xaxis=unit(delta(point(a+.001,b),point(a-.001,b)))
    const yaxis=unit(cross(normal,xaxis))
    const origin=point(a,b,.039)
    const local=(x,y,z)=>origin.map((v,j)=>v+x*xaxis[j]+y*yaxis[j]+z*normal[j])
    function tile(x,y,z,w,h,depth,tag,tone,cut=.012){
      const ringAt=z=>[[-w+cut,-h],[w-cut,-h],[w,-h+cut],[w,h-cut],[w-cut,h],[-w+cut,h],[-w,h-cut],[-w,-h+cut]].map(([u,v])=>local(x+u,y+v,z))
      const upper=ringAt(z),lower=ringAt(z-depth)
      const head=verts.length/8
      for(let k=0;k<8;k++)add(upper[k],normal,tag,tone)
      for(let k=1;k<7;k++)ids.push(head,head+k,head+k+1)
      for(let k=0;k<8;k++){
        const m=(k+1)%8
        const n=unit(cross(delta(upper[m],upper[k]),normal))
        const start=verts.length/8
        for(const vert of [upper[k],upper[m],lower[k],lower[m]])add(vert,n,3,.89)
        ids.push(start,start+1,start+2,start+1,start+2,start+3)
      }
    }
    tile(0,0,.013,.223,.224,.13,7,.95,.023)
    tile(0,0,.020,.192,.192,.022,8,.86)
    tile(0,0,.025,.188,.188,.014,7,.68)
    tile(0,0,.035,.166,.166,.02,8,.89)
    tile(0,0,.039,.157,.157,.012,7,.47)
    for(let k=0;k<4;k++){
      const q=PI*.5*k
      for(let j=-6;j<=6;j++){
        const u=j*.0291
        tube(t=>local(.211*cos(q)-u*sin(q)+.083*t*cos(q),.211*sin(q)+u*cos(q)+.083*t*sin(q),.012-.086*t*t),.006,6,6,k%2?3:8,.99)
      }
    }
    const draw=(x,y)=>local((x-25)*.00425,(15-y)*.00425,.041)
    for(const [x,y,z,w] of [[2.3,4.5,21.6,4.5],[2.2,14.5,21.5,14.5],[2,24.5,18,24.5],[29.9,3,25.1,25.6],[45.9,3,41.1,25.6],[28.5,14.6,43.5,14.6]]){
      tube(t=>draw(x+(z-x)*t,y+(w-y)*t),.01,2,8,4,1.22)
    }
  }

  // Folia of the smaller cerebellar lobes. Each section sweeps once
  // around a tilted oval, with the center of the strip pulled inward.
  for(let j=0;j<26;j++){
    const level=(j+.5)/26
    const width=sqrt(1-(2*level-1)**2)
    const y=-.815+level*.626
    tube(u=>{
      const t=TAU*u,x=.68*width*cos(t)
      return [x,y+.058*sin(t)+.041*cos(t*4)*width,-.461+.51*sin(t)*width+.078*bell(x/.116)]
    },.018,70,6,3,.94,true)
  }
  // The medulla narrows into a twisting mechanical harness.
  const stem=(t,a,girth=1)=>{
    const r=(.145+.168*bell((t-.116)/.21)+.101*bell((t-.39)/.115))*(1+.07*cos(5*a))*girth
    return [r*cos(a),.031-1.226*t,-.041+r*sin(a)+.11*sin(PI*t)-.242*t]
  }
  const cables=fine?38:32
  for(let j=0;j<cables;j++){
    const a=TAU*j/cables
    const d=.02*random()
    tube(t=>stem((.98+d)*t,a+.865*t),t=>.010+.017*(1-t),41,7,j%9===0?4:3,.90)
  }
  for(let j=0;j<7;j++){
    tube(u=>stem(.638+j*.056,TAU*u,1.12),j===2||j===6?.011:.027,54,7,j===2?4:3,.86,true)
  }
  const geometry={vertices:new Float32Array(verts),indices:new Uint32Array(ids)}
  cache.set(quality,geometry)
  return geometry
}
