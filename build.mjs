import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {icon,mark} from './icons.mjs'
import {fallback} from './fallback.mjs'
import {quote} from './docs/models.js'

const base='https://erickhdez616.github.io/'
const source='https://github.com/ErickHdez616'
const slug='taller-de-operaciones'
const root=new URL('./docs/',import.meta.url)
const data=JSON.parse(readFileSync(new URL('./works.json',import.meta.url),'utf8'))
export function page(en=false){
  const i=Number(en)
  const t=(es,english)=>en?english:es
  const url=en?'../':'./'
  const language=t('es-MX','en')
  const title=t('Erick Hernández — Software, datos e IA aplicada','Erick Hernández — Software, data and applied AI')
  const description=t(
    'Explora mis proyectos de software, datos e inteligencia artificial. Prueba dos decisiones de negocio con datos ficticios y consulta cómo medí cada resultado.',
    'Explore my software, data and AI projects. Try two business decisions with fictional data, then follow each result to the tests and source code.')
  const exercises={
    'anaquel-claro':['handout','Hoja práctica','Worksheet'],
    'catalogo-por-lotes':['doble','Caja 2D','2D checkout'],
    'lista-al-cierre':['modulo','Diez sesiones','Ten sessions']
  }
  function explore(key){
    if(!Object.hasOwn(exercises,key))return ''
    const [folder,es,eng]=exercises[key]
    const link=base+key+'/'+folder+'/'+(en?'?lang=en':'')
    return `\n          <a href="${link}">${t(es,eng)} ${icon('arrow')}</a>`
  }
  const index=data.map(([key,symbol,tags,tech,label,question,result,task,english,spanish=''],j)=>{
    const lang=english==='english'?'EN':en&&!english?'ES':''
    const suffix=en&&english!=='english'?english:spanish
    const visit=base+key+'/'+suffix
    const call=t('Abrir demo','Try demo')+(lang?' · '+lang:'')
    const number=String(j+1).padStart(2,'0')
    return `<details data-tags="${tags}" id="${key}">
      <summary>
        <span class="mini-icon">${icon(symbol)}</span>
        <span class="line-copy"><span class="project-title">${label[i]}</span><span class="subline">${question[i]}</span></span>
        <span class="expand">${icon('plus')}</span>
      </summary>
      <div class="detail">
        <div class="capt">${number}  /  ${tech}</div>
        <p>${result[i]}</p>
        <p class="tip">${task[i]}</p>
        <div class="actions">
          <a class="bright" href="${visit}" aria-label="${call} · ${label[i]}">${call} ${icon('arrow')}</a>
          <a href="${source}/${key}" aria-label="${t('Código','Source')} · ${label[i]}">${t('Código','Source')} ${icon('arrow')}</a>${key==='fisica-en-ruta'?`\n          <a href="${base}${key}/turn/" lang="en">p5.js lesson ${icon('arrow')}</a>`:''}${key==='guia-de-tallas'?`\n          <a href="${base}${key}/medicion/" lang="es">${t('Comparar visitas','Analytics · ES')} ${icon('arrow')}</a>`:''}${key==='buzon-de-prueba'?`\n          <a href="${source}/${key}/blob/main/lesson.ipynb" lang="en">Notebook ${icon('arrow')}</a>`:''}${key==='lista-al-cierre'?`\n          <a href="${base}${key}/${i?'?lang=en':''}#workshop">${t('Taller de 90 min','90-minute workshop')} ${icon('arrow')}</a>`:''}${key==='la-caja-de-fruta'?`\n          <a href="${base}${key}/qa/" lang="en">QA lab ${icon('arrow')}</a>`:''}${explore(key)}
          <button type="button" class="copy" data-copy="${key}" aria-label="${t('Copiar enlace de','Copy link for')} ${label[i]}" hidden>${icon('copy')}</button>
        </div>
      </div>
    </details>`
  }).join('\n')
  const filters=[
    ['all','Todos','All'],['ai','IA','AI'],['operations','Operaciones','Operations'],
    ['sales','Ventas','Sales'],['data','Datos','Data'],['software','Software','Software'],['teaching','Talleres','Workshops']]
  const group=filters.map(([id,es,eng])=>`<button type="button" data-filter="${id}" aria-pressed="${id==='all'}">${t(es,eng)}</button>`).join('')
  const route=(id,fragment='')=>base+data[id][0]+'/'+(en?'?lang=en':'')+fragment
  const workshop=(id,min)=>`<div class="actions">
    <a class="bright" href="${route(id)}" aria-label="${t('Demo completa','Full demo')} · ${data[id][4][i]}">${t('Demo completa','Full demo')} ${icon('arrow')}</a>
    <a href="${route(id,'#workshop')}" aria-label="${t('Taller','Workshop')} · ${data[id][4][i]}">${t('Taller','Workshop')} · ${min} min ${icon('arrow')}</a>
  </div>`
  const opening=quote(5)
  const bars=opening.plans.map(p=>`<div class="bar" data-plan="${p.key}" data-best="${opening.best.key===p.key}">
     <span>${p.key}</span><div class="rail"><i></i></div><strong>$${p.total}</strong>
   </div>`).join('')
  const states=['menu','asked','out'].map((id,k)=>`<button type="button" disabled data-action="${id}" aria-pressed="${k===0}">${t(['Solo menú','Solicitud','Baja'],['Menu','Requested','Opt-out'])[k]}</button>`).join('')
  const profile=t('Perfil','About')
  const cases=t('Casos','Cases')
  const archive=t('Proyectos','Projects')
  const named=t('Erick Hernández, ir al inicio','Erick Hernández, back to top')
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#080809">
  <meta name="referrer" content="no-referrer">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}${slug}/perfil.jpg">
  <meta property="og:image:alt" content="Erick Hernández">
  <meta property="og:url" content="${base}${slug}/${en?'en/':''}">
  <link rel="icon" href="${url}mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${url}design.css">
  <link rel="alternate" hreflang="${t('en','es-MX')}" href="${en?'../':'en/'}">
  <script type="module" src="${url}main.js"></script>
</head>
<body id="inicio">
<a class="skip" href="#main">${t('Ir al contenido','Skip to content')}</a>
<header>
  <div class="bound head">
    <a href="#inicio" class="identity" aria-label="${named}">${mark}</a>
    <nav aria-label="${t('Secciones','Sections')}">
      <a href="#casos">${cases}</a><a href="#proyectos">${archive}</a><a href="#perfil">${profile}</a>
    </nav>
    <div class="tools">
      <a class="switch" id="language" href="${en?'../':'en/'}" lang="${t('en','es')}" hreflang="${t('en','es')}" aria-label="${t('English version','Versión en español')}">${icon('circle')}${t('EN','ES')}</a>
      <a class="profile-link" href="${source}" aria-label="${t('Perfil de código de Erick','Erick’s code profile')}">GitHub ${icon('arrow')}</a>
    </div>
  </div>
</header>
<main id="main">
  <section class="bound hero" aria-labelledby="name">
    <div class="intro">
      <div class="capline"><a class="photo" href="#perfil" aria-label="${profile}"><img width="40" height="40" src="${url}perfil.jpg" alt=""></a>
        <span>${t('Software, datos e IA aplicada','Software, data & applied AI')}</span>
      </div>
      <h1 id="name">Erick<br><span>Hernández</span></h1>
      <p>${t('Construyo herramientas para decidir qué comprar, qué automatizar y cuándo conviene que una persona revise el resultado.','I build tools to help teams decide what to buy, what to automate and when a person should step in.')}</p>
      <div class="hero-actions">
        <a class="primary" href="#casos">${t('Probar dos casos','Try two cases')} ${icon('down')}</a>
        <a class="secondary" href="#proyectos">${t('Ver proyectos','View projects')} <span>${String(data.length).padStart(2,'0')}</span></a>
      </div>
    </div>
    <figure class="sculpture">
      <img class="fallback" src="${url}nudo.svg" alt="" height="880" width="880">
      <canvas width="850" height="850" tabindex="0" role="img" aria-label="${t('Escultura metálica en 3D. Arrastra o usa las flechas para girar. Pulsa Inicio para centrar.','3D metal sculpture. Drag or use arrow keys to turn. Press Home to recenter.')}"></canvas>
      <figcaption hidden>
        <button id="toggle-motion" type="button" aria-label="${t('Pausar giro','Pause rotation')}">${icon('play')}${icon('pause')}</button>
        <output>${t('Nudo','Knot')} / 01</output>
        <button type="button" id="next-form" aria-label="${t('Cambiar forma','Change shape')}">${icon('next')}</button>
      </figcaption>
    </figure>
  </section>
  <section class="bound block cases" id="casos" aria-labelledby="cases-title">
    <div class="section-title">
      <div><div class="eyebrow">01 <span></span> ${t('Casos interactivos','Interactive cases')}</div>
      <h2 id="cases-title">${t('Dos decisiones<br>de todos los días.','Two everyday<br>decisions.')}</h2></div>
      <p>${t('Cambia un dato y revisa el resultado. Los ejemplos son ficticios y se ejecutan en tu navegador.','Change one detail and check the result. Both examples use fictional data and run in your browser.')}</p>
    </div>
    <div class="featured">
      <article id="compra">
        <div class="eyebrow">${icon('boxes')} ${t('Compras','Purchasing')} · A001</div>
        <h3>${t('¿Qué paquete<br>requiere menos dinero?','Which pack<br>costs less today?')}</h3>
        <p>${t('N vende 12 tarjetas a $8 cada una. S vende 5 a $10 cada una y cobra $5 por envío. Los paquetes son indivisibles.','N sells 12 cards at $8 each. S sells 5 at $10 each, plus $5 per order for shipping. Cards only come in full packs.')}</p>
        <div class="interactive">
          <div class="quantity">
            <span>${t('Tarjetas que faltan','Cards needed')}</span>
            <div class="step">
              <button type="button" id="minus" aria-label="${t('Una tarjeta menos','One fewer card')}" disabled>${icon('minus')}</button>
              <span id="missing">5</span>
              <button type="button" id="plus" aria-label="${t('Una tarjeta más','One more card')}" disabled>${icon('plus')}</button>
            </div>
          </div>
          <div class="plot" aria-label="${t('Importe en pesos mexicanos','Total in Mexican pesos')}">${bars}</div>
          <output id="choice" aria-live="polite">${t('S cubre las 5 tarjetas por $55 MXN, sin sobrantes.','S covers 5 cards for MXN $55, with none left over.')}</output>
        </div>
        ${workshop(0,30)}
      </article>
      <article id="permiso">
        <div class="eyebrow">${icon('sprout')} ${t('Ventas','Sales')} · F26</div>
        <h3>${t('¿Cuándo preparo<br>una respuesta?','When should<br>I draft a reply?')}</h3>
        <p>${t('Un restaurante sirve microverdes. Prueba qué cambia cuando pide una ficha de producto o retira su solicitud.','A restaurant serves microgreens. See what changes when someone asks for a product sheet or withdraws the request.')}</p>
        <div class="interactive">
          <div class="toggle" role="group" aria-label="${t('Estado de solicitud','Request status')}">${states}</div>
          <div class="receipt"><span class="stamp">${icon('sprout')}</span>
            <p>${t('“Las tortitas de maíz se sirven con un puñado de microverdes.”','“Corn cakes are served with a handful of microgreens.”')}</p>
          </div>
          <output id="consent" aria-live="polite">${t('Solo hay una mención. Sin solicitud, el borrador queda bloqueado.','A mention alone leaves the draft locked. No request was made.')}</output>
        </div>
        ${workshop(1,25)}
      </article>
    </div>
    <noscript>${t('Activa JavaScript para cambiar los ejemplos. Puedes leer los proyectos y abrir el código sin activarlo.','Turn on JavaScript to change the examples. You can read project summaries and follow source links without it.')}</noscript>
  </section>
  <section class="bound block library" id="proyectos" aria-labelledby="index-title">
    <div class="section-title">
      <div><div class="eyebrow">02 <span></span> ${t('Índice de trabajo','Work index')}</div>
      <h2 id="index-title">${archive}<sup>${data.length}</sup></h2></div>
      <p>${t('Abre cada proyecto para ver qué medí, repetir una prueba o leer el código. Usé datos sintéticos y, para el estudio de ventas por canal, estadísticas públicas.','Open a project to see what I measured, repeat a test or inspect the code. I used synthetic data and, for the orders study, official public statistics.')}</p>
    </div>
    <div class="toolbar" hidden>
      <div class="filters" role="group" aria-label="${t('Filtrar por tema','Filter by topic')}">${group}</div>
      <output id="count" aria-live="polite">${data.length} / ${data.length}</output>
    </div>
    <div class="catalog">${index}</div>
    <div id="copied" role="status"></div>
  </section>
  <section class="bound block about" id="perfil" aria-labelledby="about-title">
    <div class="portrait">
      <img alt="Erick Hernández" loading="lazy" src="${url}perfil.jpg" height="460" width="460">
      <span>${icon('pin')} ${t('México','Mexico')}</span>
    </div>
    <div class="story">
      <div class="eyebrow">03 <span></span> ${t('Sobre mí','About me')}</div>
      <h2 id="about-title">${t('Soy Erick.','I’m Erick.')}</h2>
      <p>${t('Estudié Ingeniería en Computación. Mi trabajo con IA generativa empezó con preguntas muy concretas. ¿De dónde salió una cifra? ¿Qué cambió entre dos versiones de un reporte?','I studied computer engineering. My work with generative AI started with practical questions. Where did a number come from? What changed between two versions of a report?')}</p>
      <p>${t('Llevo dos años aplicando IA a problemas reales. He trabajado en la consolidación de reportes de varios autores y en herramientas internas de consulta. Aquí recreo problemas cotidianos con ejemplos propios y apoyo de IA.','I’ve spent two years applying AI to real work, including consolidating reports from multiple authors and building internal self-service tools. Here I recreate everyday problems with original examples and AI assistance.')}</p>
      <p>${t('Empiezo con una regla sencilla, comparo su resultado con otra solución y pruebo cómo falla. Por eso cada proyecto incluye un caso que puedes poner a prueba.','I start with a simple rule, compare it to an alternative and test how it breaks. Each project includes a scenario you can challenge yourself.')}</p>
      <div class="hero-actions">
        <a class="primary" href="${source}">${t('Ver mi código','Explore my code')} ${icon('arrow')}</a>
        <button type="button" class="secondary" data-copy="inicio" hidden>${t('Copiar enlace','Copy link')} ${icon('copy')}</button>
      </div>
    </div>
  </section>
</main>
<footer>
  <div class="bound foot">
    <a class="identity" href="#inicio" aria-label="${named}">${mark}</a>
    <span>© 2026 Erick Hernández</span>
    <a href="${source}/${slug}">${t('Código del sitio','Site source')} ${icon('arrow')}</a>
    <a href="#inicio">${t('Inicio','Back to top')} ${icon('top')}</a>
  </div>
</footer>
</body>
</html>
`
}
export function build(){
  mkdirSync(new URL('en/',root),{recursive:true})
  writeFileSync(new URL('index.html',root),page(false))
  writeFileSync(new URL('en/index.html',root),page(true))
  writeFileSync(new URL('nudo.svg',root),fallback()+'\n')
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) build()
