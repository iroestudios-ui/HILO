/* ==========================================================================
   HILO · INFORMES DEL PERÍODO
   Rutas: #informes (todo el curso)  ·  #informe/<estudiante>
   Dos versiones: "Para la familia" (sin observaciones internas, valoración
   en palabras simples) y "Completo" (todo lo que registró la docente).
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, Q = H.q, esc = H.esc, I = U.icon, F = H.fmt;
  const V = H.views, X = H.actions;
  const S = () => H.state();
  const vs = H.viewState;
  const first = (e) => e.nombre.split(" ")[0];

  // Valoración en palabras para conversar con la familia
  const FAMILIA = { S: "Lo hace siempre", AV: "Lo hace a veces", N: "Todavía no lo logra", NO: "No se pudo observar" };
  const ORDEN = { N: 1, AV: 2, S: 3 };
  const perAnterior = (perId) => {
    const ps = S().periodos.filter((p) => p.estado !== "sin-abrir");
    const i = ps.findIndex((p) => p.id === perId);
    return i > 0 ? ps[i - 1] : null;
  };
  const evidencia = (x) => x && Q.lastEvent(x, ["respuesta", "respuesta-aclaracion", "registro"]);

  function datosEst(e, perId) {
    const acts = Q.actividades(), prev = perAnterior(perId);
    const filas = acts.map((a) => {
      const x = Q.celda(e.id, a.id, perId);
      const px = prev ? Q.celda(e.id, a.id, prev.id) : null;
      return { a, x, px, ev: evidencia(x) };
    });
    const pedidas = filas.filter((f) => f.x && f.x.solicitudId);
    const respondidas = pedidas.filter((f) => f.x.eventos.some((ev) => ev.autor === "familia" && ev.tipo !== "reunion" && ev.tipo !== "gracias"));
    const inc = filas.filter((f) => f.x && f.x.estado === "incorporado");
    const mejoras = filas.filter((f) => f.x && f.px && ORDEN[f.x.valoracion] && ORDEN[f.px.valoracion] && ORDEN[f.x.valoracion] > ORDEN[f.px.valoracion]);
    return { filas, pedidas, respondidas, inc, mejoras, prev };
  }

  function resumenTexto(e, d, perNombre) {
    const n = first(e), mes = perNombre.split(" ")[0].toLowerCase();
    const q = (f) => `«${f.a.nombre}»`;
    const lista = (xs) => (xs.length > 1 ? xs.slice(0, -1).join(", ") + " y " + xs[xs.length - 1] : xs[0]);
    const siempre = d.inc.filter((f) => f.x.valoracion === "S").map(q);
    const aveces = d.inc.filter((f) => f.x.valoracion === "AV").map(q);
    const aun = d.inc.filter((f) => f.x.valoracion === "N").map(q);
    const partes = [];
    if (siempre.length) partes.push(`logra siempre ${lista(siempre)}`);
    if (aveces.length) partes.push(`a veces ${lista(aveces)}`);
    if (aun.length) partes.push(`todavía está aprendiendo ${lista(aun)}`);
    let t = partes.length ? `En ${mes}, ${n} ${lista(partes)}.` : `En ${mes} todavía no hay actividades revisadas de ${n}.`;
    if (d.mejoras.length) t += ` Avanzó respecto de ${d.prev.nombre.split(" ")[0].toLowerCase()} en ${lista(d.mejoras.map(q))}.`;
    if (d.pedidas.length) t += ` La familia respondió ${d.respondidas.length} de ${d.pedidas.length} ${d.pedidas.length === 1 ? "solicitud" : "solicitudes"}.`;
    return t;
  }

  /* ------------------------------------------------------- informe de un estudiante */
  V.informe = ([id], q) => {
    const st = S(), e = Q.est(id);
    if (!e) return V.notFound();
    const perId = q.per && Q.per(q.per) ? q.per : st.periodo, per = Q.per(perId);
    const modo = vs.infModo || "familia", fam = modo === "familia";
    const d = datosEst(e, perId);
    const idx = st.estudiantes.indexOf(e), prevE = st.estudiantes[idx - 1], nextE = st.estudiantes[idx + 1];
    const qs = perId !== st.periodo ? `?per=${perId}` : "";

    const filaHtml = ({ a, x, px, ev }) => {
      let estado;
      if (!x) estado = `<span class="inf-state inf-state--vacio">Sin solicitud este período</span>`;
      else if (x.estado === "incorporado") estado = `<span class="inf-val inf-val--${x.valoracion}">${fam ? FAMILIA[x.valoracion] : `${U.val(x.valoracion)} ${H.VALORES[x.valoracion]}`}</span>`;
      else estado = `<span class="inf-state">${U.dot(x.estado, true)} ${{ pendiente: "Esperando respuesta de la familia", reunion: "Lo contarán en esta reunión", recibido: "Recibido, en revisión", aclarar: "Con una pregunta pendiente" }[x.estado]}</span>`;
      const antes = px && px.valoracion ? `<div class="inf-prev xs">${esc(perAnterior(perId).nombre.split(" ")[0])}: ${fam ? FAMILIA[px.valoracion] : H.VALORES[px.valoracion]}${x && x.valoracion && ORDEN[x.valoracion] > (ORDEN[px.valoracion] || 9) ? ` <b class="inf-up">${I("up", "i-s")} avanzó</b>` : ""}</div>` : "";
      const evid = ev && ev.adjunto && ev.adjunto.tipo === "foto" && ev.adjunto.dataUrl ? `<img class="inf-thumb" src="${esc(ev.adjunto.dataUrl)}" alt="Foto enviada por la familia">`
        : ev && ev.adjunto && ev.adjunto.tipo !== "relato" ? `<div class="inf-thumb inf-thumb--ph">${I(ev.adjunto.tipo === "video" ? "video" : "image")}<span class="xs">${esc(ev.adjunto.nombre)}</span></div>`
        : ev && ev.tipo === "registro" ? `<div class="inf-thumb inf-thumb--ph">${I("note")}<span class="xs">Relato en reunión</span></div>` : "";
      return `<article class="inf-act">
        <div class="inf-act__main">
          <div class="inf-act__h"><h3>${esc(a.nombre)}</h3>${estado}</div>
          <p class="small muted">${esc(a.indicador)}</p>
          ${antes}
          ${ev && ev.texto ? `<div class="inf-q"><span class="xs faint">${ev.tipo === "registro" ? "Lo que contó la familia" : "La familia contó"}</span>«${esc(ev.texto)}»</div>` : ""}
          ${x && x.devolucion ? `<div class="inf-q inf-q--doc"><span class="xs faint">${esc(st.docente.nombre)} respondió</span>«${esc(x.devolucion.texto)}»</div>` : ""}
          ${!fam && x && x.observacion ? `<div class="inf-q inf-q--int"><span class="xs faint">${I("lock", "i-s")} Observación interna</span>${esc(x.observacion)}</div>` : ""}
        </div>
        ${evid ? `<div class="inf-act__ev">${evid}</div>` : ""}
      </article>`;
    };
    const practicar = d.filas.filter((f) => !f.x || f.x.estado !== "incorporado" || f.x.valoracion !== "S");
    return `
      <div class="no-print">
        <div class="crumbs"><a href="#informes${qs}">Informes</a>${I("chevR", "i-s")}<span>${esc(e.nombre)}</span></div>
        <div class="inf-bar">
          <div class="seg" role="group" aria-label="Versión del informe"><button aria-pressed="${fam}" data-action="inf-modo" data-m="familia">Para la familia</button><button aria-pressed="${!fam}" data-action="inf-modo" data-m="completo">Completo</button></div>
          <span class="spacer"></span>
          ${prevE ? `<a class="btn btn--ghost btn--s" href="#informe/${prevE.id}${qs}">${I("chevL", "i-s")} ${esc(first(prevE))}</a>` : ""}
          ${nextE ? `<a class="btn btn--ghost btn--s" href="#informe/${nextE.id}${qs}">${esc(first(nextE))} ${I("chevR", "i-s")}</a>` : ""}
          <button class="btn btn--sec btn--s" data-action="inf-print">${I("note", "i-s")} Imprimir o guardar PDF</button>
        </div>
        <p class="xs faint" style="margin:-4px 0 14px">${fam ? "Versión para mostrar o entregar a la familia: sin observaciones internas y con la valoración en palabras simples." : "Versión completa: incluye valoraciones y observaciones internas. Solo para ti."}</p>
      </div>
      <div class="inf-doc">
        <header class="inf-head">
          <div class="inf-brand">${H.M.lockup("inf-logo")}<span class="faint">· Informe del hogar</span></div>
          <div class="inf-who">${U.av(e, "l")}<div><h1>${esc(e.completo)}</h1><div class="muted">${esc(st.curso.nombre)} · ${esc(st.programa.nombre)} · ${esc(per.nombre)}</div></div></div>
          <dl class="inf-meta"><div><dt>Docente</dt><dd>${esc(st.docente.completo)}</dd></div><div><dt>Familia</dt><dd>${esc(e.familia.apoderado)}</dd></div><div><dt>Fecha</dt><dd>${F.diaMes(st.clock)} de ${st.clock.slice(0, 4)}</dd></div></dl>
        </header>
        <section class="inf-sum">
          <div class="inf-stats">
            <div><b class="num">${d.inc.length}/${d.filas.length}</b><span>actividades revisadas</span></div>
            <div><b class="num">${d.respondidas.length}/${d.pedidas.length || 0}</b><span>respuestas de la familia</span></div>
            <div><b class="num">${d.mejoras.length}</b><span>${d.mejoras.length === 1 ? "avance" : "avances"} respecto del mes anterior</span></div>
          </div>
          <p class="inf-text">${esc(resumenTexto(e, d, per.nombre))}</p>
        </section>
        <section><h2 class="inf-h2">Actividades del programa</h2><div class="inf-acts">${d.filas.map(filaHtml).join("")}</div></section>
        ${practicar.length ? `<section class="inf-home"><h2 class="inf-h2">Para seguir practicando en casa</h2><ul>${practicar.map((f) => `<li><b>${esc(f.a.nombre)}.</b> ${esc((f.a.instrucciones && f.a.instrucciones[0]) || f.a.indicador)}</li>`).join("")}</ul></section>` : ""}
        ${!fam && e.nota ? `<section class="inf-home inf-home--int"><h2 class="inf-h2">${I("lock", "i-s")} Notas de ${esc(st.docente.nombre)}</h2><p>${esc(e.nota)}</p></section>` : ""}
        <footer class="inf-foot xs faint">Generado con Hilo · ${esc(st.curso.nombre)} · Los videos y fotos quedan guardados en la plataforma.</footer>
      </div>`;
  };

  /* ------------------------------------------------------------ resumen del curso */
  V.informes = (_, q) => {
    const st = S();
    if (!st.estudiantes.length || !st.periodo) return `<div class="card">${U.empty("book", "Todavía no hay informes", "Aparecerán cuando tengas estudiantes y antecedentes incorporados.", '<a class="btn" href="#estudiantes">Ir a Estudiantes</a>')}</div>`;
    const perId = q.per && Q.per(q.per) ? q.per : st.periodo, per = Q.per(perId);
    const qs = perId !== st.periodo ? `?per=${perId}` : "";
    const reu = Q.proximaReunion();
    const cards = st.estudiantes.map((e) => {
      const d = datosEst(e, perId);
      const k = { incorporado: 0, recibido: 0, aclarar: 0, reunion: 0, pendiente: 0 };
      d.filas.forEach((f) => { if (f.x) k[f.x.estado]++; });
      const vals = d.inc.map((f) => f.x.valoracion);
      return `<a class="inf-card" href="#informe/${e.id}${qs}">
        <div class="row" style="gap:10px">${U.av(e)}<div class="spacer"><div class="strong">${esc(e.nombre)}</div><div class="xs faint">${esc(e.familia.apoderado)}</div></div>${d.mejoras.length ? `<span class="badge badge--incorporado">${I("up", "i-s")} ${d.mejoras.length} ${d.mejoras.length === 1 ? "avance" : "avances"}</span>` : ""}</div>
        ${U.bar(k, d.filas.length)}
        <div class="row-wrap xs muted"><span>${d.inc.length} de ${d.filas.length} revisadas</span><span>·</span><span>Familia respondió ${d.respondidas.length}/${d.pedidas.length}</span></div>
        <div class="row-wrap" style="gap:4px">${vals.length ? vals.map((v) => U.val(v)).join("") : '<span class="xs faint">Sin valoraciones todavía</span>'}</div>
      </a>`;
    }).join("");
    const k = Q.kpis(perId);
    return `
      <div class="page-head"><div><h1>Informes del período</h1><p>Un informe por estudiante para conversar con cada familia${reu ? ` en la ${esc(reu.titulo.toLowerCase())} del ${F.diaMes(reu.fecha)}` : ""}.</p></div>
        <div class="row-wrap"><select class="select select--s" data-change="inf-per" aria-label="Período" style="width:auto">${st.periodos.filter((p) => p.estado !== "sin-abrir").map((p) => `<option value="${p.id}" ${p.id === perId ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select>
        <a class="btn" href="#informe/${st.estudiantes[0].id}${qs}">${I("book", "i-s")} Revisar uno por uno</a></div></div>
      <div class="notice notice--neutral small" style="margin-bottom:16px">${I("help", "i-s")}<div>${per.nombre}: <b>${k.incorporado}</b> antecedentes revisados, <b>${k.recibido}</b> por revisar y <b>${k.pendiente + k.reunion + k.aclarar}</b> esperando a la familia. ${k.recibido ? "Si revisas lo pendiente antes de la reunión, los informes quedan más completos." : "Todo lo recibido ya está revisado."}</div></div>
      <div class="inf-grid">${cards}</div>`;
  };

  X["inf-modo"] = (el) => { vs.infModo = el.dataset.m; H.keepScroll = true; H.render(); };
  X["inf-print"] = () => {
    const t0 = Date.now();
    try { window.print(); } catch (err) { /* el visor puede bloquear la impresión */ }
    // Si la ventana de impresión no se abrió (algunos visores la bloquean), se avisa
    if (Date.now() - t0 < 60) setTimeout(() => U.toast("Este visor no permite imprimir. Ábrelo desde GitHub Pages o el archivo en tu computador.", { ms: 5000 }), 300);
  };
  H.changes = H.changes || {};
  H.changes["inf-per"] = (el) => H.go(el.value === S().periodo ? "#informes" : `#informes?per=${el.value}`);
})();
