# Hilo · Plataforma semi funcional

Prototipo navegable de Hilo: seguimiento del hogar entre la docente y las
familias. Está hecho en HTML, CSS y JavaScript, sin dependencias ni
instalación. Los datos son de prueba y se guardan en el navegador
(localStorage).

## Dos formas de usarla

- **Con datos de ejemplo** (por defecto): un curso de 12 estudiantes con septiembre cerrado y octubre en curso, para mostrar la plataforma "andando".
- **Desde cero:** en el inicio de sesión, *Crear mi curso desde cero*. Es lo que vería una docente la primera vez: una bienvenida de 6 pasos (sus datos y el curso, el mes en que empieza, las actividades del programa, sus estudiantes uno por uno o pegando una lista) y un panorama vacío con **Primeros pasos** que la guía hasta incorporar su primer antecedente.

Para cambiar entre una y otra: *Reiniciar datos* (al pie del inicio de sesión) o los enlaces bajo el botón *Entrar*.

## Qué se puede hacer

**Docente** (escritorio y celular)
- **Panorama:** indicadores del período, la tabla de estudiantes × actividades (cada celda abre el antecedente, y una celda vacía permite pedirlo), próximas acciones y novedades de las familias.
- **Pendientes:** bandejas *Por revisar*, *Por aclarar*, *Sin respuesta* y *En reunión*, con recordatorio a varias familias a la vez.
- **Estudiantes:** agregar (uno o pegando una lista), editar y quitar; búsqueda y ficha con el avance en el programa, el historial, notas y períodos cerrados.
- **Solicitudes:** crear solicitudes para una o varias familias (vista previa del mensaje) y seguirlas por familia.
- **Programa:** abrir, cerrar y agregar períodos. Crear, editar y archivar actividades con su indicador y los pasos para la familia.
- **Reuniones:** programar reuniones, tomar asistencia y notas, y registrar lo que cuenta cada familia.
- **Antecedente:** revisar la evidencia, incorporar y valorar (S, AV, N, NO), pedir o cancelar aclaraciones, recordar, retirar la valoración y agregar notas.

**Familia** (celular, sin cuenta)
- Ver sus solicitudes y responder con video o foto (archivos reales del celular o de ejemplo), con un mensaje o con "lo cuento en la reunión".
- Responder las aclaraciones y ver lo que ya envió.

Si abres la docente y una familia en dos pestañas del mismo navegador, lo que
hace una aparece en la otra. Los videos que se suben solo se pueden ver
durante esa sesión; las fotos sí quedan guardadas.

## Archivos

| Archivo | Qué contiene |
| --- | --- |
| `css/tokens.css` | Colores de la marca, tipografía (Fredoka + Nunito), radios y sombras |
| `js/carga.js` | Pantallas de carga animadas (al abrir, al entrar y al enviar) |
| `js/recorrido.js` | Recorrido guiado con el fantasma (docente y familia) |
| `js/sistema.js` | Guía viva del sistema de diseño (ruta `#sistema`) |
| `js/marca.js` | Piezas de la identidad: logotipo, fantasma, estrella, flor, hilo, tramas y triángulos (sacadas del archivo de marca) |
| `css/app.css` | Estructura y componentes. Al final, la capa **MARCA** (identidad visual) y la capa **INTERFAZ DINÁMICA** (barra lateral flotante, tarjetas ilustradas, entradas escalonadas, celebraciones) |
| `js/store.js` | Datos de prueba, estado, reglas y acciones |
| `js/ui.js` | Íconos, estados, capas (paneles, modales, avisos) y lectura de archivos |
| `js/docente.js` | Vistas de la docente |
| `js/familia.js` | Portal de la familia |
| `js/informe.js` | Informes del período |
| `js/bienvenida.js` | Bienvenida de una cuenta nueva (desde cero) |
| `js/app.js` | Rutas, estructura y eventos |
