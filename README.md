# Taller de operaciones

**[Abrir mi portafolio](https://erickhdez616.github.io/taller-de-operaciones/) · [English version](https://erickhdez616.github.io/taller-de-operaciones/en/)**

Organicé mis proyectos de software, datos e IA aplicada alrededor de preguntas de trabajo. La portada tiene dos ejercicios cortos que funcionan en el navegador. Cada ficha enlaza a una demostración, el código y los límites de la prueba. Usé asistencia de IA en el desarrollo y en la elaboración de los ejemplos.

![Portada del sitio con tipografía en plata y un nudo de láminas metálicas generado en tiempo real](preview.jpg)

## Dos decisiones para probar

1. [Compras](https://erickhdez616.github.io/taller-de-operaciones/#compra). Con cinco tarjetas faltantes el paquete S implica $55 MXN. Prueba seis. S pasa a $105 y N cubre la falta con $96. Estos importes comparan el efectivo para un solo artículo. La demo completa incorpora plazos y un presupuesto para toda la tienda.
2. [Permiso](https://erickhdez616.github.io/taller-de-operaciones/#permiso). Una mención de microverdes en una carta permite investigar. Una solicitud explícita abre el paso de revisión. Simula una baja y observa el bloqueo. No guardo datos de contacto ni envío mensajes.

Ambos ejemplos son ficticios. No hay compras, ventas ni ahorros reales atribuidos a ellos. El retrato es el de mi perfil público. El sitio no usa analítica de terceros, fuentes remotas ni llamadas a modelos. El alojamiento web recibe las solicitudes normales de los archivos y cada destino externo aplica sus propias políticas.

## Tres recorridos breves

Los enlaces del índice conservan el idioma elegido en estos ejercicios.

- [Hoja práctica](https://erickhdez616.github.io/anaquel-claro/handout/). Un cambio de flete puede quitar la ventaja de comprar un paquete. Compara cinco tarjetas y resuelve la sexta sin ayuda.
- [Caja 2D](https://erickhdez616.github.io/catalogo-por-lotes/doble/). Dos lecturas, a 40 ms de distancia, pueden representar una o dos prendas. Retira el identificador de pase y comprueba por qué pediría un recuento.
- [Diez sesiones](https://erickhdez616.github.io/lista-al-cierre/modulo/). Dos participantes asistieron a siete sesiones. Solo uno acreditó la reposición de una clase. Compara las pruebas y cambia el día de corte.

## Arquitectura

- [Generador estático](build.mjs). Produce HTML en español e inglés a partir de [las fichas](works.json). El contenido y los enlaces de las fichas siguen disponibles sin scripts.
- [Lógica de los dos ejercicios](docs/models.js). Calculo paquetes enteros con un flete por pedido y represento tres situaciones de una solicitud ficticia.
- [Navegación](docs/main.js). Combino fichas nativas con filtros por tema. Cada proyecto tiene un enlace directo, por ejemplo [el caso de precios](https://erickhdez616.github.io/taller-de-operaciones/en/#catalogo-por-lotes).
- [Geometría](docs/form.js) y [material](docs/render.js). Creo láminas biseladas sobre una curva cerrada. Las ilumino con reflejos calculados en WebGL 2. El nudo de escritorio tiene 162 láminas y 38,880 triángulos. En pantallas pequeñas reduzco las láminas a 120.
- [Controles](docs/sculpture.js). Pausa el giro y arrastra la figura, o utiliza las flechas y la tecla Inicio cuando tenga el foco. Cambia de nudo a órbita o lazo. El dibujo continuo se detiene cuando la página se oculta o la figura se aleja de la pantalla. Respeto la preferencia de movimiento reducido. El [SVG alternativo](docs/nudo.svg) se genera desde la geometría.

## Reproducir

Con Node.js 22 o superior no necesito instalar dependencias para generar y probar. Para la vista previa usé un servidor local de archivos de Python.

```sh
node build.mjs
node --test
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Abre `http://127.0.0.1:8080/` o la ruta `/en/`. El generador solo reemplaza las dos páginas de inicio y el nudo SVG.

Las [pruebas](test/portfolio.test.mjs) verifican las 24 cantidades contra una enumeración independiente, la baja simulada, los filtros, las dos versiones publicables, los identificadores, los destinos construidos y la geometría de los tres modelos. Compruebo radios de proyección, índices, vértices y normales. La apariencia, el movimiento y la disponibilidad de los destinos remotos requieren verificación aparte.

## In English

I built this bilingual, static site to let a reader test a concrete business decision before looking at code. Change the card quantity from five to six or withdraw a simulated product-sheet request. The site also features an original procedural sculpture with three shapes, motion controls and a vector fallback. All examples in the two exercises are fictional. The project index links to the full demonstrations and their reproducible tests.
