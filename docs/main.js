import {quote,menu,matchFilters} from './models.js'

const $=selector=>document.querySelector(selector)
const list=selector=>[...document.querySelectorAll(selector)]
const en=document.documentElement.lang==='en'
const t=(es,english)=>en?english:es
const cards=list('details')
const toggle=list('[data-filter]')
const language=$('#language')
const switchTarget=language.href

function quantity(value){
  const {missing,plans,best}=quote(value)
  $('#minus').disabled=missing===1
  $('#plus').disabled=missing===24
  $('#missing').textContent=missing
  const ceiling=Math.max(...plans.map(p=>p.total))
  for(const p of plans){
    const bar=$('[data-plan="'+p.key+'"]')
    bar.dataset.best=p.key===best.key
    bar.querySelector('i').style.width=(100*p.total/ceiling)+'%'
    bar.querySelector('strong').textContent='$'+p.total
  }
  const unit=t(missing===1?'tarjeta':'tarjetas',missing===1?'card':'cards')
  const left=best.extra?t(best.extra===1?'sobra 1':'sobran '+best.extra,best.extra+' left over'):t('sin sobrantes','none left over')
  $('#choice').textContent=t(
    `${best.key} cubre ${missing} ${unit} por $${best.total} MXN. ${left.charAt(0).toUpperCase()+left.slice(1)}.`,
    `${best.key} covers ${missing} ${unit} for MXN $${best.total}, with ${left}.`)
}
$('#minus').onclick=()=>quantity(Number($('#missing').textContent)-1)
$('#plus').onclick=()=>quantity(Number($('#missing').textContent)+1)
quantity(5)

const requestButtons=list('[data-action]')
function preference(value){
  const state=menu(value)
  $('.receipt').dataset.state=value
  const quotes={
    menu:t('“Las tortitas llevan un puñado de microverdes.”','“We serve corn cakes with a handful of microgreens.”'),
    asked:t('“¿Me compartes la ficha de los microverdes?”','“Could you send me the product sheet for the microgreens?”'),
    out:t('“Prefiero que ya no me manden información.”','“Please stop sending me information.”')
  }
  $('.receipt p').textContent=quotes[value]
  for(const button of requestButtons)button.setAttribute('aria-pressed',String(button.dataset.action===value))
  if(state.blocked){
    $('#consent').textContent=t('Solicitud retirada. Se descarta cualquier borrador y se excluye la cuenta.','Request withdrawn. Drop any draft and exclude the account.')
  }else if(state.canReview){
    $('#consent').textContent=t('Hay una solicitud. Verifica la fuente y confirma el permiso antes de redactar.','A request is present. Verify the source and confirm permission before drafting.')
  }else{
    $('#consent').textContent=t('Solo hay una mención. Sin solicitud, el borrador queda bloqueado.','A mention alone leaves the draft locked. No request was made.')
  }
}
for(const button of requestButtons){button.disabled=false;button.onclick=()=>preference(button.dataset.action)}

function updateLinks(id){
  const suffix=id&&id!=='inicio'?'#'+id:''
  language.href=switchTarget+suffix
}
function filter(key){
  let n=0
  for(const item of cards){
    const show=matchFilters(item.dataset.tags,key)
    item.hidden=!show
    if(show) n++
    else item.open=false
  }
  for(const button of toggle) button.setAttribute('aria-pressed',String(button.dataset.filter===key))
  $('#count').textContent=n+' / '+cards.length
}
const view=$('#view-mode')
view.onclick=()=>{
  const compact=$('#collection').classList.toggle('compact')
  view.textContent=compact?t('Vista de galería','Gallery view'):t('Vista de lista','List view')
}
$('.toolbar').hidden=false
for(const button of toggle){
  button.onclick=()=>{
    filter(button.dataset.filter)
    history.replaceState(null,'','#proyectos')
    updateLinks('proyectos')
  }
}

function revealHash(){
  const id=location.hash.slice(1)
  const current=cards.find(c=>c.id===id)
  if(current) {
    if(current.hidden) filter('all')
    current.open=true
    current.scrollIntoView({behavior:'instant',block:'start'})
  }
  updateLinks(document.getElementById(id)?id:null)
}
for(const item of cards){
  item.addEventListener('toggle',()=>{
    if(item.open && !item.hidden){
      if(location.hash!=='#'+item.id) history.replaceState(null,'','#'+item.id)
      updateLinks(item.id)
    }else if(location.hash==='#'+item.id){
      history.replaceState(null,'','#proyectos')
      updateLinks('proyectos')
    }
  })
}
window.addEventListener('hashchange',revealHash)
revealHash()
let clear,copySequence=0
function dismissNotice(){
  copySequence++
  clearTimeout(clear)
  $('#copied').textContent=''
}
document.addEventListener('click',event=>{
  if(!event.target.closest('[data-copy]')) dismissNotice()
},true)
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'||event.key==='Tab')dismissNotice()
})
window.addEventListener('hashchange',dismissNotice)
if(navigator.clipboard?.writeText){
  for(const button of list('[data-copy]')){
    button.hidden=false
    button.onclick=async ()=>{
      const request=++copySequence
      const link=new URL(location.href)
      link.hash=button.dataset.copy==='inicio'?'':button.dataset.copy
      link.search=''
      try{
        await navigator.clipboard.writeText(link.href)
        if(request!==copySequence)return
        $('#copied').textContent=t('Enlace copiado','Link copied')
      }catch{
        if(request!==copySequence)return
        $('#copied').textContent=t('Puedes copiar el enlace de la barra de direcciones.','Use the address bar to copy the link.')
        history.replaceState(null,'',link.href)
        updateLinks(button.dataset.copy)
      }
      clearTimeout(clear)
      clear=setTimeout(dismissNotice,1950)
    }
  }
}
if('IntersectionObserver' in window){
  const sections=list('.block')
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('in-view')
      observer.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px -3% 0px'})
  for(const section of sections) observer.observe(section)
  const anchors=list('.head nav a')
  const track=()=>{
    const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.38).at(-1)
    for(const item of anchors){
      if(current&&item.hash==='#'+current.id)item.setAttribute('aria-current','location')
      else item.removeAttribute('aria-current')
    }
  }
  window.addEventListener('scroll',track,{passive:true})
  track()
}
import('./sculpture.js').then(({sculpture})=>sculpture($('.sculpture'))).catch(()=>{
  // Static SVG remains available if graphics are unsupported.
  $('.sculpture').classList.remove('ready')
  $('.sculpture figcaption').hidden=true
})
