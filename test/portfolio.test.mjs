import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildFins} from '../docs/form.js'
import {menu,quote,matchFilters} from '../docs/models.js'
import {page} from '../build.mjs'
import {fallback} from '../fallback.mjs'

const data=JSON.parse(readFileSync(new URL('../works.json',import.meta.url)))
const asset=path=>readFileSync(new URL('../docs/'+path,import.meta.url),'utf8')
const indexKeys=data.map(row=>row[0])

test('Five missing units, including the delivery fee',()=>{
  const {best,plans}=quote(5)
  assert.equal(best.key,'S')
  assert.equal(best.total,55)
  assert.equal(best.extra,0)
  assert.equal(plans[0].total,96)
  assert.equal(plans[0].extra,7)
})
test('The sixth card changes the preferred pack',()=>{
  const {best,plans}=quote(6)
  assert.equal(best.key,'N')
  assert.equal(best.total,96)
  assert.equal(plans[1].total,105)
  assert.equal(plans[1].packs,2)
})
test('Enumerate every permitted quantity independently',()=>{
  for(let n=1;n<=24;n++){
    const possible=[]
    for(let packs=1;packs<=5;packs++){
      if(packs*12>=n)possible.push({key:'N',cash:packs*96,units:packs*12})
      if(packs*5>=n)possible.push({key:'S',cash:packs*50+5,units:packs*5})
    }
    const sorted=possible.sort((a,b)=>a.cash-b.cash)
    const {best}=quote(n)
    assert.equal(best.key,sorted[0].key)
    assert.equal(best.total,sorted[0].cash)
    assert.equal(best.units,sorted[0].units)
    assert.equal(best.extra,best.units-n)
    assert.ok(sorted[0].cash<sorted[1].cash)
  }
})
test('Reject invalid units',()=>{
  for(const n of [-1,0,25,Infinity,NaN,'5',null,1.4])assert.throws(()=>quote(n),RangeError)
})
test('A menu mention does not give permission',()=>{
  assert.equal(menu('menu').canReview,false)
  assert.equal(menu('asked').canReview,true)
  assert.equal(menu('out').canReview,false)
  assert.equal(menu('out').blocked,true)
  assert.throws(()=>menu('unverified'),RangeError)
})
test('Filters match whole terms',()=>{
  assert.equal(matchFilters('sales data','all'),true)
  assert.equal(matchFilters('sales data','sale'),false)
  for(const tag of ['ai','software','data','sales','operations','teaching']){
    const matches=data.filter(([, ,tags])=>matchFilters(tags,tag))
    assert.ok(matches.length>0 && matches.length<data.length)
  }
})
test('The index contains no duplicate project or empty title',()=>{
  assert.equal(new Set(indexKeys).size,indexKeys.length)
  assert.ok(data.length>=17)
  for(const [key,symbol,tags,tech,...names] of data){
    assert.match(key,/^[a-z]+(-[a-z]+)*$/)
    assert.ok(symbol&&tags&&tech)
    for(const pair of names.slice(0,4)){
      assert.equal(pair.length,2)
      assert.ok(pair.every(s=>s.trim().length>3))
    }
  }
})
for (const en of [false,true]){
  const language=en?'en':'es-MX'
  const source=asset(en?'en/index.html':'index.html')
  test('Generated file is current, '+language,()=>{
    assert.equal(source.replace(/\r\n/g,'\n'),page(en))
    assert.ok(source.includes('lang="'+language+'"'))
    assert.equal((source.match(/<h1 /g)||[]).length,1)
    assert.ok(!source.includes('undefined'))
  })
  test('All fragment identifiers resolve, '+language,()=>{
    const ids=[...source.matchAll(/ id="([^"]+)"/g)].map(x=>x[1])
    assert.equal(new Set(ids).size,ids.length)
    for(const key of indexKeys)assert.ok(ids.includes(key))
    for(const [,id] of source.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id))
    for(const [,id] of source.matchAll(/aria-labelledby="([^"]+)"/g))assert.ok(ids.includes(id))
  })
  test('Every project has a playable path and a source link, '+language,()=>{
    for(const [key,,,,,,,,english,spanish=''] of data){
      const liveUrl='https://erickhdez616.github.io/'+key+'/'+(en&&english!=='english'?english:spanish)
      assert.ok(source.includes('href="'+liveUrl+'"'),liveUrl)
      assert.ok(source.includes('href="https://github.com/ErickHdez616/'+key+'"'))
    }
    assert.equal((source.match(/<details /g)||[]).length,indexKeys.length)
  })
  test('No remote subresources, form or external script, '+language,()=>{
    assert.doesNotMatch(source,/<form|<iframe|(?:src|poster)="(?:https?:)?\/\//i)
    for(const name of ['main.js','form.js','models.js','sculpture.js','render.js','cortex.js','cortex-worker.js']){
      assert.doesNotMatch(asset(name),/fetch\(|new WebSocket|sendBeacon|XMLHttpRequest|localStorage|document\.cookie/)
    }
  })
}
for(const [model,count,zoom] of [[1,144,3.72],[2,162,3.38],[3,136,3.73]]){
  const {vertices,indices}=buildFins(model,count)
  test('Mesh buffers and unit normals, model '+model,()=>{
    assert.equal(vertices.length,count*168*8)
    assert.equal(indices.length,count*240*3)
    assert.ok(vertices.every(Number.isFinite))
    assert.ok(indices.every(k=>k<vertices.length/8))
    for(let i=0;i<vertices.length;i+=8){
      const magnitude=Math.hypot(...vertices.subarray(i+3,i+6))
      assert.ok(Math.abs(magnitude-1)<.00001)
      assert.ok(vertices[i+6]>=0 && vertices[i+6]<=1)
    }
  })
  test('Rotation fits within the perspective frustum, model '+model,()=>{
    const r=vertices.reduce((r,_,j)=>j%8?r:Math.max(r,Math.hypot(...vertices.subarray(j,j+3))),0)
    // The projected radius of a bounding sphere at distance 6.
    assert.ok(zoom*r/Math.sqrt(36-r*r)<1,String(zoom*r/Math.sqrt(36-r*r)))
    assert.ok(1.92*r<6-r)
  })
}
test('Static shape is reproducible',()=>{
  assert.equal(asset('nudo.svg').trim(),fallback())
  assert.equal((fallback().match(/<path /g)||[]).length,116)
})
test('Reject unsupported models and excess precision',()=>{
  for(const args of [[1,0],[1,4096],[4,162],[3,90.5]])assert.throws(()=>buildFins(...args))
})

test('The bilingual index labels aggregate and synthetic data separately',()=>{
  assert.match(page(false),/estadísticas públicas/)
  assert.match(page(true),/official public statistics/)
  for(const en of [true,false])assert.ok(page(en).includes('fisica-en-ruta/turn/'))
})

test('Two-locale notebook and reporting routes',()=>{
  for(const en of [false,true]){
    assert.ok(page(en).includes('buzon-de-prueba/blob/main/lesson.ipynb'))
    assert.ok(page(en).includes('guia-de-tallas/medicion/'+(en?'?lang=en':'')+'"'))
    assert.ok(page(en).includes('fisica-en-ruta/turn/'+(en?'':'?lang=es')+'"'))
  }
})

test('A teaching and data example links to the correct local language',()=>{
  for(const en of [false,true]){
    const s=page(en)
    assert.ok(s.includes('href="https://erickhdez616.github.io/otra-pregunta/'+(en?'?lang=en':'')+'"'))
    assert.ok(s.includes('422 de 438')||s.includes('422 of the 438'))
    assert.ok(s.includes('href="https://github.com/ErickHdez616/otra-pregunta"'))
  }
})

test('Practice and localisation use direct links in the index',()=>{
  for(const en of [false,true]){
    const s=page(en)
    assert.ok(s.includes('lista-al-cierre/'+(en?'?lang=en':'')+'#workshop'))
    assert.ok(s.includes('la-caja-de-fruta/qa/'))
    assert.ok(s.includes('la-caja-de-fruta/'+(en?'?lang=en':'')+'"'))
  }
})
test('Bilingual exercise links stay inside the right case and keep the language',()=>{
  for(const en of [false,true]){
    const body=page(en)
    for(const [key,folder,es,eng] of [
      ['anaquel-claro','handout','Hoja de compras','Worksheet'],
      ['partes-con-evidencia','valor','Costo de automatizar','Automation costs'],
      ['catalogo-por-lotes','doble','Caja 2D','2D checkout'],
      ['lista-al-cierre','modulo','Diez sesiones','Ten sessions']
    ]){
      const item=body.split('id="'+key+'">')[1].split('</details>')[0]
      const href='https://erickhdez616.github.io/'+key+'/'+folder+'/'+(en?'?lang=en':'')
      assert.ok(item.includes('href="'+href+'">'+(en?eng:es)+' '))
      assert.equal(body.split('href="'+href+'"').length,2)
    }
  }
})

test('Every project has distinct names, links, a prompt and a link copy target',()=>{
  for (const en of [false,true]){
    const body=page(en)
    const cards=Array.from(body.matchAll(/<details\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g))
    assert.equal(cards.length,data.length)
    for(const [i,[_,id,content]] of cards.entries()){
      const label=data[i][4][Number(en)]
      assert.equal(id,data[i][0])
      assert.ok(content.includes('>'+label+'</span>'))
      assert.ok(content.includes(data[i][7][Number(en)]))
      assert.ok(content.includes('data-copy="'+id+'"'))
      const hrefs=Array.from(content.matchAll(/href="([^"]+)"/g),m=>m[1])
      assert.equal(new Set(hrefs).size,hrefs.length)
      assert.ok(hrefs.length>=2)
      for(const href of hrefs){
        const u=new URL(href)
        assert.equal(u.protocol,'https:')
        assert.ok(['erickhdez616.github.io','github.com'].includes(u.hostname))
        assert.ok(u.pathname.split('/').includes(id))
      }
    }
  }
})

import {buildCortex} from '../docs/cortex.js'
for(const [level,n,tri] of [[1,131845,257030],[.5,104533,203962]]){
 const {vertices:points,indices:ids}=buildCortex(level)
 test('Every shell, conductor and node is finite and indexed at detail '+level,()=>{
   assert.equal(points.length,n*8)
   assert.ok(points.every(Number.isFinite))
   assert.equal(ids.length,tri*3)
   assert.ok(ids instanceof Uint32Array && ids.every(x=>x<n))
   const used=new Set(ids)
   assert.equal(used.size,n)
 })
 test('Unit normals and complete angular coverage at detail '+level,()=>{
   let radius=0
   for(let j=0;j<points.length;j+=8){
     assert.ok(Math.abs(Math.hypot(...points.subarray(j+3,j+6))-1)<.00001)
     radius=Math.max(radius,Math.hypot(...points.subarray(j,j+3)))
   }
   assert.ok(radius*4.064/Math.sqrt(36-radius*radius)<1)
   assert.ok(1.92*radius<6-radius)
 })
 test('Seeded paths repeat exactly at detail '+level,()=>{
    const second=buildCortex(level)
    assert.deepEqual(points,second.vertices)
    assert.deepEqual(ids,second.indices)
 })
}
test('Only supported detail presets can allocate cortical geometry',()=>{
  for(const x of [-2,0,2,NaN,Infinity,'1'])assert.throws(()=>buildCortex(x),RangeError)
})
test('The WebP poster restores the brain without scripts',()=>{
 const file=readFileSync(new URL('../docs/sinapsis.webp',import.meta.url))
 assert.equal(file.subarray(8,12).toString('ascii'),'WEBP')
 for(const en of [true,false])assert.ok(page(en).includes('sinapsis.webp'))
})

test('A pure worker computes the changing surface without remote assets',()=>{
  const worker=asset('cortex-worker.js')
  assert.ok(worker.includes('vertices.buffer,indices.buffer'))
  assert.ok(asset('sculpture.js').includes("new URL('./cortex-worker.js'"))
})
test('The first pose has a copper and a blue hemisphere and no facial mesh',()=>{
  const {vertices}=buildCortex(.5)
  let l=0,r=0
  for(let i=0;i<vertices.length;i+=8){
    if(vertices[i]<0&&vertices[i+6]===6)l++
    if(vertices[i]>0&&vertices[i+6]===7)r++
  }
  assert.ok(l>40000 && r>10000)
  for(const en of [true,false])assert.ok(page(en).includes(en?'a brain':'un cerebro'))
})
