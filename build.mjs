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
    'Soy Erick Hernández. Desarrollo software para compras, inventarios y análisis de datos. Aquí reúno veinte trabajos y su código.',
    'I’m Erick Hernández. I build software for purchasing, inventory and data analysis. Here are twenty projects and their source code.')
  const exercises={
    'partes-con-evidencia':['valor','Costo de automatizar','Automation costs'],
    'anaquel-claro':['handout','Hoja de compras','Worksheet'],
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
    const lang=!en&&key==='pruebas-de-extraccion'?'EN':en&&!english?'ES':''
    const suffix=en&&english!=='english'?english:spanish
    const visit=base+key+'/'+suffix
    const call=task[i]+(lang?' · '+lang:'')
    const number=String(j+1).padStart(2,'0')
    return `<details data-tags="${tags}" id="${key}">
      <summary>
        <span class="project-visual"><img class="screen" src="${url}vistas/${number}.webp" width="896" height="578" loading="lazy" alt="${t('Interfaz de ','Interface for ')}${label[i]}"></span>
        <span class="line-copy"><span class="project-title">${label[i]}</span><span class="subline">${question[i]}</span></span>
        <span class="expand">${icon('plus')}</span>
      </summary>
      <div class="detail">
        <div class="capt">${tech}</div>
        <p>${result[i]}</p>
        <div class="actions">
          <a class="bright" href="${visit}" aria-label="${call} · ${label[i]}">${call} ${icon('arrow')}</a>
          <a href="${source}/${key}" aria-label="${t('Código','Source')} · ${label[i]}">${t('Código','Source')} ${icon('arrow')}</a>${key==='fisica-en-ruta'?`\n          <a href="${base}${key}/${en?'?lang=en':''}" lang="${en?'en':'es'}">${t('Movimiento','Motion')} ${icon('arrow')}</a>`:''}${key==='guia-de-tallas'?`\n          <a href="${base}${key}/medicion/${en?'?lang=en':''}" lang="${en?'en':'es'}">${t('Comparar visitas','Compare visits')} ${icon('arrow')}</a>`:''}${key==='buzon-de-prueba'?`\n          <a href="${source}/${key}/blob/main/lesson.ipynb" lang="en">Notebook ${icon('arrow')}</a>`:''}${key==='lista-al-cierre'?`\n          <a href="${base}${key}/${i?'?lang=en':''}#workshop">${t('Taller de 90 min','90-minute workshop')} ${icon('arrow')}</a>`:''}${key==='la-caja-de-fruta'?`\n          <a href="${base}${key}/qa/${en?'':'?lang=es'}" lang="${en?'en':'es'}">${t('Revisión del diálogo','Dialogue review')} ${icon('arrow')}</a>`:''}${explore(key)}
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
    <a class="bright" href="${route(id)}" aria-label="${t(id?'Ver la carta':'Ver el inventario',id?'Read the menu':'Open inventory')} · ${data[id][4][i]}">${t(id?'Ver la carta':'Ver el inventario',id?'Read the menu':'Open inventory')} ${icon('arrow')}</a>
    <a href="${route(id,'#workshop')}" aria-label="${t('Taller','Workshop')} · ${data[id][4][i]}">${t('Taller','Workshop')} · ${min} min ${icon('arrow')}</a>
  </div>`
  const opening=quote(5)
  const bars=opening.plans.map(p=>`<div class="bar" data-plan="${p.key}" data-best="${opening.best.key===p.key}">
     <span>${p.key}</span><div class="rail"><i></i></div><strong>$${p.total}</strong>
   </div>`).join('')
  const states=['menu','asked','out'].map((id,k)=>`<button type="button" disabled data-action="${id}" aria-pressed="${k===0}">${t(['Solo menú','Solicitud','Baja'],['Menu','Requested','Opt-out'])[k]}</button>`).join('')
  const profile=t('Perfil','About')
  const cases=t('Proceso','Process')
  const archive=t('Proyectos','Projects')
  const named=t('Erick Hernández, ir al inicio','Erick Hernández, back to top')
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#07090b">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="${url}type/manrope/manrope.woff2">
  <meta name="referrer" content="no-referrer">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${base}${slug}/portada.jpg">
  <meta property="og:image:alt" content="${t('Erick Hernández y Sinapsis','Erick Hernández and Synapse')}">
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
      <a href="#proyectos">${archive}</a><a href="#casos">${cases}</a><a href="#perfil">${profile}</a>
    </nav>
    <div class="tools">
      <a class="switch" id="language" href="${en?'../':'en/'}" lang="${t('en','es')}" hreflang="${t('en','es')}" aria-label="${t('English version','Versión en español')}">${icon('circle')}${t('EN','ES')}</a>
      <a class="profile-link" href="${source}" aria-label="${t('Perfil de código de Erick','Erick’s code profile')}">${t('Código','Source')} ${icon('arrow')}</a>
    </div>
  </div>
</header>
<main id="main">
  <section class="bound hero" aria-labelledby="name">
    <div class="intro">
      <h1 id="name">Erick<br><span>Hernández</span></h1>
      <p>${t('Escribo software para leer pedidos, cruzar facturas y revisar lo que devuelve la IA.','I build software to read orders, match invoices and check what AI gets right.')}</p>
      <div class="hero-actions">
        <a class="primary" href="#proyectos">${t('Ver proyectos','See my work')} ${icon('down')}</a>
      </div>
    </div>
    <figure class="sculpture">
      <img class="fallback" src="${url}sinapsis.webp" alt="${t('Sinapsis. Un cerebro combina pliegues de cobre con circuitos de titanio azul.','Synapse. A brain with copper folds and blue titanium circuits.')}" height="1024" width="1024" fetchpriority="high">
      <canvas width="850" height="850" tabindex="0" role="img" aria-label="${t('Sinapsis, un cerebro de cobre y titanio azul. Arrastra o usa las flechas para girar. Pulsa Inicio para centrar.','Synapse, a brain made of copper and blue titanium. Drag or use arrow keys to turn. Press Home to recenter.')}"></canvas>
      <figcaption hidden>
        <button id="toggle-motion" type="button" aria-label="${t('Pausar giro','Pause rotation')}">${icon('play')}${icon('pause')}</button>
        <output>${t('Sinapsis','Synapse')}</output>
        <button type="button" id="next-form" aria-label="${t('Cambiar forma','Change shape')}">${icon('next')}</button>
      </figcaption>
    </figure>
  </section>
  <section class="bound block library" id="proyectos" aria-labelledby="index-title">
    <div class="section-title">
      <div>
      <h2 id="index-title">${archive}<sup>${data.length}</sup></h2></div>
      <p>${t('Preparé los pedidos, facturas y conversaciones con datos sintéticos. En Ventas por canal trabajé con estadísticas públicas.','I wrote orders, invoices and conversations using synthetic data. For Orders by channel I used official public statistics.')}</p>
    </div>
    <div class="toolbar" hidden>
      <div class="filters" role="group" aria-label="${t('Filtrar por tema','Filter by topic')}">${group}</div>
      <div class="perspective"><button type="button" id="view-mode" aria-controls="collection">${t('Vista de lista','List view')}</button>
      <output id="count" aria-live="polite">${data.length} / ${data.length}</output></div>
    </div>
    <div class="catalog" id="collection">${index}</div>
    <div id="copied" role="status"></div>
  </section>
  <section class="bound block cases" id="casos" aria-labelledby="cases-title">
    <div class="section-title">
      <div>
      <h2 id="cases-title">${t('Dos decisiones','Two decisions')}</h2></div>
      <p>${t('Una tarjeta más cambia el proveedor. Una palabra en la nota cambia si se puede responder.','One extra card changes the supplier. A few words in a note decide whether I can reply.')}</p>
    </div>
    <div class="featured">
      <article id="compra">
        <div class="eyebrow">${icon('boxes')} ${t('Compras','Purchasing')}</div>
        <h3>${t('Una tarjeta cambia<br>la compra.','One more card<br>changes the order.')}</h3>
        <p>${t('El paquete N trae 12 tarjetas por $96. El S trae 5 por $50 más $5 de envío por pedido. Para seis tarjetas, dos paquetes S cuestan $105. Uno de N cuesta $96.','Pack N has 12 cards for $96. Pack S has 5 for $50 plus $5 shipping per order. For six cards, two S packs cost $105. One N pack costs $96.')}</p>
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
        <div class="eyebrow">${icon('sprout')} ${t('Ventas','Sales')}</div>
        <h3>${t('El menú y<br>el permiso.','The menu and<br>the request.')}</h3>
        <p>${t('Que una cocina sirva microverdes me da una pista. Para preparar una respuesta necesito que alguien haya pedido la ficha de producto.','A dish with microgreens tells me something about a kitchen. I only draft a reply if someone asks for a product sheet.')}</p>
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
    <noscript>${t('Los controles requieren JavaScript. El catálogo y sus enlaces siguen disponibles.','JavaScript is needed for the controls. The project index and links are available without it.')}</noscript>
  </section>
  <section class="bound block about" id="perfil" aria-labelledby="about-title">
    <div class="portrait">
      <img alt="Erick Hernández" loading="lazy" src="${url}perfil.jpg" height="460" width="460">
      <span>${icon('pin')} ${t('México','Mexico')}</span>
    </div>
    <div class="story">
      <h2 id="about-title">${t('Soy Erick.','I’m Erick.')}</h2>
      <p>${t('Estudié Ingeniería en Computación. Llevo dos años trabajando con IA generativa. Una de mis primeras tareas fue reunir en un mismo reporte lo que varias personas escribían por separado.','I studied computer engineering. I’ve been working with generative AI for two years. One of my first assignments was to bring several authors’ contributions into a single report.')}</p>
      <p>${t('Quería poder volver de cada cifra al párrafo que la explicaba. De ahí viene mi costumbre de dejar el dato original al lado de la respuesta.','I wanted to get from any number in that report back to the paragraph that explained it. That’s why I like to keep source material next to the answer.')}</p>
      <p>${t('En mis proyectos personales uso IA para programar y revisar el código. También disfruto enseñar. La lámpara de Física en ruta nació de una pregunta que se puede resolver con un dibujo.','I use AI to help write and review code in my own projects. I also enjoy teaching. The lamp in Motion and light comes from a question you can answer with a drawing.')}</p>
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
