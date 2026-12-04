/* ==========================================================================
   HILO · PORTAL DE LA FAMILIA (celular, sin cuenta)
   Rutas: #familia (elegir familia en la demo) · #familia/<estudiante>
          #familia/<estudiante>/<antecedente> (responder)
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, Q = H.q, A = H.act, esc = H.esc, I = U.icon, F = H.fmt;
  const V = H.views, X = H.actions;
  const S = () => H.state();
  const first = (e) => e.nombre.split(" ")[0];
  let fam = (H.fam = { intId: null, modo: null, adjunto: null, texto: "", subiendo: 0, enviado: false });
  const iniDoc = () => (S().docente.completo || S().docente.nombre || "").split(" ").slice(0, 2).map((p) => p[0] || "").join("").toUpperCase();
  const resetFam = (intId) => { fam = H.fam = { intId, modo: null, adjunto: null, texto: "", subiendo: 0, enviado: false }; };

  const shell = (body, { back = "", title = "" } = {}) => `<div class="fam"><div class="fam__phone">
    <header class="fam__top">${back ? `<a class="btn btn--ghost btn--icon" href="${back}" aria-label="Volver">${I("arrowL")}</a>` : `<span class="fam__logo">${H.M.logo()}</span>`}<div class="spacer"><div class="strong" style="font-size:15px">${esc(title || "hilo")}</div><div class="xs faint">${esc(S().curso.nombre)} · ${esc(S().docente.nombre)}</div></div><button class="fam__help" data-action="recorrido" data-cual="familia" aria-label="Cómo funciona">${H.M.ghost()}</button><a class="xs faint" href="#inicio" title="Salir de la vista familia (demo)">Demo</a></header>
    <main class="fam__body">${body}</main>
    <footer class="fam__foot">${I("lock", "i-s")} Sin cuenta ni contraseña · Solo ${esc(S().docente.nombre)} ve lo que envías</footer>
  </div></div>`;

  /* ---------------------------------------------------- elegir familia (demo) */
  V.familia = (params) => {
    if (params[0] && Q.est(params[0])) return params[1] ? V.familiaResponder(params) : V.familiaHome(params[0]);
    const st = S();
    return shell(`
      <div class="notice notice--neutral small">${I("phone", "i-s")}<div>En la vida real, cada familia entra directo desde el enlace de WhatsApp. En la demo, elige qué familia quieres ser.</div></div>
      <h1 style="font-size:24px">¿Qué familia eres?</h1>
      ${st.estudiantes.length ? "" : `<div class="fam-card" style="text-align:center;align-items:center">${I("users")}<div class="strong">Aún no hay familias</div><div class="small muted">Agrega estudiantes en la vista de la docente.</div></div>`}
      <div class="fam-pick">${st.estudiantes.map((e) => { const n = Q.familiaPendientes(e.id).length, m = Q.familiaMensajes(e.id).length; return `<a class="fam-card" href="#familia/${e.id}" style="gap:6px">${U.av(e)}<span class="strong small">${esc(e.familia.nombre)}</span><span class="xs ${n ? "" : "faint"}" style="${n ? "color:var(--st-pendiente);font-weight:600" : ""}">${n ? `${n} por responder` : "Al día"}</span>${m ? `<span class="xs" style="color:var(--accent);font-weight:600">${m} ${m === 1 ? "mensaje nuevo" : "mensajes nuevos"}</span>` : ""}</a>`; }).join("")}</div>
      <a class="btn btn--sec" href="#panorama">${I("monitor", "i-s")} Volver a la vista de ${esc(st.docente.nombre)}</a>`, { title: "Vista familia" });
  };

  /* ------------------------------------------------------------ inicio familia */
  V.familiaHome = (estId) => {
    const e = Q.est(estId), pend = Q.familiaPendientes(estId), env = Q.familiaEnviadas(estId).slice(0, 8), msgs = Q.familiaMensajes(estId);
    const estadoFam = (x) => x.estado === "aclarar" ? `<span class="badge badge--aclarar">${U.dot("aclarar", true)}${esc(S().docente.nombre)} te hizo una pregunta</span>`
      : x.estado === "reunion" ? `<span class="badge badge--reunion">${U.dot("reunion", true)}Lo contarás en la reunión</span>` : `<span class="badge badge--pendiente">${U.dot("pendiente", true)}Por responder</span>`;
    const enviadoFam = (x) => x.estado === "incorporado" ? `<span class="badge badge--incorporado">${U.dot("incorporado", true)}Revisado</span>` : x.estado === "aclarar" ? `<span class="badge badge--aclarar">${U.dot("aclarar", true)}Pregunta</span>` : `<span class="badge badge--recibido">${U.dot("recibido", true)}Recibido</span>`;
    return shell(`
      <section class="fam-hi"><div class="fam-hi__txt"><div class="fam-hi__s">Hola, ${esc(e.familia.apoderado.split(" (")[0] || "familia")}</div><h1 class="fam-hi__h">Familia de ${esc(first(e))}</h1><div class="fam-hi__d">${pend.length ? (pend.length === 1 ? "Tienes 1 cosa por responder" : `Tienes ${pend.length} cosas por responder`) : "Estás al día"}</div></div>${H.M.dots("fam-hi__dots", 5, 4, "tr")}${H.M.ghost("fam-hi__ghost")}</section>
      ${msgs.length ? `<section class="stack" style="gap:10px"><h3 style="font-size:16px">${msgs.length === 1 ? "Tienes un mensaje" : `Tienes ${msgs.length} mensajes`} de ${esc(S().docente.nombre)}</h3>${msgs.map((x) => `<a class="fam-card fam-msg" href="#familia/${e.id}/${x.id}">
          <div class="row" style="gap:10px"><span class="av av--s fam-msg__av">${esc(iniDoc())}</span><span class="spacer"><span class="strong small" style="display:block">${esc(S().docente.nombre)} vio lo que enviaste</span><span class="xs muted">${esc(Q.act(x.actividadId).nombre)} · ${F.relativa(x.devolucion.fecha)}</span></span><span class="new-dot"></span></div>
          <div class="fam-msg__t">«${esc(x.devolucion.texto)}»</div><span class="link">Leer y responder ${I("chevR", "i-s")}</span></a>`).join("")}</section>` : ""}
      ${pend.length ? `<section class="stack" style="gap:10px"><h3 style="font-size:16px">Por responder</h3>${pend.map((x) => { const a = Q.act(x.actividadId); return `<a class="fam-card fam-pend tile--${(Q.actividades().indexOf(a) % 4) + 1}" href="#familia/${e.id}/${x.id}">${H.M.sticker(Q.actividades().indexOf(a), "fam-pend__st")}
          <div class="row"><span class="strong spacer">${esc(a.nombre)}</span>${I("chevR", "i-s")}</div>
          <div class="small muted fam-pend__d">${x.estado === "aclarar" ? esc(Q.lastEvent(x, ["aclaracion"]).texto) : `Un video corto o una foto de ${esc(first(e))}. ${esc(Q.per(x.periodoId).nombre)}.`}</div>
          <div class="row-wrap">${estadoFam(x)}<span class="xs faint">${F.relativa(x.eventos[0].fecha)}</span></div></a>`; }).join("")}</section>`
        : `<div class="fam-card" style="align-items:center;text-align:center;padding:28px 16px">${I("check")}<div class="strong">Estás al día</div><div class="small muted">Cuando ${esc(S().docente.nombre)} te pida algo, aparecerá aquí.</div></div>`}
      <details class="fam-sent" ${matchMedia("(min-width: 721px)").matches ? "open" : ""}><summary><h3 style="font-size:16px">Lo que ya enviaste</h3><span class="fam-sent__n">${env.length}</span></summary>
        ${env.length ? `<div class="fam-card" style="padding:0;gap:0"><div class="list">${env.map((x) => { const ev = Q.lastEvent(x, ["respuesta", "respuesta-aclaracion"]); return `<a class="li" href="#familia/${e.id}/${x.id}" style="padding:12px 16px">${I(ev && ev.adjunto ? (ev.adjunto.tipo === "video" ? "video" : "image") : "text")}<div class="li__main"><div class="li__t small">${esc(Q.act(x.actividadId).nombre)}</div><div class="li__d xs">${ev ? F.corta(ev.fecha) : ""} · ${esc(Q.per(x.periodoId).nombre)}${x.devolucion ? ` · ${I("text", "i-s")} Mensaje de ${esc(S().docente.nombre)}` : ""}</div></div>${enviadoFam(x)}</a>`; }).join("")}</div></div>` : '<div class="small faint">Todavía no has enviado nada.</div>'}
      </details>
      ${U.demo(`Ver lo que ve ${S().docente.nombre} →`, 'data-go="#panorama"')}`, { back: "#familia", title: `Familia de ${first(e)}` });
  };

  /* ---------------------------------------------------------------- responder */
  V.familiaResponder = ([estId, intId]) => {
    const e = Q.est(estId), x = Q.int(intId);
    if (!x || x.estudianteId !== estId) return V.familiaHome(estId);
    if (fam.intId !== intId) resetFam(intId);
    if (!fam.enviado && ["recibido", "incorporado"].includes(x.estado)) return V.familiaDetalle(e, x);
    const a = Q.act(x.actividadId), doc = S().docente.nombre;
    const back = `#familia/${estId}`;

    if (fam.enviado) {
      const enReu = fam.modo === "reunion";
      return shell(`
        <section class="fam-big fam-big--done">
          <div class="fam-big__art">${H.M.dots("fam-big__dots", 5, 4, "tr")}${H.M.ghost("fam-big__ghost")}${H.M.star("fam-big__st")}${H.M.star("fam-big__st fam-big__st--2")}${H.M.flower("fam-big__fl")}</div>
          <h1 class="fam-big__h">${enReu ? "¡Nos vemos en la reunión!" : "¡Gracias!"}</h1>
          <p class="fam-big__p">${enReu ? `${esc(doc)} sabe que se lo contarás en persona. La solicitud queda abierta hasta entonces.` : `Tu respuesta llegó a ${esc(doc)}. Si necesita saber algo más, te escribirá por aquí.`}</p>
        </section>
        <div class="fam-card"><dl class="kv"><dt>Actividad</dt><dd>${esc(a.nombre)}</dd><dt>Período</dt><dd>${esc(Q.per(x.periodoId).nombre)}</dd>${fam.adjunto ? `<dt>Archivo</dt><dd>${esc(fam.adjunto.nombre)}</dd>` : ""}${enReu && Q.proximaReunion() ? `<dt>Reunión</dt><dd>${F.larga(Q.proximaReunion().fecha)}, ${F.hora(Q.proximaReunion().fecha)}</dd>` : ""}</dl></div>
        <a class="btn btn--l btn--block" href="${back}">Volver a mis solicitudes</a>
        ${U.demo(`Ver lo que ve ${doc} →`, `data-go="#panorama" data-flash="${x.id}"`)}`, { back, title: a.nombre });
    }

    const acl = x.estado === "aclarar" ? Q.lastEvent(x, ["aclaracion"]) : null;
    const reuInfo = x.estado === "reunion" ? Q.lastEvent(x, ["reunion"]) : null;
    let paso = "";
    if (!fam.modo) {
      paso = "";
    } else if (fam.modo === "reunion") {
      const r = Q.proximaReunion();
      paso = `<div class="fam-card stack"><h3 style="font-size:17px">Contarlo en la reunión</h3><p class="muted">Se lo contarás a ${esc(doc)} ${r ? `el ${F.larga(r.fecha)} a las ${F.hora(r.fecha)}` : "en la próxima reunión"}. La solicitud seguirá abierta hasta entonces.</p>
        <button class="btn btn--l btn--block" data-action="fam-reunion">Sí, lo contaré en la reunión</button><button class="btn btn--ghost btn--block" data-action="fam-modo" data-modo="">Elegir otra forma</button></div>`;
    } else {
      const esArchivo = fam.modo === "video" || fam.modo === "foto";
      let archivo = "";
      if (esArchivo && !fam.adjunto && !fam.subiendo) {
        const acc = fam.modo === "video" ? "video/*" : "image/*";
        archivo = `<label class="upload" data-drop>${I(fam.modo === "video" ? "video" : "image")}<span class="strong">${fam.modo === "video" ? "Elegir video" : "Elegir foto"}</span><span class="small muted">${fam.modo === "video" ? "De menos de un minuto" : "Que se vea el resultado"}</span><input type="file" accept="${acc}" data-change="fam-file" class="sr"></label>
          <div class="row-wrap" style="justify-content:center"><label class="btn btn--sec">${I(fam.modo === "video" ? "video" : "image", "i-s")} ${fam.modo === "video" ? "Grabar ahora" : "Sacar foto"}<input type="file" accept="${acc}" capture="environment" data-change="fam-file" class="sr"></label><button class="btn btn--ghost" data-action="fam-ejemplo">Usar uno de ejemplo</button></div>`;
      } else if (fam.subiendo) {
        archivo = `<div class="fam-card up"><div class="up__gh" aria-hidden="true">${H.M.ghost()}<span class="up__box">${I(fam.modo === "video" ? "video" : "image", "i-s")}</span></div><div class="up__main"><div class="row"><span class="strong small spacer ellipsis">${esc(fam.subiendoNombre || "archivo")}</span><span class="small strong num" data-pct>${Math.round(fam.subiendo)} %</span></div><div class="up__bar"><i style="width:${fam.subiendo}%" data-bar></i></div><span class="xs muted">Llevándoselo a ${esc(S().docente.nombre)}…</span></div></div>`;
      } else if (fam.adjunto) {
        archivo = `<div class="fam-card">${U.evid(fam.adjunto, true)}<div class="row"><span class="small spacer ellipsis">${I("check", "i-s")} ${esc(fam.adjunto.nombre)}${fam.adjunto.duracion ? " · " + esc(fam.adjunto.duracion) : ""}</span><button class="link" data-action="fam-quitar">Cambiar</button></div></div>`;
      }
      const listo = fam.modo === "texto" ? true : !!fam.adjunto;
      paso = `${archivo}
        <label class="field"><span>${fam.modo === "texto" ? "Tu mensaje" : "Comentario (opcional)"}</span><textarea class="textarea" data-input="fam-texto" rows="4" placeholder="${fam.modo === "texto" ? `Cuéntale a ${esc(doc)} cómo le fue a ${esc(first(e))}` : "Algo que quieras contar"}">${esc(fam.texto)}</textarea></label>
        <button class="btn btn--l btn--block" data-action="fam-enviar" ${listo && !fam.subiendo ? "" : "disabled"}>${I("send", "i-s")} Enviar ${acl ? "respuesta" : `a ${esc(doc)}`}</button>
        <button class="btn btn--ghost btn--block" data-action="fam-modo" data-modo="">Elegir otra forma</button>`;
    }
    const k = Math.max(0, Q.actividades().indexOf(a));
    const chips = [["video", "video", "Video"], ["foto", "image", "Foto"], ["texto", "text", "Escribir"], ...(!acl && x.estado !== "reunion" ? [["reunion", "calendar", "En la reunión"]] : [])];
    const big = `<section class="fam-big fam-big--${(k % 4) + 1} ${fam.modo ? "is-compact" : ""}">
        <div class="fam-big__top"><span class="fam-big__chip">${esc(a.nombre)}</span><span class="fam-big__per">${esc(Q.per(x.periodoId).nombre)}</span></div>
        <div class="fam-big__art">${H.M.dots("fam-big__dots", 5, 4, "tr")}${H.M.ghost("fam-big__ghost")}${H.M.star("fam-big__st")}</div>
        <h1 class="fam-big__h">${acl ? `${esc(doc)} te hizo una pregunta` : `¿Nos muestras a ${esc(first(e))} haciéndolo?`}</h1>
        <div class="fam-big__opts" role="group" aria-label="Cómo quieres responder">${chips.map(([m, ic, t]) => `<button class="fam-opt ${fam.modo === m ? "is-on" : ""}" data-action="fam-modo" data-modo="${m}" aria-pressed="${fam.modo === m}">${I(ic, "i-s")} ${t}</button>`).join("")}</div>
      </section>`;
    return shell(`
      ${big}
      ${acl ? `<div class="notice notice--aclarar">${U.dot("aclarar", true)}<div><b>${esc(doc)} te pregunta:</b><br>${esc(acl.texto)}</div></div>` : ""}
      ${reuInfo ? `<div class="notice notice--reunion">${U.dot("reunion", true)}<div>${esc(reuInfo.texto)} Si prefieres, puedes enviarlo ahora.</div></div>` : ""}
      ${paso}
      ${!acl ? `<details class="fam-card fam-pide" ${fam.modo || !matchMedia("(min-width: 721px)").matches ? "" : "open"}><summary><span class="label">Lo que pide ${esc(doc)}</span><span class="strong">Un video corto o una foto de ${esc(first(e))} haciéndolo.</span></summary><ol class="fam-steps">${(a.instrucciones || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ol></details>` : ""}`, { back, title: a.nombre });
  };

  /* --------------------------------------------- detalle de algo ya enviado */
  V.familiaDetalle = (e, x) => {
    const a = Q.act(x.actividadId), doc = S().docente.nombre, dv = x.devolucion;
    const nuevo = dv && !dv.vista;
    A.verDevolucion(x.id); // se marca como leído al abrirlo
    const env = x.eventos.filter((ev) => ev.autor === "familia" && (ev.tipo === "respuesta" || ev.tipo === "respuesta-aclaracion"));
    const reg = Q.lastEvent(x, ["registro"]);
    return shell(`
      <div><div class="xs faint">${esc(Q.per(x.periodoId).nombre)}</div><h1 style="font-size:26px">${esc(a.nombre)}</h1></div>
      ${dv ? `<section class="fam-card fam-dev ${nuevo ? "is-new" : ""}">
          <div class="row" style="gap:10px"><span class="av fam-msg__av">${esc(iniDoc())}</span><span class="spacer"><span class="strong" style="display:block">${esc(S().docente.completo)}</span><span class="xs muted">Docente · ${F.cortaHora(dv.fecha)}</span></span></div>
          <p class="fam-dev__t">${esc(dv.texto)}</p>
          ${x.gracias ? `<div class="notice notice--incorporado small">${I("check", "i-s")}<div>Le diste las gracias a ${esc(doc)}.</div></div>` : `<button class="btn btn--l btn--block" data-action="fam-gracias" data-id="${x.id}">${I("star", "i-s")} Dar las gracias</button>`}
        </section>`
      : `<div class="notice notice--${x.estado === "incorporado" ? "incorporado" : "recibido"}">${U.dot(x.estado === "incorporado" ? "incorporado" : "recibido", true)}<div>${x.estado === "incorporado" ? `${esc(doc)} ya lo revisó y lo sumó al seguimiento de ${esc(first(e))}.` : `${esc(doc)} lo recibió y lo revisará pronto.`}</div></div>`}
      <section class="stack" style="gap:10px"><h3 style="font-size:16px">${env.length ? "Lo que enviaste" : "Lo que contaste"}</h3>
        ${env.length ? env.map((ev) => `<div class="fam-card">${ev.adjunto ? U.evid(ev.adjunto, true) : ""}${ev.texto ? `<div class="quote">«${esc(ev.texto)}»</div>` : ""}<div class="xs faint">${F.cortaHora(ev.fecha)}${ev.tipo === "respuesta-aclaracion" ? " · respuesta a una pregunta" : ""}</div></div>`).join("")
          : reg ? `<div class="fam-card"><div class="quote">«${esc(reg.texto || "Relato en la reunión")}»</div><div class="xs faint">Registrado por ${esc(doc)} · ${F.corta(reg.fecha)}</div></div>` : ""}
      </section>
      <a class="btn btn--sec btn--block" href="#familia/${e.id}">Volver a mis solicitudes</a>`, { back: `#familia/${e.id}`, title: a.nombre });
  };

  /* ------------------------------------------------------------------ acciones */
  X["fam-gracias"] = (el) => { A.agradecer(el.dataset.id); U.toast(`${S().docente.nombre} verá tu agradecimiento`); };
  X["fam-modo"] = (el) => { fam.modo = el.dataset.modo && el.dataset.modo !== fam.modo ? el.dataset.modo : null; fam.adjunto = null; fam.subiendo = 0; H.render(); };
  X["fam-quitar"] = () => { fam.adjunto = null; H.render(); };
  const simularSubida = (nombre, adjuntoPromise) => {
    fam.subiendo = 4; fam.subiendoNombre = nombre; H.render();
    let p = 4;
    const t = setInterval(() => {
      p = Math.min(100, p + 9 + Math.random() * 14); fam.subiendo = p;
      const bar = document.querySelector("[data-bar]"), pct = document.querySelector("[data-pct]");
      if (bar) bar.style.width = p + "%"; if (pct) pct.textContent = Math.round(p) + " %";
      if (p >= 100) { clearInterval(t); adjuntoPromise.then((adj) => { fam.adjunto = adj; fam.subiendo = 0; H.render(); }); }
    }, 220);
  };
  H.changes = H.changes || {};
  H.changes["fam-file"] = (input) => {
    const f = input.files && input.files[0];
    if (!f) return;
    const esVideo = f.type.startsWith("video");
    simularSubida(f.name, esVideo ? U.readVideo(f) : U.readPhoto(f));
  };
  X["fam-ejemplo"] = () => {
    const x = Q.int(fam.intId), e = Q.est(x.estudianteId);
    const base = `${x.actividadId}-${first(e).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}`;
    const adj = fam.modo === "video" ? { tipo: "video", nombre: `${base}.mp4`, duracion: "0:41" } : { tipo: "foto", nombre: `${base}.jpg` };
    simularSubida(adj.nombre, Promise.resolve(adj));
  };
  X["fam-enviar"] = () => {
    const ta = document.querySelector('[data-input="fam-texto"]');
    if (ta) fam.texto = ta.value;
    if (fam.modo === "texto" && !fam.texto.trim()) { ta && ta.focus(); U.toast("Escribe un mensaje antes de enviar"); return; }
    const intId = fam.intId, datos = { texto: fam.texto.trim(), adjunto: fam.adjunto };
    H.cargando(`Enviando a ${S().docente.nombre}`, 1000).then(() => {
      A.responder(intId, datos);
      fam.enviado = true; H.render(); window.scrollTo(0, 0); U.celebrate(document.querySelector(".fam-big__ghost"));
    });
  };
  X["fam-reunion"] = () => { A.contarEnReunion(fam.intId); fam.enviado = true; H.render(); window.scrollTo(0, 0); U.celebrate(document.querySelector(".fam-big__ghost")); };
  H.inputs = H.inputs || {};
  H.inputs["fam-texto"] = (el) => { fam.texto = el.value; };
})();
