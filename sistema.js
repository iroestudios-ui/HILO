/* ==========================================================================
   HILO · SISTEMA DE DISEÑO (guía viva)
   Muestra los tokens y componentes tal como los usa la plataforma: si algo
   cambia en tokens.css o app.css, esta página cambia sola.
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, I = U.icon, V = H.views, X = H.actions;
  const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const sw = (n, nombre, uso, oscuro) => `<div class="ds-sw"><span class="ds-sw__c" style="background:var(${n})${oscuro ? ";color:#fff" : ""}">${esc(tok(n))}</span><b>${nombre}</b><span>${uso}</span><code>${n}</code></div>`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sec = (id, t, d, body) => `<section class="ds-sec" id="ds-${id}"><div class="ds-sec__h"><h2>${t}</h2>${d ? `<p>${d}</p>` : ""}</div>${body}</section>`;

  V.sistema = () => {
    const M = H.M;
    const stickers = ["Flor", "Estrella", "Fantasma", "Rulo", "Sello", "Cruz", "Destellos", "Órbitas"];
    const tipos = [["--fs-4xl", "Titular", "Fredoka", "16 respuestas"], ["--fs-3xl", "Título de pantalla", "Fredoka", "Solicitudes"], ["--fs-2xl", "Título en celular", "Fredoka", "Familia de Karen"], ["--fs-xl", "Título de tarjeta / sección", "Fredoka", "Tu programa"], ["--fs-l", "Subtítulo", "Fredoka", "Lava la loza"], ["--fs-m", "Texto base", "Nunito", "Un video corto o una foto de Diego haciéndolo."], ["--fs-s", "Texto secundario", "Nunito", "Enviada el 3 oct · 8 familias"], ["--fs-xs", "Metadatos", "Nunito", "hace 7 días"], ["--fs-2xs", "Etiqueta mínima", "Nunito", "Pendientes"]];
    const est = [["incorporado", "Incorporado", "Revisado y valorado: listo"], ["recibido", "Por revisar", "Llegó algo de la familia"], ["aclarar", "Por aclarar", "Se pidió una aclaración"], ["reunion", "En reunión", "Lo contarán en persona"], ["pendiente", "Sin respuesta", "Esperando a la familia"]];
    return `
      <div class="page-head"><div><h1>Sistema de diseño</h1><p>Las piezas con que está hecha Hilo: colores, letras, medidas y componentes. Todo sale de <code>css/tokens.css</code>; si se cambia ahí, cambia en toda la plataforma (y en esta página).</p></div>
        <div class="row-wrap"><button class="btn" data-action="ds-celebrar">${I("sparkle", "i-s")} Probar celebración</button></div></div>
      <nav class="ds-toc" aria-label="Secciones">${[["marca", "Marca"], ["color", "Color"], ["tipo", "Tipografía"], ["medidas", "Medidas"], ["botones", "Botones"], ["estados", "Estados"], ["campos", "Campos"], ["tarjetas", "Tarjetas"], ["iconos", "Íconos"], ["movimiento", "Movimiento"]].map(([k, t]) => `<a href="#sistema" data-action="ds-ir" data-k="${k}">${t}</a>`).join("")}</nav>

      ${sec("marca", "Marca", "Logotipo, mascota y las 8 figuras que identifican a cada actividad (se combinan con los 4 colores de mosaico).", `
        <div class="ds-grid ds-grid--marca">
          <div class="ds-box ds-box--purple">${M.lockup("ds-lockup")}</div>
          <div class="ds-box">${M.logo("ds-logo")}</div>
          <div class="ds-box ds-box--yellow">${M.ghost("ds-ghost")}</div>
        </div>
        <div class="ds-stickers">${stickers.map((n, k) => `<div class="ds-st"><span class="acard--${(k % 4) + 1}">${M.sticker(k)}</span><b>${n}</b><code>sticker(${k})</code></div>`).join("")}</div>`)}

      ${sec("color", "Color", "Cinco colores de marca. El morado es la acción principal; los otros cuatro marcan actividades y estados.", `
        <h3 class="ds-h3">Marca</h3>
        <div class="ds-sws">${sw("--brand-purple", "Morado", "Acción principal, barra lateral", true)}${sw("--brand-lilac", "Lila", "Por revisar, decoración")}${sw("--brand-orange", "Naranja", "Sin respuesta, mosaico 4")}${sw("--brand-yellow", "Amarillo", "Destacar, botón +, mosaico 1")}${sw("--brand-teal", "Turquesa", "Listo / incorporado, mosaico 2")}</div>
        <h3 class="ds-h3">Superficies y texto</h3>
        <div class="ds-sws">${sw("--bg", "Fondo", "Detrás de todo")}${sw("--surface", "Superficie", "Tarjetas, hojas")}${sw("--surface-2", "Superficie 2", "Pestañas, filas al pasar")}${sw("--ink", "Tinta", "Texto principal", true)}${sw("--ink-2", "Tinta 2", "Texto secundario", true)}${sw("--ink-3", "Tinta 3", "Metadatos", true)}</div>`)}

      ${sec("tipo", "Tipografía", "Fredoka (redondeada, como el logotipo) para títulos y números; Nunito para leer. Nueve tamaños, ninguno fuera de la escala.", `
        <div class="card card--flush"><div class="ds-types">${tipos.map(([n, uso, f, ej]) => `<div class="ds-type"><div class="ds-type__m"><code>${n}</code><span>${tok(n)} · ${f}</span><span>${uso}</span></div><div class="ds-type__s" style="font-size:var(${n});font-family:var(${f === "Fredoka" ? "--font-display" : "--font"});font-weight:${f === "Fredoka" ? "var(--fw-display)" : "var(--fw-regular)"}">${ej}</div></div>`).join("")}</div></div>`)}

      ${sec("medidas", "Medidas", "Espacios en múltiplos de 4. Radios en 6 pasos: mientras más importante la pieza, más redonda. Tres niveles de sombra.", `
        <div class="ds-grid ds-grid--3">
          <div class="card"><h3>Espaciado</h3><div class="ds-spaces">${["--s-1", "--s-2", "--s-3", "--s-4", "--s-5", "--s-6", "--s-7", "--s-8"].map((n) => `<div><i style="width:var(${n});height:var(${n})"></i><code>${n}</code><span>${tok(n)}</span></div>`).join("")}</div></div>
          <div class="card"><h3>Radios</h3><div class="ds-radii">${[["--r-xs", "Barras"], ["--r-s", "Íconos en caja"], ["--r-m", "Campos, avisos"], ["--r-l", "Tarjetas"], ["--r-xl", "Tarjetas ilustradas"], ["--r-2xl", "Tarjeta principal"], ["--r-pill", "Botones, fichas"]].map(([n, u]) => `<div><i style="border-radius:var(${n})"></i><span><code>${n}</code> ${u}</span></div>`).join("")}</div></div>
          <div class="card"><h3>Sombras</h3><div class="ds-shadows">${[["--shadow-1", "Reposo: tarjetas"], ["--shadow-2", "Al pasar / elevado"], ["--shadow-3", "Capas: hojas y paneles"]].map(([n, u]) => `<div><i style="box-shadow:var(${n})"></i><span><code>${n}</code> ${u}</span></div>`).join("")}</div></div>
        </div>`)}

      ${sec("botones", "Botones", "Siempre redondos. Uno principal por pantalla; el resto, secundarios o fantasma. Alto mínimo 38 px para el dedo.", `
        <div class="card ds-row">
          <button class="btn">${I("plus")} Principal</button><button class="btn btn--dark">Oscuro</button><button class="btn btn--sec">Secundario</button><button class="btn btn--ghost">Fantasma</button><button class="btn btn--danger">Quitar</button>
        </div>
        <div class="card ds-row"><button class="btn btn--l">Grande · 54</button><button class="btn">Normal · 46</button><button class="btn btn--s">Chico · 38</button><button class="btn btn--sec btn--icon" aria-label="Editar">${I("edit")}</button><button class="btn" disabled>Desactivado</button><button class="link">Enlace</button></div>`)}

      ${sec("estados", "Estados del antecedente", "Cada antecedente pasa por estos estados. El mismo color se usa en el punto, la etiqueta, la barra y la tarjeta.", `
        <div class="card card--flush"><div class="ds-est">${est.map(([k, t, d]) => `<div class="ds-est__r">${U.dot(k)}<span class="badge badge--${k}">${U.dot(k, true)} ${t}</span><span class="pchip pchip--${k}"><i></i><b class="num">3</b> ${U.CHIP[k][1]}</span><span class="ds-est__d">${d}</span><code>--v-${k}</code></div>`).join("")}</div></div>
        <div class="card"><div class="label" style="margin-bottom:10px">Barra de progreso (12 familias)</div>${U.bar({ incorporado: 5, recibido: 3, aclarar: 1, reunion: 1, pendiente: 1 }, 12)}<div style="margin-top:12px">${U.chips({ incorporado: 5, recibido: 3, aclarar: 1, reunion: 1, pendiente: 1 })}</div></div>
        <div class="card ds-row"><div class="label" style="flex-basis:100%">Valoración del indicador</div>${Object.keys(H.VALORES).map((v) => `<span class="ds-val">${U.val(v)} ${H.VALORES[v]}</span>`).join("")}</div>`)}

      ${sec("campos", "Campos, pestañas y avisos", "", `
        <div class="ds-grid ds-grid--2">
          <div class="card stack">
            <label class="field"><span>Nombre y apellido</span><input class="input" value="Diego Muñoz"></label>
            <label class="field"><span>Actividad</span><select class="select"><option>Lava la loza</option></select></label>
            <label class="field"><span>Mensaje a la familia</span><textarea class="textarea" rows="2">¡Muy bien, Diego!</textarea></label>
          </div>
          <div class="card stack">
            <div class="tabs" role="tablist"><button aria-selected="true">Por revisar <span class="n">16</span></button><button>Por aclarar <span class="n">1</span></button><button>En reunión</button></div>
            <div class="seg" role="group"><button aria-pressed="true">Tarjetas</button><button>Tabla</button></div>
            <div class="notice notice--recibido">${I("down", "i-s")}<div>Llegó una respuesta. Revísala y valórala.</div></div>
            <div class="notice notice--aclarar">${I("help", "i-s")}<div>Le pediste una aclaración a la familia.</div></div>
            <div class="notice notice--neutral">${I("lock", "i-s")}<div>Solo tú ves esta nota.</div></div>
          </div>
        </div>`)}

      ${sec("tarjetas", "Tarjetas", "Todas blancas, con sombra suave y radio de tarjeta. Las de actividad llevan cabecera de color con su figura.", `
        <div class="ds-grid ds-grid--cards">
          <button class="acard acard--1"><span class="acard__art">${M.sticker(0)}<span class="acard__tag">${U.dot("recibido", true)} 5 por revisar</span></span><span class="acard__body"><span class="acard__name">Lava la loza</span><span class="acard__meta"><b class="num">4</b> de 12 listas</span><span class="acard__bar"><i style="width:33%"></i></span><span class="acard__foot"><span class="spacer"></span><span class="acard__go">Revisar ${I("chevR", "i-s")}</span></span></span></button>
          <button class="acard acard--2"><span class="acard__art">${M.sticker(5)}<span class="acard__tag">Sin pedir</span></span><span class="acard__body"><span class="acard__name">Riega las plantas</span><span class="acard__meta"><b class="num">0</b> de 12 listas</span><span class="acard__bar"><i style="width:0%"></i></span><span class="acard__foot"><span class="spacer"></span><span class="acard__go">Pedir ${I("chevR", "i-s")}</span></span></span></button>
          <div class="stack" style="gap:16px">
            <button class="mini mini--pendiente"><span class="mini__n num">2</span><span class="mini__t">Familias sin responder</span><span class="mini__d">Karen</span><span class="mini__go">Recordar ${I("chevR", "i-s")}</span></button>
            <div class="kpi"><div class="kpi__top">${U.dot("incorporado", true)} Incorporadas</div><div class="kpi__n">12</div><div class="kpi__d">de 12 familias</div></div>
          </div>
        </div>`)}

      ${sec("iconos", "Íconos", `Trazo de 1,9 px, puntas redondeadas, en una grilla de 24 px. ${U.ICONOS.length} íconos.`, `
        <div class="card"><div class="ds-icons">${U.ICONOS.map((n) => `<div title="${n}">${I(n)}<code>${n}</code></div>`).join("")}</div></div>`)}

      ${sec("movimiento", "Movimiento", "Corto y con rebote suave. Se desactiva si el equipo pide reducir el movimiento.", `
        <div class="ds-grid ds-grid--3">
          <div class="card"><h3>Entrada</h3><p class="muted small">Al cambiar de pantalla, las tarjetas suben una tras otra (0,6 s) y los números cuentan desde cero.</p></div>
          <div class="card"><h3>Respuesta al tocar</h3><p class="muted small">Botones y tarjetas se achican a 96 % al presionar y suben 4 px al pasar el mouse.</p></div>
          <div class="card"><h3>Celebración</h3><p class="muted small">Al incorporar, enviar una solicitud o cuando la familia responde, saltan piezas de la marca.</p><button class="btn btn--sec btn--s" data-action="ds-celebrar" style="margin-top:10px">Probar</button></div>
        </div>`)}`;
  };

  X["ds-celebrar"] = (el) => U.celebrate(el);
  X["ds-ir"] = (el) => { const t = document.getElementById("ds-" + el.dataset.k); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
})();
