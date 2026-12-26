# Erick Hernández

[Portafolio](https://erickhdez616.github.io/taller-de-operaciones/) · [English](https://erickhdez616.github.io/taller-de-operaciones/en/)

Me interesa lo que ocurre entre leer una cifra y tomar una decisión. Una tarjeta de más puede cambiar una compra. Una frase en una carta puede parecer una oportunidad de venta sin que nadie haya solicitado información. Construí este sitio para mostrar cómo resuelvo esas diferencias en el código.

![Sinapsis, cerebro de cobre y circuitos de titanio azul junto al índice de trabajo](preview.jpg)

## Dos decisiones

- [La sexta tarjeta](https://erickhdez616.github.io/taller-de-operaciones/#compra). Por cinco tarjetas pagaría $55 MXN, envío incluido. Para llevar seis necesito un segundo paquete y el importe sube a $105. El paquete alternativo cuesta $96 en ambos casos. [Ver el cálculo](docs/models.js).
- [Una mención y una solicitud](https://erickhdez616.github.io/taller-de-operaciones/#permiso). Que un plato lleve microverdes me permite estudiar el menú. La ficha del producto solo llega a redacción cuando hay una petición vigente. Una baja prevalece sobre el historial.

Para la parte operativa generé registros propios para cada operación. En [Ventas por canal](https://erickhdez616.github.io/ventas-por-canal/) usé estadísticas públicas. Las cifras corresponden a los conjuntos descritos en cada trabajo. Desarrollé el sitio con asistencia de IA y usé mi retrato de perfil.

## Sinapsis

Diseñé un cerebro que se puede girar. A la izquierda, un campo de activación e inhibición forma los pliegues del cobre. A la derecha, los conductores siguen el relieve hasta un chip con mis iniciales. Las dos superficies se encuentran sobre un haz de cables trenzados. El [modelo](docs/cortex.js) se genera con una semilla fija.

El [renderizador](docs/render.js) calcula reflejos de luz sobre cada cara. El volumen conserva su forma al arrastrarlo o al moverlo con el teclado. Las flechas giran el objeto y la tecla Inicio lo centra. El segundo botón cambia entre el cerebro y tres [formas de metal plegado](docs/form.js).

El primer encuadre es una [imagen de la propia geometría](docs/sinapsis.webp). La conservo mientras un hilo separado calcula las superficies y en equipos sin WebGL 2. La escena respeta la preferencia de movimiento reducido y deja de dibujar al salir de pantalla.

## Código y verificación

Los [veinte proyectos](works.json) alimentan las dos páginas del [generador](build.mjs). Las fichas usan elementos nativos y conservan el idioma y la selección al compartir una dirección. El contenido y los enlaces siguen disponibles sin JavaScript. Las fuentes, el retrato, las capturas y la geometría son recursos del propio sitio.

Usé Node.js 22 o posterior. Estos comandos generan las páginas y revisan el resultado sin instalar dependencias.

```sh
node build.mjs
node --test
```

Comparé las 24 cantidades válidas con todas las combinaciones de paquetes, revisé los tres estados de contacto y medí los límites de proyección de las cuatro figuras. Los controles cubren además filtros, navegación, datos y paridad entre idiomas. La inspección visual complementa esas comprobaciones.

## In English

I build software for decisions that can turn on a single detail. A sixth card changes which pack I would buy. A dish on a menu gives me a lead, but only a request for information moves it to drafting. The twenty entries link to the tools and their source. I generated the records for the operational tools. The channel study uses public statistics.

I built Synapse as a brain with folded copper on one side and a circuit board on the other. The chip carries my initials. Rotate it with the arrow keys or by dragging, press Home to reset the view, or switch to one of the three folded forms.
