# Declaración de accesibilidad

_Última revisión: diciembre de 2026_

## Estado de conformidad

Sparkbench está diseñado para cumplir las **Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2 en el nivel AA**.

## Lo que hemos hecho

- **Acceso por teclado**: todos los controles, menús y cuadros de diálogo funcionan solo con el teclado, con un contorno de foco claro que nunca queda oculto tras otro contenido. Un enlace «Saltar al Banco» abre cada página.
- **El Banco 3D**: puedes colocar, seleccionar, mover y cablear componentes con el teclado, y las piezas del circuito aparecen listadas junto al Banco, así que nada depende de un ratón ni de arrastrar. Una vista de esquema muestra el mismo circuito en 2D.
- **Lectores de pantalla**: cada página tiene su propio título, un único encabezado principal y regiones con nombre; cada control tiene un nombre, y los cambios, como los resultados de la simulación, los errores y el trabajo guardado, se anuncian en el momento en que ocurren.
- **Color y contraste**: el texto tiene al menos un contraste de 4,5:1 con su fondo, y los controles, iconos y contornos de foco al menos 3:1, tanto en el tema claro como en el oscuro. Nada se muestra solo con el color.
- **Temas**: Sparkbench sigue el ajuste claro u oscuro de tu dispositivo y respeta los temas de contraste de Windows.
- **Movimiento**: las animaciones son cortas y se desactivan cuando tu dispositivo pide reducir el movimiento.
- **Zoom y reorganización**: las páginas se reorganizan en pantallas estrechas y con zoom al 400 %, y el espaciado del texto se puede cambiar sin perder contenido.
- **Tamaño de los objetivos**: cada control mide al menos 24 × 24 píxeles, y al menos 44 × 44 en pantallas táctiles.
- **Idiomas**: el idioma de la página se indica a los lectores de pantalla y sigue tu elección entre inglés, alemán, francés, español, portugués (Brasil), italiano, neerlandés, polaco, turco, indonesio, sueco, danés, noruego (bokmål) y galés.
- **Comprobación automática**: cada sección y cuadro de diálogo se comprueba con el motor de accesibilidad axe-core, según WCAG 2.2 A y AA, en claro y oscuro, mediante las pruebas de extremo a extremo, y el uso con teclado se comprueba en un navegador real.

## Limitaciones conocidas

- El Banco 3D necesita un navegador con WebGPU o WebGL 2. Sin él, el Banco lo indica, y las lecciones, los quizzes y la biblioteca siguen funcionando.
- La escena 3D en sí es una imagen para los lectores de pantalla: lo que contiene se lee, en cambio, desde la lista de componentes, el panel de propiedades y el esquema.

## Comentarios

Si algo resulta difícil de usar, por favor [abre una incidencia en GitHub](https://github.com/adrianeyre/sparkbench/issues) explicando qué intentabas hacer, y con qué navegador y tecnología de apoyo. Intentamos responder en un plazo de 5 días laborables.
