import {renderer} from './render.js'

const poses=[
  {model:0, count:160, angles:[-.088,.259,-.143], zoom:4.064},
  {model:3, count:136, angles:[-.23,-.6,.22], zoom:3.73},
  {model:2, count:162, angles:[-.24,-.49,.45], zoom:3.38},
  {model:1, count:144, angles:[-.49,.51,-.42], zoom:3.72}
]

// Build the mesh away from the UI. The still pose stays in place until
// its moving counterpart is ready; no scene data leaves the page.
function loadGeometry(quality) {
  if(typeof Worker==='undefined')return Promise.resolve(null)
  return new Promise(resolve=>{
    let worker,timer
    function finish(value){
      clearTimeout(timer)
      if(worker)worker.terminate()
      resolve(value)
    }
    try{
      worker=new Worker(new URL('./cortex-worker.js',import.meta.url),{type:'module'})
      worker.onmessage=e=>finish(e.data)
      worker.onmessageerror=()=>finish(null)
      worker.onerror=e=>{e.preventDefault();finish(null)}
      timer=setTimeout(()=>finish(null),14000)
      worker.postMessage(quality)
    }catch{finish(null)}
  })
}

export async function sculpture(stage){
  const canvas=stage.querySelector('canvas')
  const pause=stage.querySelector('#toggle-motion')
  const next=stage.querySelector('#next-form')
  const indicator=stage.querySelector('output')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const language=document.documentElement.lang==='en'
  const names=language?['Synapse','Loop','Knot','Orbit']:['Sinapsis','Lazo','Nudo','Órbita']
  const counts=poses.map(({count})=>Math.min(count,innerWidth<620?120:Infinity))
  const low=matchMedia('(pointer:coarse)').matches
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'}))return
  const geometry=await loadGeometry(counts[0]<140 ? .5 : 1)
  let engine, lost=false, index=0, playing=!motion.matches
  let pending=0, previous=null, time=0, onScreen=true
  let spin=0, aim=0, tilt=0, tiltAim=0, grip=null, transitionTime=0
  const stop=()=>{
    cancelAnimationFrame(pending)
    pending=0
    previous=null
  }
  function invalidate(){
    if(!lost && !pending && onScreen && !document.hidden)
      pending=requestAnimationFrame(frame)
  }
  function resize(){
    const density=Math.max(1.3,Math.min(devicePixelRatio,2))
    const size=Math.min(Math.round(canvas.clientWidth*density),low?680:1024)
    if(size>0 && size!==canvas.width){
      canvas.width=canvas.height=size
      const {angles:[a,b,c],zoom}=poses[index]
      engine.draw(a+spin+.29*Math.sin(time*.35),b+tilt+.17*Math.sin(time*.52),c+(index ? .125*time : 0),zoom,time)
    }
    invalidate()
  }
  function frame(now){
    pending=0
    if(lost||!onScreen||document.hidden) return
    if(previous!==null && now-previous < (low?30:21)){invalidate();return}
    const elapsed=previous===null?0:Math.min((now-previous)/1000,.09)
    previous=now
    if(playing && !grip) time+=elapsed
    const mix=motion.matches||grip?1:1-Math.exp(-elapsed*12)
    spin+=(aim-spin)*mix
    tilt+=(tiltAim-tilt)*mix
    const {angles:[yaw,pitch,roll],zoom}=poses[index]
    const enter=motion.matches?0:Math.max(0,1-(now-transitionTime)/750)**3
    if(index===0){
      engine.draw(yaw+spin+.256*Math.sin(.29*time)+.085*enter,
        pitch+tilt+.142*Math.sin(.401*time), roll+.068*Math.sin(.41*time),zoom*(1-.05*enter),time)
    }else{
      engine.draw(yaw+spin+.29*Math.sin(time*.35)+.6*enter,
        pitch+tilt+.17*Math.sin(time*.52),
        roll+.125*time-.38*enter, zoom*(1-.135*enter),time)
    }
    if(playing || enter>0 || Math.abs(spin-aim)+Math.abs(tilt-tiltAim)>.001) invalidate()
    else previous=null
  }
  function labels(){
    canvas.setAttribute('aria-label',names[index]+(language?
      (index?' — Metal sculpture. ':' — A brain made of copper folds and blue circuits. ')+( 'Drag or use arrow keys. Press Home to recenter.'):
      (index?' — Escultura metálica. ':' — Cerebro con pliegues de cobre y circuitos azules. ')+('Arrastra o usa las flechas para girar. Pulsa Inicio para centrar.')))
    const label=playing?(language?'Pause rotation':'Pausar giro'):(language?'Play rotation':'Activar giro')
    pause.setAttribute('aria-label',label)
    pause.title=label
    pause.dataset.playing=String(playing)
    indicator.textContent=names[index]
    const nextName=names[(index+1)%poses.length]
    const nextAction=language?'Show '+nextName:'Ver '+nextName
    next.setAttribute('aria-label',nextAction)
    next.title=nextAction
  }
  function fallback(){
    lost=true
    stop()
    stage.classList.remove('ready')
    stage.querySelector('figcaption').hidden=true
  }
  function setup(){
    const {model}=poses[index]
    try {engine=renderer(canvas,model,counts[index],geometry)} catch {engine=null}
    if(!engine){fallback();return}
    lost=false
    stage.classList.add('ready')
    stage.querySelector('figcaption').hidden=false
    transitionTime=motion.matches?0:performance.now()-300
    labels()
    resize()
  }
  setup()
  if(!engine) return
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting
    if(onScreen) invalidate()
    else stop()
  }).observe(stage)
  document.addEventListener('visibilitychange',()=>document.hidden?stop():invalidate())
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
  canvas.addEventListener('webglcontextrestored',setup)
  motion.addEventListener('change',()=>{
    playing=!motion.matches
    labels()
    invalidate()
  })
  pause.onclick=()=>{playing=!playing;labels();invalidate()}
  next.onclick=()=>{
    index=(index+1)%poses.length
    engine.change(poses[index].model,counts[index])
    spin=aim=tilt=tiltAim=time=0
    transitionTime=performance.now()
    labels()
    invalidate()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,spin,tilt}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(grip?.id!==e.pointerId) return
    aim=grip.spin+3.8*(e.clientX-grip.x)/canvas.clientWidth
    tiltAim=grip.tilt+3.8*(e.clientY-grip.y)/canvas.clientWidth
    invalidate()
  })
  canvas.addEventListener('lostpointercapture',()=>{grip=null;invalidate()})
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)) return
    e.preventDefault()
    if(e.key==='Home') spin=aim=tilt=tiltAim=time=0
    if(e.key==='ArrowRight') aim+=.26
    if(e.key==='ArrowLeft') aim-=.26
    if(e.key==='ArrowDown') tiltAim+=.26
    if(e.key==='ArrowUp') tiltAim-=.26
    invalidate()
  })
}
