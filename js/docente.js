/* ==========================================================================
   HILO · VISTAS DE LA DOCENTE
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, Q = H.q, A = H.act, esc = H.esc, I = U.icon, F = H.fmt;
  const V = (H.views = H.views || {});
  const X = (H.actions = H.actions || {});
  H.submits = H.submits || {}; H.inputs = H.inputs || {}; H.changes = H.changes || {};
  const S = () => H.state();
  const first = (e) => e.nombre.split(" ")[0];
  const vs = (H.viewState = H.viewState || { tab: "revisar", sel: new Set(), actFilter: "", solPer: "" });
  vs.folds = vs.folds || {};

  /* =================================================================
     PANORAMA  ·  bento: una tarea protagonista, bloques secundarios,
     la semana, el programa por actividad y lo último de las familias.
     ================================================================= */
  const TILES = 4; // colores de mosaico definidos en tokens (--tile-1 … --tile-4)
  /* Tarjeta de actividad: cabecera de color con el sticker de la marca y cuerpo blanco */
  const acard = ({ k, tag, name, meta = "", bar = null, foot = "", go = "", attr = "", empty = false }) => `<button class="acard acard--${(k % TILES) + 1} ${empty ? "acard--empty" : ""}" ${attr}>
      <span class="acard__art">${H.M.sticker(k)}<span class="acard__tag">${tag}</span></span>
      <span class="acard__body"><span class="acard__name">${esc(name)}</span>${meta ? `<span class="acard__meta">${meta}</span>` : ""}${bar !== null ? `<span class="acard__bar"><i style="width:${bar}%"></i></span>` : ""}
        <span class="acard__foot">${foot}<span class="spacer"></span>${go ? `<span class="acard__go">${esc(go)} ${I("chevR", "i-s")}</span>` : ""}</span></span>
    </button>`;
  const avs = (ids, n = 4) => { const u = [...new Set(ids)]; return `<span class="avstack">${u.slice(0, n).map((id) => U.av(Q.est(id), "s")).join("")}${u.length > n ? `<span class="av av--s av--more">+${u.length - n}</span>` : ""}</span>`; };
  const listaNombres = (ids, n = 3) => { const ns = [...new Set(ids)].map((id) => first(Q.est(id))); return ns.length > n ? `${ns.slice(0, n).join(", ")} y ${ns.length - n} más` : ns.length > 1 ? `${ns.slice(0, -1).join(", ")} y ${ns[ns.length - 1]}` : ns[0] || ""; };
  const DIAS_C = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  V.panorama = () => {
    const st = H.state(), per = Q.periodo(), k = Q.kpis(), pend = Q.pendientes();
    const acts = Q.actividades();
    const abierto = per.estado === "abierto";
    const total = st.estudiantes.length * acts.length;
    const pct = total ? Math.round((k.incorporado / total) * 100) : 0;
    const atrasadas = pend.sinRespuesta.filter((x) => Q.esperaDias(x) >= 5);
    const reu = Q.proximaReunion();
    const diasReu = reu ? Math.ceil((new Date(reu.fecha) - new Date(st.clock)) / 86400000) : null;
    const hora = Number(st.clock.slice(11, 13));
    const saludo = hora < 12 ? "Buenos días" : hora < 20 ? "Buenas tardes" : "Buenas noches";

    /* --- tarjeta protagonista: lo más importante del día --- */
    let hero;
    if (!abierto) hero = { tone: "neutral", lbl: per.estado === "cerrado" ? "Período cerrado" : "Período sin abrir", t: per.nombre, d: per.estado === "cerrado" ? "Puedes revisar lo que se incorporó y ver los informes." : "Ábrelo en Programa para empezar a pedir.", btn: per.estado === "cerrado" ? "Ver informes" : "Ir a Programa", attr: `data-go="${per.estado === "cerrado" ? "#informes" : "#programa"}"` };
    else if (pend.revisar.length) hero = { tone: "recibido", lbl: "Para hoy", n: pend.revisar.length, t: pend.revisar.length === 1 ? "respuesta por revisar" : "respuestas por revisar", d: `Enviadas por ${listaNombres(pend.revisar.map((x) => x.estudianteId))}.`, ids: pend.revisar.map((x) => x.estudianteId), btn: "Empezar a revisar", attr: `data-action="int" data-id="${pend.revisar[0].id}"` };
    else if (atrasadas.length) hero = { tone: "pendiente", lbl: "Para hoy", n: atrasadas.length, t: atrasadas.length === 1 ? "familia sin responder" : "familias sin responder", d: "Hace 5 días o más. Un recordatorio suele bastar.", ids: atrasadas.map((x) => x.estudianteId), btn: "Enviar recordatorio", attr: `data-action="recordar-confirm" data-ids="${atrasadas.map((x) => x.id).join(",")}"` };
    else if (!st.solicitudes.some((x) => x.periodoId === st.periodo)) hero = { tone: "recibido", lbl: "Primer paso", t: `Pide tu primer antecedente de ${per.nombre.split(" ")[0].toLowerCase()}`, d: "Eliges una actividad y a qué familias pedírsela. Les llega un enlace por WhatsApp, sin crear cuenta.", btn: "Crear mi primera solicitud", attr: 'data-action="nueva-solicitud"' };
    else if (pend.sinRespuesta.length || pend.reunion.length) hero = { tone: "pendiente", lbl: "Esperando", n: pend.sinRespuesta.length + pend.reunion.length, t: pend.sinRespuesta.length + pend.reunion.length === 1 ? "familia por responder" : "familias por responder", d: "Cuando respondan, lo verás aquí para revisarlo. Mientras, puedes simular la respuesta desde la vista de familia.", ids: [...pend.sinRespuesta, ...pend.reunion].map((x) => x.estudianteId), btn: "Ver como una familia", attr: 'data-go="#familia"' };
    else hero = { tone: "incorporado", lbl: "Todo al día", t: "No hay nada urgente", d: "Buen momento para pedir lo que falta del programa.", btn: "Nueva solicitud", attr: 'data-action="nueva-solicitud"' };
    const heroHtml = `<article class="hero hero--${hero.tone}">
        <div class="hero__txt">
          <span class="hero__lbl">${esc(hero.lbl)}</span>
          <h2 class="hero__t">${hero.n ? `<span class="num" data-count="${hero.n}">${hero.n}</span> ` : ""}${esc(hero.t)}</h2>
          <p class="hero__d">${esc(hero.d)}</p>
          ${hero.ids ? avs(hero.ids, 5) : ""}
          <button class="btn btn--dark" ${hero.attr}>${esc(hero.btn)} ${I("chevR", "i-s")}</button>
        </div>
        <div class="hero__art" aria-hidden="true">${H.M.dots("hero__dots", 5, 4, "tr")}${H.M.thread("hero__thread")}${hero.tone === "pendiente" ? H.M.flower("hero__shape") : H.M.star("hero__shape")}${H.M.ghost("hero__ghost")}</div>
      </article>`;

    /* --- bloques secundarios --- */
    const minis = [];
    if (abierto && hero.tone !== "pendiente" && atrasadas.length) minis.push(`<button class="mini mini--pendiente" data-action="recordar-confirm" data-ids="${atrasadas.map((x) => x.id).join(",")}"><span class="mini__n num">${atrasadas.length}</span><span class="mini__t">${atrasadas.length === 1 ? "Familia sin responder" : "Familias sin responder"}</span><span class="mini__d">${esc(listaNombres(atrasadas.map((x) => x.estudianteId), 2))}</span><span class="mini__go">Recordar ${I("chevR", "i-s")}</span></button>`);
    if (pend.aclarar.length) minis.push(`<button class="mini mini--aclarar" ${pend.aclarar.length === 1 ? `data-action="int" data-id="${pend.aclarar[0].id}"` : 'data-action="tab" data-tab="aclarar" data-go="#pendientes"'}><span class="mini__n num">${pend.aclarar.length}</span><span class="mini__t">${pend.aclarar.length === 1 ? "Pregunta en espera" : "Preguntas en espera"}</span><span class="mini__d">${esc(listaNombres(pend.aclarar.map((x) => x.estudianteId), 2))}</span><span class="mini__go">Ver ${I("chevR", "i-s")}</span></button>`);
    if (reu) minis.push(`<a class="mini mini--reunion" href="#reunion/${reu.id}"><span class="mini__n num">${diasReu <= 0 ? "Hoy" : diasReu}<small>${diasReu > 0 ? (diasReu === 1 ? " día" : " días") : ""}</small></span><span class="mini__t">Reunión de apoderados</span><span class="mini__d">${F.diaMes(reu.fecha)}, ${F.hora(reu.fecha)}</span><span class="mini__go">Preparar ${I("chevR", "i-s")}</span></a>`);
    if (!reu) minis.push(`<a class="mini mini--reunion" href="#reuniones"><span class="mini__n">${I("calendar")}</span><span class="mini__t">Sin reunión agendada</span><span class="mini__d">Agenda la próxima con las familias</span><span class="mini__go">Agendar ${I("chevR", "i-s")}</span></a>`);
    if (minis.length < 2) { const sinPedir = Q.actividades().filter((a) => !st.solicitudes.some((x) => x.periodoId === st.periodo && x.actividadId === a.id)).length; minis.push(`<button class="mini mini--pedir" data-action="nueva-solicitud"><span class="mini__n num">${sinPedir}</span><span class="mini__t">${sinPedir === 1 ? "Actividad sin pedir" : "Actividades sin pedir"}</span><span class="mini__d">este mes</span><span class="mini__go">Pedir ${I("chevR", "i-s")}</span></button>`); }
    minis.push(`<a class="mini mini--avance" href="#informes"><span class="ring" style="--p:${pct}"><span class="num">${pct}%</span></span><span class="mini__t">Avance de ${esc(per.nombre.split(" ")[0].toLowerCase())}</span><span class="mini__d">${k.incorporado} de ${total} listas</span><span class="mini__go">Informes ${I("chevR", "i-s")}</span></a>`);

    /* --- la semana --- */
    const hoy = new Date(st.clock);
    const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7)); lunes.setHours(0, 0, 0, 0);
    const novs = Q.novedades().filter((n) => n.x.periodoId === st.periodo);
    const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(lunes); d.setDate(lunes.getDate() + i); const iso = H.isoLocal(d).slice(0, 10); return { iso, d, n: novs.filter((n) => n.e.fecha.slice(0, 10) === iso).length, hoy: iso === st.clock.slice(0, 10), futuro: d > hoy }; });
    const diaSel = vs.dia && dias.some((d) => d.iso === vs.dia) ? vs.dia : null;
    const feed = (diaSel ? novs.filter((n) => n.e.fecha.slice(0, 10) === diaSel) : novs.filter((n) => n.e.fecha >= H.isoLocal(lunes))).slice(0, 6);
    const diaTxt = diaSel ? (diaSel === st.clock.slice(0, 10) ? "hoy" : `el ${F.larga(diaSel + "T12:00")}`) : "esta semana";

    /* --- programa por actividad (mosaicos) --- */
    const orden = [...acts].sort((a, b) => Q.kpis(st.periodo, b.id).recibido - Q.kpis(st.periodo, a.id).recibido);
    const tiles = orden.map((a, i) => {
      const ka = Q.kpis(st.periodo, a.id), n = st.estudiantes.length, sin = n - ka.total;
      const tag = ka.recibido ? `${ka.recibido} por revisar` : ka.pendiente + ka.reunion ? `${ka.pendiente + ka.reunion} esperando` : sin ? `${sin} sin pedir` : "Completa";
      const ids = S().intercambios.filter((x) => x.actividadId === a.id && x.periodoId === st.periodo && x.estado === "recibido").map((x) => x.estudianteId);
      const go = ka.recibido ? `data-action="act-revisar" data-act="${a.id}"` : sin && abierto ? `data-action="nueva-solicitud" data-act="${a.id}" data-sin="1"` : `data-go="#solicitudes"`;
      const goTxt = ka.recibido ? "Revisar" : sin && abierto ? "Pedir" : "Ver";
      return acard({ k: acts.indexOf(a), tag: `${ka.recibido ? U.dot("recibido", true) : ""}${esc(tag)}`, name: a.nombre, meta: `<b class="num">${ka.incorporado}</b> de ${n} listas`, bar: n ? (ka.incorporado / n) * 100 : 0, foot: ids.length ? avs(ids, 3) : "", go: goTxt, attr: go });
    }).join("");

    return `
      <header class="greet">
        <button class="greet__help" data-action="recorrido" aria-label="Recorrido guiado">${H.M.ghost()}</button>
        <span class="av av--me greet__av hide-l" aria-hidden="true">${esc(st.docente.completo.split(" ").slice(0, 2).map((p) => p[0] || "").join("").toUpperCase())}</span>
        <div><div class="greet__date">${F.larga(st.clock).replace(/^./, (c) => c.toUpperCase())}</div><h1 class="greet__h">${saludo}, ${esc(st.docente.nombre)}</h1></div>
        <div class="row-wrap greet__acts"><button class="btn btn--ghost" data-action="recorrido">${I("play", "i-s")} ¿Cómo funciona?</button>${abierto ? `<button class="btn" data-action="nueva-solicitud">${I("plus")} Nueva solicitud</button>` : ""}<button class="btn btn--sec" data-action="registrar">${I("note")} Registrar</button></div>
      </header>

      <section class="bento">${heroHtml}${primerosPasos(st) || `<div class="minis">${minis.slice(0, 4).join("")}</div>`}</section>

      <section class="blk blk--week">
        <div class="blk__h"><h2>Esta semana</h2><span class="muted small">${diaSel ? `<button class="link" data-action="dia" data-d="">Ver toda la semana</button>` : "Toca un día para ver lo que llegó"}</span></div>
        <div class="week" role="group" aria-label="Días de la semana">${dias.map((d) => `<button class="day ${d.hoy ? "is-today" : ""}" aria-pressed="${diaSel === d.iso}" data-action="dia" data-d="${d.iso}" ${d.futuro ? "disabled" : ""}><span class="day__w">${DIAS_C[d.d.getDay()]}</span><span class="day__n num">${d.d.getDate()}</span><span class="day__dots">${d.n ? `<i></i>${d.n > 1 ? "<i></i>" : ""}${d.n > 3 ? "<i></i>" : ""}` : ""}</span></button>`).join("")}</div>
      </section>

      <div class="split">
        <section class="blk blk--prog">
          <div class="blk__h"><h2>Tu programa</h2><a class="link" href="#informes">Ver informes</a></div>
          <div class="acards">${tiles}</div>
        </section>
        <section class="blk blk--feed">
          <div class="blk__h"><h2>Lo que llegó ${esc(diaTxt)}</h2><button class="link" data-action="novedades">Ver todo</button></div>
          <div class="feed2">${feed.length ? feed.map(({ x, e }) => { const est = Q.est(x.estudianteId); return `<button class="fi" data-action="int" data-id="${x.id}">${U.av(est)}<span class="fi__main"><span class="fi__t">${esc(est.familia.nombre)} ${esc(novFrase(e))} <b>${esc(Q.act(x.actividadId).nombre)}</b></span><span class="fi__d">${e.fecha > st.vistoHasta ? '<span class="new-dot"></span>' : ""}${F.relativa(e.fecha)}</span></span>${x.estado === "recibido" ? '<span class="chip-go">Revisar</span>' : ""}</button>`; }).join("") : `<div class="feed2__empty">${I("inbox")}<span>No llegó nada ${esc(diaTxt)}.</span></div>`}</div>
          ${U.demo("Ver la plataforma como una familia →", 'data-go="#familia"')}
        </section>
      </div>`;
  };

  /* Primeros pasos: solo en una cuenta nueva, hasta incorporar el primer antecedente */
  function primerosPasos(st) {
    if (st.modo !== "vacio" || st.intercambios.some((x) => x.estado === "incorporado")) return "";
    const pasos = [
      [true, "Crear tu curso", `${st.curso.nombre} · ${st.estudiantes.length} estudiantes`, ""],
      [true, "Elegir actividades", `${Q.actividades().length} del programa ${st.programa.nombre}`, 'data-go="#programa"'],
      [st.solicitudes.length > 0, "Enviar tu primera solicitud", "Una actividad, las familias que elijas", 'data-action="nueva-solicitud"'],
      [st.intercambios.some((x) => x.eventos.some((e) => e.autor === "familia")), "Recibir una respuesta", "Simúlala desde la vista de familia", 'data-go="#familia"'],
      [false, "Revisar y valorar", "Incorpora lo que llegó y responde a la familia", st.intercambios.some((x) => x.estado === "recibido") ? 'data-action="tab" data-tab="revisar" data-go="#pendientes"' : ""],
    ];
    const hechos = pasos.filter((p) => p[0]).length;
    const sig = pasos.findIndex((p) => !p[0]);
    return `<section class="steps-card" aria-labelledby="t-pp">
      <div class="steps-card__h"><h2 id="t-pp">Primeros pasos</h2><span class="num">${hechos}/${pasos.length}</span></div>
      <div class="steps-card__bar"><i style="width:${(hechos / pasos.length) * 100}%"></i></div>
      <ol class="pp">${pasos.map(([ok, t, d, attr], i) => { const tag = attr && !ok ? "button" : "div"; return `<li><${tag} class="pp__i ${ok ? "is-done" : ""} ${i === sig ? "is-next" : ""}" ${tag === "button" ? attr : ""}><span class="pp__c">${ok ? I("check", "i-s") : i + 1}</span><span class="pp__txt"><b>${esc(t)}</b><span>${esc(d)}</span></span>${i === sig && attr ? I("chevR", "i-s") : ""}</${tag}></li>`; }).join("")}</ol>
    </section>`;
  }

  /* Tabla del curso (vive en Estudiantes, vista "Tabla") */
  function courseTable() {
    const st = H.state(), per = Q.periodo(), acts = Q.actividades(), abierto = per.estado === "abierto";
    const filtros = [["todo", "Todo"], ["revisar", "Por revisar"], ["espera", "Esperando"], ["sin", "Sin pedir"], ["listo", "Listo"]];
    const f = vs.pfilter || "todo";
    const match = (c) => f === "todo" || (f === "revisar" && c && c.estado === "recibido") || (f === "espera" && c && ["pendiente", "reunion", "aclarar"].includes(c.estado)) || (f === "sin" && !c) || (f === "listo" && c && c.estado === "incorporado");
    const chip = (c, e, a) => {
      if (!c) return abierto ? `<button class="cchip cchip--vacio" data-action="nueva-solicitud" data-act="${a.id}" data-est="${e.id}" aria-label="Pedir ${esc(a.nombre)} a la familia de ${esc(first(e))}">${I("plus", "i-s")}<span>Pedir</span></button>` : `<span class="cchip cchip--vacio is-off">—</span>`;
      const lbl = { pendiente: "Esperando", reunion: "En reunión", recibido: "Revisar", aclarar: "Pregunta", incorporado: H.VALORES[c.valoracion] }[c.estado];
      const title = `${e.nombre} · ${a.nombre}: ${U.ESTADOS[c.estado].label}${c.valoracion ? " · " + H.VALORES[c.valoracion] : ""}`;
      return `<button class="cchip cchip--${c.estado} ${H.flash === c.id ? "flash" : ""}" data-action="int" data-id="${c.id}" title="${esc(title)}" aria-label="${esc(title)}">${U.dot(c.estado, true)}<span>${esc(lbl)}</span></button>`;
    };
    const rows = st.estudiantes.map((e) => { const pr = Q.progresoEst(e.id); return `<tr><td><div class="who">${U.av(e, "s")}<div><button data-go="#estudiante/${e.id}">${esc(e.nombre)}</button><div class="xs faint num">${pr.incorporadas}/${pr.total} listas</div></div></div></td>${acts.map((a) => { const c = Q.celda(e.id, a.id); return `<td class="${match(c) ? "" : "dim"}">${chip(c, e, a)}</td>`; }).join("")}</tr>`; }).join("");
    H.flash = null;
    return `<section class="card card--flush">
      <div class="mx-head"><div class="small muted">Toca una casilla para ver el detalle${abierto ? " o pedir lo que falta" : ""}.</div><div class="seg" role="group" aria-label="Filtrar casillas">${filtros.map(([id, l]) => `<button aria-pressed="${f === id}" data-action="pfilter" data-f="${id}">${l}</button>`).join("")}</div></div>
      <div class="scroll-x"><table class="matrix matrix--soft"><thead><tr><th>Estudiante</th>${acts.map((a) => `<th>${esc(a.nombre)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="legend">${[["recibido", "Revisar: llegó algo"], ["pendiente", "Esperando a la familia"], ["aclarar", "Pregunta pendiente"], ["reunion", "Lo contará en reunión"], ["incorporado", "Listo, con valoración"]].map(([e, l]) => `<span>${U.dot(e, true)} ${l}</span>`).join("")}</div>
    </section>`;
  }
  X.dia = (el) => { vs.dia = el.dataset.d || null; H.keepScroll = true; H.render(); };
  X["act-revisar"] = (el) => { vs.tab = "revisar"; vs.actFilter = el.dataset.act; H.go("#pendientes"); };
  const novFrase = (e) => ({ respuesta: e.adjunto ? (e.adjunto.tipo === "video" ? "envió un video de" : "envió una foto de") : "escribió sobre", "respuesta-aclaracion": "respondió tu pregunta de", reunion: "contará en la reunión", gracias: "agradeció tu mensaje sobre" }[e.tipo] || "respondió en");
  X["hist-all"] = (el) => { vs.histAll = el.dataset.id; H.keepScroll = true; H.render(); };
  X.pfilter = (el) => { vs.pfilter = el.dataset.f; H.keepScroll = true; H.render(); };
  const novTexto = (e) => ({ respuesta: e.adjunto ? (e.adjunto.tipo === "video" ? "Envió un video" : "Envió una foto") : "Envió un mensaje", "respuesta-aclaracion": "Respondió la aclaración", reunion: "Lo contará en la reunión", gracias: "Dio las gracias por tu mensaje" }[e.tipo] || "Respondió");

  /* =================================================================
     PENDIENTES
     ================================================================= */
  V.pendientes = () => {
    const p = Q.pendientes();
    const tabs = [["revisar", "Por revisar", p.revisar], ["aclarar", "Por aclarar", p.aclarar], ["sin", "Sin respuesta", p.sinRespuesta], ["reunion", "En reunión", p.reunion]];
    const cur = tabs.find((t) => t[0] === vs.tab) || tabs[0];
    let items = cur[2];
    if (vs.actFilter) items = items.filter((x) => x.actividadId === vs.actFilter);
    const sinTab = cur[0] === "sin" || cur[0] === "aclarar";
    vs.sel = new Set([...vs.sel].filter((id) => items.some((x) => x.id === id)));
    const meta = (x) => {
      if (x.estado === "recibido") { const e = Q.lastEvent(x, ["respuesta", "respuesta-aclaracion", "registro"]); return `${e.tipo === "registro" ? "Registrado" : "Llegó"} ${F.relativa(e.fecha)}${e.adjunto && e.adjunto.tipo !== "relato" ? " · " + (e.adjunto.tipo === "video" ? "Video" : "Foto") : e.tipo === "registro" ? " · Relato" : " · Mensaje"}`; }
      if (x.estado === "aclarar") return `Aclaración pedida ${F.relativa(Q.lastEvent(x, ["aclaracion"]).fecha)}`;
      if (x.estado === "reunion") return Q.lastEvent(x, ["reunion"]).texto;
      const recs = x.eventos.filter((e) => e.tipo === "recordatorio").length;
      return `Enviada hace ${Q.diasDesde(x.eventos[0].fecha)} días${recs ? ` · ${recs} ${recs === 1 ? "recordatorio" : "recordatorios"}` : ""}`;
    };
    const btn = (x) => x.estado === "recibido" ? `<button class="btn btn--s" data-action="int" data-id="${x.id}">Revisar</button>`
      : x.estado === "reunion" ? `<button class="btn btn--sec btn--s" data-action="registrar" data-est="${x.estudianteId}" data-act="${x.actividadId}">Registrar</button>`
      : `<button class="btn btn--sec btn--s" data-action="recordar" data-ids="${x.id}">Recordar</button>`;
    return `
      <div class="page-head"><div><h1>Pendientes</h1><p>Lo que necesita tu atención en ${esc(Q.periodo().nombre.toLowerCase())}.</p></div>
        <select class="select select--s" data-change="act-filter" aria-label="Filtrar por actividad" style="width:auto"><option value="">Todas las actividades</option>${Q.actividades().map((a) => `<option value="${a.id}" ${vs.actFilter === a.id ? "selected" : ""}>${esc(a.nombre)}</option>`).join("")}</select></div>
      <div class="card card--flush">
        <div class="tabs" role="tablist" style="padding:0 12px">${tabs.map(([id, l, xs]) => `<button role="tab" aria-selected="${cur[0] === id}" data-action="tab" data-tab="${id}">${l}<span class="n num">${xs.length}</span></button>`).join("")}</div>
        ${sinTab && items.length ? `<div class="row-wrap" style="padding:10px 20px;border-bottom:1px solid var(--line)"><label class="check small"><input type="checkbox" data-change="sel-all" ${vs.sel.size === items.length ? "checked" : ""}> Seleccionar todas</label><span class="spacer"></span><button class="btn btn--s" data-action="recordar-confirm" data-ids="${[...(vs.sel.size ? vs.sel : items.map((x) => x.id))].join(",")}">${I("repeat", "i-s")} Recordar a ${vs.sel.size || items.length}</button></div>` : ""}
        <div class="list list--inbox">${items.length ? items.map((x) => { const e = Q.est(x.estudianteId); return `<div class="li">
          ${sinTab ? `<input type="checkbox" class="check" style="width:17px;height:17px;accent-color:var(--accent)" data-change="sel" value="${x.id}" ${vs.sel.has(x.id) ? "checked" : ""} aria-label="Seleccionar ${esc(e.nombre)}">` : ""}
          ${U.av(e)}<button class="li__main" style="text-align:left" data-action="int" data-id="${x.id}"><div class="li__t">${esc(e.nombre)} <span class="muted li__act" style="font-weight:400">${esc(Q.act(x.actividadId).nombre)}</span></div><div class="li__d">${esc(meta(x))}</div></button>
          <span class="hide-s">${U.badge(x.estado)}</span>${btn(x)}</div>`; }).join("") : U.empty("check", "Nada por aquí", cur[0] === "revisar" ? "No hay respuestas esperando revisión." : "No hay elementos en esta bandeja.")}</div>
      </div>`;
  };
  X.tab = (el) => { vs.tab = el.dataset.tab; vs.sel.clear(); if (!el.dataset.go && location.hash.startsWith("#pendientes")) H.render(); };

  /* =================================================================
     ESTUDIANTES
     ================================================================= */
  V.estudiantes = (_, q) => {
    const st = S(), qq = (q.q || "").toLowerCase(), vista = vs.estVista || "tarjetas";
    const cards = st.estudiantes.map((e, i) => {
      const pr = Q.progresoEst(e.id);
      const k = { incorporado: 0, recibido: 0, aclarar: 0, reunion: 0, pendiente: 0 };
      Q.actividades().forEach((a) => { const c = Q.celda(e.id, a.id); if (c) k[c.estado]++; });
      const atencion = k.recibido + k.aclarar;
      const txt = (e.completo + " " + e.familia.apoderado).toLowerCase();
      return `<a class="scard scard--c${U.tono(e.id)}" href="#estudiante/${e.id}" data-search="${esc(txt)}" ${qq && !txt.includes(qq) ? "hidden" : ""}>
        <span class="scard__top">${U.av(e)}<span class="ring ring--s" style="--p:${Math.round((pr.incorporadas / pr.total) * 100)}"><span class="num">${pr.incorporadas}/${pr.total}</span></span></span>
        <span class="scard__name">${esc(e.completo)}</span>
        <span class="scard__fam">${esc(e.familia.apoderado)}</span>
        <span class="scard__foot">${atencion ? `<span class="badge badge--recibido">${atencion} por atender</span>` : k.pendiente + k.reunion ? `<span class="badge badge--pendiente">${k.pendiente + k.reunion} esperando</span>` : '<span class="badge badge--neutral">Al día</span>'}<span class="scard__go">${I("chevR", "i-s")}</span></span>
      </a>`;
    }).join("");
    return `
      <div class="page-head"><div><h1>Estudiantes</h1><p>${st.estudiantes.length} estudiantes · ${esc(st.curso.nombre)} · ${esc(Q.periodo().nombre)}</p></div>
        <div class="row-wrap"><button class="btn" data-action="est-agregar">${I("plus", "i-s")} Agregar</button><div class="seg" role="group" aria-label="Vista"><button aria-pressed="${vista === "tarjetas"}" data-action="est-vista" data-v="tarjetas">Tarjetas</button><button aria-pressed="${vista === "tabla"}" data-action="est-vista" data-v="tabla">Tabla del curso</button></div>
        ${vista === "tarjetas" ? `<label class="search" style="width:min(300px,100%)">${I("search", "i-s")}<input class="input" type="search" placeholder="Buscar estudiante o apoderado" value="${esc(q.q || "")}" data-input="filter-est" aria-label="Buscar estudiante"></label>` : ""}</div></div>
      ${!st.estudiantes.length ? `<div class="card">${U.empty("users", "Todavía no hay estudiantes", "Agrega a tus estudiantes y quién responde por cada uno.", '<button class="btn" data-action="est-agregar">Agregar estudiantes</button>')}</div>` : vista === "tabla" ? courseTable() : `<div class="scards">${cards}</div><div class="empty" data-empty hidden>${I("search")}<div class="strong">Sin resultados</div></div>`}`;
  };
  X["ficha-tab"] = (el) => { vs.fichaTab = el.dataset.t; H.render(); };
  X["est-vista"] = (el) => { vs.estVista = el.dataset.v; H.render(); };
  X["est-agregar"] = () => U.open(U.modal("Agregar estudiantes", `<form class="stack" data-submit="est-agregar">
      <label class="field"><span>Uno por línea: nombre y apellido, coma, quién responde</span><textarea class="textarea" name="lista" rows="6" required autofocus placeholder="Diego Muñoz, Paula (mamá)&#10;Elena Vargas, Rosa (mamá)"></textarea></label>
      <div class="hint">Se puede pegar desde una planilla. Cada familia recibirá sus solicitudes por WhatsApp, sin crear cuenta.</div>
      <div class="row-wrap"><button class="btn" type="submit">Agregar</button><button class="btn btn--sec" type="button" data-action="close-layer">Cancelar</button></div></form>`));
  H.submits["est-agregar"] = (form, fd) => {
    const lista = String(fd.get("lista") || "").split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => { const [completo, ...r] = l.split(/\t|;|,/); return { completo: (completo || "").trim(), apoderado: r.join(",").trim() }; }).filter((x) => x.completo);
    if (!lista.length) return;
    A.agregarEstudiantes(lista); U.close(); U.toast(lista.length === 1 ? "Estudiante agregado" : `${lista.length} estudiantes agregados`);
  };
  X["est-editar"] = (el) => { const e = Q.est(el.dataset.id); U.open(U.modal("Editar estudiante", `<form class="stack" data-submit="est-editar" data-id="${e.id}">
      <label class="field"><span>Nombre y apellido</span><input class="input" name="completo" required value="${esc(e.completo)}" autofocus></label>
      <label class="field"><span>Quién responde</span><input class="input" name="apoderado" value="${esc(e.familia.apoderado)}"></label>
      <div class="row-wrap"><button class="btn" type="submit">Guardar</button><button class="btn btn--sec" type="button" data-action="close-layer">Cancelar</button><span class="spacer"></span><button class="btn btn--danger btn--s" type="button" data-action="est-quitar" data-id="${e.id}">${I("trash", "i-s")} Quitar del curso</button></div></form>`)); };
  H.submits["est-editar"] = (form, fd) => { A.editarEstudiante(form.dataset.id, { completo: fd.get("completo"), apoderado: fd.get("apoderado") }); U.close(); U.toast("Datos guardados"); };
  X["est-quitar"] = (el) => { const e = Q.est(el.dataset.id); U.open(U.modal(`Quitar a ${esc(e.nombre)}`, `<p class="muted">Se quitará del curso junto con sus antecedentes. Esto no se puede deshacer.</p><div class="row-wrap"><button class="btn btn--danger" data-action="est-quitar-ok" data-id="${e.id}">Quitar del curso</button><button class="btn btn--sec" data-action="close-layer">Cancelar</button></div>`)); };
  X["est-quitar-ok"] = (el) => { A.quitarEstudiante(el.dataset.id); U.close(true); H.go("#estudiantes"); U.toast("Estudiante quitado del curso"); };

  V.estudiante = ([id]) => {
    const st = S(), e = Q.est(id);
    if (!e) return V.notFound();
    const acts = Q.actividades(), per = Q.periodo(), abierto = per.estado === "abierto";
    const pr = Q.progresoEst(e.id);
    const xsPer = acts.map((a) => Q.celda(e.id, a.id)).filter(Boolean);
    const pedidas = xsPer.filter((x) => x.solicitudId), resp = pedidas.filter((x) => x.eventos.some((v) => v.autor === "familia" && (v.tipo === "respuesta" || v.tipo === "respuesta-aclaracion")));
    const atencion = xsPer.filter((x) => x.estado === "recibido" || x.estado === "aclarar").length;
    const tiles = acts.map((a, i) => {
      const c = Q.celda(e.id, a.id);
      const estado = c ? (c.estado === "incorporado" ? H.VALORES[c.valoracion] : { pendiente: "Esperando", reunion: "En reunión", recibido: "Por revisar", aclarar: "Pregunta pendiente" }[c.estado]) : "Sin pedir";
      const attr = c ? `data-action="int" data-id="${c.id}"` : abierto ? `data-action="nueva-solicitud" data-act="${a.id}" data-est="${e.id}"` : "disabled";
      const meta = c ? (c.estado === "recibido" ? "Llegó, toca para revisar" : c.estado === "incorporado" ? (c.devolucion ? "Con mensaje a la familia" : "Sin mensaje a la familia") : `Desde el ${F.corta(c.eventos[0].fecha)}`) : abierto ? "Aún no se ha pedido" : "—";
      return acard({ k: i, tag: `${c ? U.dot(c.estado, true) : I("plus", "i-s")} ${esc(estado)}`, name: a.nombre, meta: esc(meta), go: c ? (c.estado === "recibido" ? "Revisar" : "Ver") : abierto ? "Pedir" : "", attr, empty: !c });
    }).join("");
    const evs = [];
    st.intercambios.filter((x) => x.estudianteId === e.id).forEach((x) => x.eventos.forEach((ev) => evs.push({ x, ev })));
    evs.sort((a, b) => b.ev.fecha.localeCompare(a.ev.fecha));
    const hist = evs.slice(0, vs.histAll === id ? 40 : 5).map(({ x, ev }) => `<button class="fi" data-action="int" data-id="${x.id}"><span class="fi__date num">${F.corta(ev.fecha)}</span><span class="fi__main"><span class="fi__t">${esc(evTitulo(ev))}</span><span class="fi__d">${esc(Q.act(x.actividadId).nombre)} · ${esc(Q.per(x.periodoId).nombre)}</span></span>${ev.valoracion ? U.val(ev.valoracion) : ""}</button>`).join("");
    const pasados = st.periodos.filter((p) => p.estado === "cerrado");
    return `
      <div class="crumbs"><a href="#estudiantes">Estudiantes</a>${I("chevR", "i-s")}<span>${esc(e.nombre)}</span></div>
      <div class="profile profile--c${U.tono(e.id)}"><span class="profile__deco" aria-hidden="true">${H.M.dots("profile__dots", 6, 4, "tr")}</span>
      <section class="phero">
        <div class="phero__who">${U.av(e, "l")}<div><h1>${esc(e.completo)}</h1><div class="muted">${esc(e.familia.apoderado)} · responde por ${esc(e.familia.canal)}, sin cuenta</div></div></div>
        <div class="row-wrap">${abierto ? `<button class="btn" data-action="nueva-solicitud" data-est="${e.id}">${I("send", "i-s")} Pedir algo</button>` : ""}<button class="btn btn--sec" data-action="registrar" data-est="${e.id}">${I("note", "i-s")} Registrar</button><a class="btn btn--sec" href="#informe/${e.id}">${I("book", "i-s")} Informe</a><button class="btn btn--ghost btn--icon" data-action="est-editar" data-id="${e.id}" aria-label="Editar estudiante">${I("edit")}</button></div>
      </section></div>
      <div class="stats stats--lift">
        <div class="stat"><span class="ring ring--s" style="--p:${Math.round((pr.incorporadas / pr.total) * 100)}"><span class="num">${pr.incorporadas}/${pr.total}</span></span><span><b><span class="hide-s">Actividades </span>listas</b><span>${esc(per.nombre)}</span></span></div>
        <div class="stat"><span class="stat__n num">${atencion}</span><span><b>Por atender</b><span>Revisar o aclarar</span></span></div>
        <div class="stat"><span class="stat__n num">${resp.length}/${pedidas.length}</span><span><b>Respuestas<span class="hide-s"> de la familia</span></b><span>Este período</span></span></div>
      </div>
      <div class="seg ficha-tabs" role="tablist" aria-label="Secciones de la ficha">${[["act", "Actividades"], ["hist", "Historial"], ["notas", "Notas"]].map(([k, t]) => `<button role="tab" aria-pressed="${(vs.fichaTab || "act") === k}" data-action="ficha-tab" data-t="${k}">${t}</button>`).join("")}</div>
      <div class="split ficha-body ficha-body--${vs.fichaTab || "act"}">
        <section class="blk" data-ft="act"><div class="blk__h"><h2>${esc(st.programa.nombre)}</h2><span class="muted small">${esc(per.nombre)}</span></div><div class="acards acards--ficha">${tiles}</div></section>
        <div class="stack" style="gap:26px">
          <section class="blk" data-ft="hist"><div class="blk__h"><h2>Historial</h2>${evs.length > 5 && vs.histAll !== id ? `<button class="link" data-action="hist-all" data-id="${e.id}">Ver todo (${evs.length})</button>` : ""}</div><div class="feed2">${hist || `<div class="feed2__empty">${I("clock")}<span>Sin historial todavía.</span></div>`}</div></section>
          <section class="blk" data-ft="notas"><div class="blk__h"><h2>Notas</h2><span class="muted small">Solo para ti</span></div><textarea class="textarea" data-blur="nota-est" data-id="${e.id}" placeholder="Apoyos que necesita, acuerdos con la familia…">${esc(e.nota)}</textarea></section>
          ${pasados.map((p) => `<details class="fold fold--card" data-ft="hist" data-fold="per-${p.id}" ${vs.folds["per-" + p.id] ? "open" : ""}><summary>${esc(p.nombre)} <span class="fold__sub">Cerrado</span></summary><div class="stack" style="gap:10px;padding:16px 22px 20px">${acts.map((a) => { const c = Q.celda(e.id, a.id, p.id); return `<div class="row small"><span class="spacer">${esc(a.nombre)}</span>${c && c.valoracion ? U.valFull(c.valoracion) : '<span class="xs faint">Sin registro</span>'}</div>`; }).join("")}</div></details>`).join("")}
          ${U.demo(`Abrir el enlace de la familia de ${first(e)} →`, `data-go="#familia/${e.id}"`)}
        </div>
      </div>`;
  };
  const evTitulo = (ev) => ({ solicitud: "Solicitud enviada", recordatorio: "Recordatorio enviado", respuesta: ev.adjunto ? (ev.adjunto.tipo === "video" ? "La familia envió un video" : "La familia envió una foto") : "La familia envió un mensaje", reunion: "La familia lo contará en reunión", aclaracion: "Aclaración pedida", "respuesta-aclaracion": "La familia respondió la aclaración", incorporado: `Incorporado · ${H.VALORES[ev.valoracion] || ""}`, registro: `Registro: ${ev.adjunto ? ev.adjunto.nombre : "antecedente"}`, devolucion: "Mensaje a la familia", gracias: "La familia dio las gracias", nota: "Nota" }[ev.tipo] || ev.tipo);

  /* =================================================================
     SOLICITUDES
     ================================================================= */
  V.solicitudes = () => {
    const st = S();
    const per = vs.solPer || st.periodo;
    const sols = st.solicitudes.filter((s) => s.periodoId === per).sort((a, b) => b.creada.localeCompare(a.creada));
    return `
      <div class="page-head"><div><h1>Solicitudes</h1><p>Lo que has pedido a las familias y cómo van respondiendo.</p></div>
        <div class="row-wrap"><select class="select select--s" data-change="sol-per" aria-label="Período" style="width:auto">${st.periodos.filter((p) => p.estado !== "sin-abrir").map((p) => `<option value="${p.id}" ${p.id === per ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select>
        ${Q.per(per).estado === "abierto" ? `<button class="btn" data-action="nueva-solicitud">${I("plus")} Nueva solicitud</button>` : ""}</div></div>
      ${sols.length ? `<div class="solcs">${sols.map((s) => { const r = Q.solEstado(s); const a = Q.act(s.actividadId); const k = Math.max(0, Q.actividades().indexOf(a)); const pct = r.total ? Math.round((r.respondidas / r.total) * 100) : 0; return `<a class="solc acard--${(k % TILES) + 1}" href="#solicitud/${s.id}">
        <div class="solc__head"><span class="solc__ic">${H.M.sticker(k)}</span><span class="solc__t"><b>${esc(a ? a.nombre : "Actividad")}</b><span>Enviada el ${F.corta(s.creada)} · ${r.total} ${r.total === 1 ? "familia" : "familias"}</span></span>
          <span class="solc__pct"><b><span class="num" data-count="${pct}">${pct}</span>%</b><span>${r.respondidas === 1 ? "respondió" : "respondieron"}</span></span></div>
        ${U.bar(r.k, r.total)}
        ${U.chips(r.k)}</a>`; }).join("")}</div>`
        : `<div class="card">${U.empty("send", "Aún no hay solicitudes en este período", "Crea una para pedir a las familias un video, foto o relato.", Q.per(per).estado === "abierto" ? `<button class="btn" data-action="nueva-solicitud" style="margin-top:6px">Nueva solicitud</button>` : "")}</div>`}`;
  };

  V.solicitud = ([id]) => {
    const st = S(), s = Q.sol(id);
    if (!s) return V.notFound();
    const a = Q.act(s.actividadId), r = Q.solEstado(s);
    const sinResp = r.xs.filter((x) => x.estado === "pendiente" || x.estado === "aclarar");
    const ej = Q.est(s.estudianteIds[0]);
    return `
      <div class="crumbs"><a href="#solicitudes">Solicitudes</a>${I("chevR", "i-s")}<span>${esc(a.nombre)}</span></div>
      <div class="page-head" style="margin-top:4px"><div><h1>${esc(a.nombre)}</h1><p>${esc(Q.per(s.periodoId).nombre)} · enviada el ${F.diaMes(s.creada)} a ${r.total} ${r.total === 1 ? "familia" : "familias"} por WhatsApp</p></div>
        ${sinResp.length ? `<button class="btn btn--sec" data-action="recordar-confirm" data-ids="${sinResp.map((x) => x.id).join(",")}">${I("repeat", "i-s")} Recordar a ${sinResp.length}</button>` : ""}</div>
      <div class="kpis">${[["recibido", "Por revisar"], ["aclarar", "Por aclarar"], ["pendiente", "Sin respuesta"], ["incorporado", "Incorporadas"]].map(([e, l]) => `<div class="kpi"><span class="kpi__top">${U.dot(e, true)}${l}</span><span class="kpi__n num">${r.k[e] + (e === "pendiente" ? r.k.reunion : 0)}</span></div>`).join("")}</div>
      <div class="grid-main">
        <section class="card card--flush scroll-x"><table class="table"><thead><tr><th>Familia</th><th>Estado</th><th class="hide-s">Último movimiento</th><th></th></tr></thead><tbody>
          ${r.xs.map((x) => { const e = Q.est(x.estudianteId); return `<tr class="click" data-action="int" data-id="${x.id}"><td><div class="row" style="gap:10px">${U.av(e, "s")}<div><div class="strong">${esc(e.familia.nombre)}</div><div class="xs faint">${esc(e.familia.apoderado)}</div></div></div></td><td>${U.badge(x.estado)} ${x.valoracion ? U.val(x.valoracion) : ""}</td><td class="hide-s xs muted">${F.relativa(Q.updated(x))}</td><td style="color:var(--ink-3)">${I("chevR", "i-s")}</td></tr>`; }).join("")}
        </tbody></table></section>
        <div class="stack" style="gap:16px">
          <section class="card"><h3 style="margin-bottom:10px">Mensaje enviado</h3><div class="wa">${esc(Q.mensaje(s, ej))}\n\n🔗 enlace de respuesta</div><div class="hint" style="margin-top:8px">Ejemplo con la familia de ${esc(first(ej))}. Cada familia recibe su nombre.</div></section>
          <section class="card"><h3 style="margin-bottom:10px">Lo que ve la familia</h3><ol class="fam-steps small">${(a.instrucciones || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
          ${U.demo("Abrir el enlace como la primera familia →", `data-go="#familia/${ej.id}"`)}
        </div>
      </div>`;
  };

  /* ------------------------------------------------------- nueva solicitud */
  V["nueva-solicitud"] = () => {
    const st = S();
    const abiertos = st.periodos.filter((p) => p.estado === "abierto");
    if (!abiertos.length) return `<div class="card">${U.empty("lock", "No hay períodos abiertos", "Abre un período en Programa para poder enviar solicitudes.", '<a class="btn" href="#programa">Ir a Programa</a>')}</div>`;
    if (!st.estudiantes.length) return `<div class="card">${U.empty("users", "Primero agrega a tus estudiantes", "Las solicitudes se envían a las familias de tu curso.", '<button class="btn" data-action="est-agregar">Agregar estudiantes</button>')}</div>`;
    if (!Q.actividades().length) return `<div class="card">${U.empty("book", "Primero elige actividades", "Cada solicitud pide una actividad del programa.", '<a class="btn" href="#programa">Ir a Programa</a>')}</div>`;
    const d = (H.draft = H.draft || {});
    if (!d.periodoId || !abiertos.some((p) => p.id === d.periodoId)) d.periodoId = abiertos.some((p) => p.id === st.periodo) ? st.periodo : abiertos[0].id;
    if (!d.actividadId || !Q.act(d.actividadId)) d.actividadId = Q.actividades()[0].id;
    const a = Q.act(d.actividadId);
    if (!d.mensaje || d.mensajeAuto) { d.mensaje = H.mensajeBase(a.nombre, Q.per(d.periodoId).nombre); d.mensajeAuto = true; }
    const ocupado = (e) => { const c = Q.celda(e.id, d.actividadId, d.periodoId); return c && c.estado !== "incorporado" ? c : null; };
    d.estudianteIds = (d.estudianteIds || []).filter((id) => !ocupado(Q.est(id)));
    const libres = st.estudiantes.filter((e) => !ocupado(e));
    const sinSol = st.estudiantes.filter((e) => !Q.celda(e.id, d.actividadId, d.periodoId));
    const ej = Q.est(d.estudianteIds[0] || libres[0]?.id || st.estudiantes[0].id);
    const n = d.estudianteIds.length;
    return `
      <div class="crumbs"><a href="#solicitudes">Solicitudes</a>${I("chevR", "i-s")}<span>Nueva</span></div>
      <div class="page-head" style="margin-top:4px"><div><h1>Nueva solicitud</h1><p>Pide a una o varias familias un antecedente de una actividad del programa.</p></div></div>
      <div class="grid-main">
        <div class="stack" style="gap:16px">
          <section class="card stack"><h3>1 · Qué quieres pedir</h3>
            <div class="grid-2">
              <label class="field"><span>Actividad</span><select class="select" data-change="draft" name="actividadId">${Q.actividades().map((x) => `<option value="${x.id}" ${x.id === d.actividadId ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>
              <label class="field"><span>Período del programa</span><select class="select" data-change="draft" name="periodoId">${abiertos.map((p) => `<option value="${p.id}" ${p.id === d.periodoId ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select></label>
            </div>
            <div class="notice notice--neutral">${I("book", "i-s")}<div><b>Indicador:</b> ${esc(a.indicador)}</div></div>
          </section>
          <section class="card stack"><div class="row-wrap"><h3 class="spacer">2 · A quién</h3>
              <button class="btn btn--ghost btn--s" data-action="draft-sel" data-mode="sin">Sin solicitud (${sinSol.length})</button>
              <button class="btn btn--ghost btn--s" data-action="draft-sel" data-mode="todas">Todas</button>
              <button class="btn btn--ghost btn--s" data-action="draft-sel" data-mode="ninguna">Ninguna</button></div>
            <div class="pick-list list">${st.estudiantes.map((e) => { const oc = ocupado(e); const c = Q.celda(e.id, d.actividadId, d.periodoId); return `<label class="li" style="${oc ? "opacity:.55;cursor:not-allowed" : ""}"><input type="checkbox" data-change="draft-est" value="${e.id}" ${d.estudianteIds.includes(e.id) ? "checked" : ""} ${oc ? "disabled" : ""} style="width:17px;height:17px;accent-color:var(--accent)">${U.av(e, "s")}<div class="li__main"><div class="li__t small">${esc(e.familia.nombre)}</div><div class="li__d xs">${esc(e.familia.apoderado)}</div></div>${c ? U.badge(c.estado, oc ? "Ya tiene " + U.ESTADOS[c.estado].label.toLowerCase() : null) : ""}</label>`; }).join("")}</div>
            <div class="hint">Las familias que ya tienen una solicitud abierta de esta actividad no se pueden volver a elegir.</div>
          </section>
          <section class="card stack"><h3>3 · Mensaje</h3>
            <label class="field"><span>Texto para WhatsApp</span><textarea class="textarea" data-input="draft-msg" rows="4">${esc(d.mensaje)}</textarea></label>
            <div class="hint">Usa {familia} y {estudiante}: se reemplazan por el nombre de cada familia.</div>
          </section>
        </div>
        <div class="stack" style="gap:16px;position:sticky;top:80px">
          <section class="card stack"><h3>Vista previa</h3>
            <div class="wa" data-preview>${esc(d.mensaje.replaceAll("{familia}", `familia de ${first(ej)}`).replaceAll("{estudiante}", first(ej)))}\n\n🔗 enlace de respuesta</div>
            <div class="small muted">Al abrir el enlace, la familia verá:</div>
            <ol class="fam-steps small">${(a.instrucciones || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
            <button class="btn btn--l btn--block" data-action="enviar-solicitud" ${n ? "" : "disabled"}>${I("send", "i-s")} ${n ? `Enviar a ${n} ${n === 1 ? "familia" : "familias"}` : "Elige al menos una familia"}</button>
          </section>
        </div>
      </div>`;
  };
  X["nueva-solicitud"] = (el) => {
    let actividadId = el.dataset.act || null;
    if (!actividadId && el.dataset.est) {
      const libre = Q.actividades().find((a) => { const c = Q.celda(el.dataset.est, a.id); return !c || c.estado === "incorporado"; });
      if (libre) actividadId = libre.id;
    }
    const base = el.dataset.est ? [el.dataset.est] : el.dataset.sin && actividadId ? S().estudiantes.filter((e) => !Q.celda(e.id, actividadId)).map((e) => e.id) : [];
    H.draft = { actividadId, estudianteIds: [...base], base, mensajeAuto: true };
    U.close(true);
    H.go("#nueva-solicitud");
  };
  X["draft-sel"] = (el) => {
    const st = S(), d = H.draft;
    const ocupado = (e) => { const c = Q.celda(e.id, d.actividadId, d.periodoId); return c && c.estado !== "incorporado"; };
    if (el.dataset.mode === "ninguna") d.estudianteIds = [];
    if (el.dataset.mode === "todas") d.estudianteIds = st.estudiantes.filter((e) => !ocupado(e)).map((e) => e.id);
    if (el.dataset.mode === "sin") d.estudianteIds = st.estudiantes.filter((e) => !Q.celda(e.id, d.actividadId, d.periodoId)).map((e) => e.id);
    H.render();
  };
  X["enviar-solicitud"] = () => {
    const d = H.draft, a = Q.act(d.actividadId), n = d.estudianteIds.length;
    U.open(U.modal("Confirmar envío", `
      <dl class="kv"><dt>Actividad</dt><dd>${esc(a.nombre)}</dd><dt>Período</dt><dd>${esc(Q.per(d.periodoId).nombre)}</dd><dt>Familias</dt><dd>${n}: ${esc(d.estudianteIds.map((id) => first(Q.est(id))).join(", "))}</dd><dt>Canal</dt><dd>WhatsApp con enlace de respuesta</dd></dl>
      <div class="notice notice--neutral small">${I("phone", "i-s")} En la demo no se envía ningún mensaje real: cada familia queda con su solicitud pendiente.</div>
      <div class="row-wrap"><button class="btn" data-action="enviar-ok" autofocus>Confirmar envío</button><button class="btn btn--sec" data-action="close-layer">Volver</button></div>`));
  };
  X["enviar-ok"] = () => {
    const d = H.draft;
    const sol = A.crearSolicitud({ actividadId: d.actividadId, periodoId: d.periodoId, estudianteIds: d.estudianteIds, mensaje: d.mensaje });
    H.draft = null;
    U.close(true);
    H.cargando(`Enviando a ${sol.estudianteIds.length} ${sol.estudianteIds.length === 1 ? "familia" : "familias"}`, 1000).then(() => {
    H.go(`#solicitud/${sol.id}`);
    U.celebrate(); U.toast(`Solicitud enviada a ${sol.estudianteIds.length} ${sol.estudianteIds.length === 1 ? "familia" : "familias"}`);
    });
  };

  /* =================================================================
     PROGRAMA
     ================================================================= */
  V.programa = () => {
    const st = S();
    const estadoTag = { abierto: '<span class="badge badge--incorporado">Abierto</span>', cerrado: `<span class="tag">${I("lock", "i-s")}&nbsp;Cerrado</span>`, "sin-abrir": '<span class="tag">Sin abrir</span>' };
    return `
      <div class="page-head"><div><h1>Programa</h1><p>${esc(st.programa.nombre)} · ${esc(st.curso.nombre)}</p></div><button class="btn" data-action="actividad-form">${I("plus")} Nueva actividad</button></div>
      <h3 style="margin-bottom:12px">Períodos</h3>
      <div class="grid-3" style="margin-bottom:28px">${st.periodos.map((p) => { const k = Q.kpis(p.id); return `<div class="card stack" style="gap:10px;${p.id === st.periodo ? "border-color:var(--ink)" : ""}">
        <div class="row"><span class="strong spacer">${esc(p.nombre)}</span>${estadoTag[p.estado]}</div>
        ${k.total ? `${U.bar(k)}<div class="xs muted">${k.incorporado} incorporados · ${k.total - k.incorporado} abiertos</div>` : '<div class="xs muted">Sin solicitudes todavía</div>'}
        <div class="row-wrap">${p.id !== st.periodo && p.estado !== "sin-abrir" ? `<button class="btn btn--sec btn--s" data-action="ver-periodo" data-id="${p.id}">Ver en panorama</button>` : p.id === st.periodo ? '<span class="xs faint">Se muestra en el panorama</span>' : ""}
          ${p.estado === "abierto" ? `<button class="btn btn--ghost btn--s" data-action="periodo-estado" data-id="${p.id}" data-estado="cerrado">Cerrar período</button>` : p.estado === "sin-abrir" ? `<button class="btn btn--s" data-action="periodo-estado" data-id="${p.id}" data-estado="abierto">Abrir período</button>` : `<button class="btn btn--ghost btn--s" data-action="periodo-estado" data-id="${p.id}" data-estado="abierto">Reabrir</button>`}</div></div>`; }).join("")}
        <button class="card" data-action="nuevo-periodo" style="border-style:dashed;display:grid;place-items:center;color:var(--ink-2);min-height:120px">${I("plus")}<span class="small">Agregar período</span></button></div>
      <h3 style="margin-bottom:12px">Actividades e indicadores</h3>
      <div class="card card--flush scroll-x"><table class="table"><thead><tr><th>Actividad</th><th>Indicador</th><th style="width:22%">${esc(Q.periodo().nombre)}</th><th></th></tr></thead><tbody>
        ${Q.actividades().map((a) => { const k = Q.kpis(st.periodo, a.id); return `<tr><td class="strong" style="white-space:nowrap">${esc(a.nombre)}</td><td class="muted">${esc(a.indicador)}</td><td><div class="stack" style="gap:6px">${U.bar(k, st.estudiantes.length)}<span class="xs muted">${k.incorporado}/${st.estudiantes.length} incorporados · ${st.estudiantes.length - k.total} sin solicitud</span></div></td><td><button class="btn btn--ghost btn--s" data-action="actividad-form" data-id="${a.id}">${I("edit", "i-s")} Editar</button></td></tr>`; }).join("")}
      </tbody></table></div>`;
  };
  X["ver-periodo"] = (el) => { A.cambiarPeriodo(el.dataset.id); H.go("#panorama"); };
  X["nuevo-periodo"] = () => { A.nuevoPeriodo(); U.toast("Período agregado"); };
  X["periodo-estado"] = (el) => {
    const p = Q.per(el.dataset.id), estado = el.dataset.estado;
    if (estado === "cerrado") {
      const abiertos = S().intercambios.filter((x) => x.periodoId === p.id && x.estado !== "incorporado").length;
      U.open(U.modal(`Cerrar ${esc(p.nombre)}`, `<p class="muted">${abiertos ? `Quedan <b>${abiertos}</b> antecedentes sin incorporar. Las familias ya no podrán responder solicitudes de este período.` : "Todos los antecedentes están incorporados."}</p><div class="row-wrap"><button class="btn" data-action="periodo-ok" data-id="${p.id}" data-estado="cerrado">Cerrar período</button><button class="btn btn--sec" data-action="close-layer">Cancelar</button></div>`));
    } else { A.estadoPeriodo(p.id, estado); U.toast(`${p.nombre} abierto`); }
  };
  X["periodo-ok"] = (el) => { A.estadoPeriodo(el.dataset.id, el.dataset.estado); U.close(); U.toast("Período cerrado"); };
  X["actividad-form"] = (el) => {
    const a = el.dataset.id ? Q.act(el.dataset.id) : { nombre: "", indicador: "", instrucciones: ["", "", ""] };
    const ins = [...(a.instrucciones || []), "", "", ""].slice(0, 3);
    U.open(U.modal(a.id ? "Editar actividad" : "Nueva actividad", `<form class="stack" data-submit="actividad" data-id="${a.id || ""}">
      <label class="field"><span>Nombre</span><input class="input" name="nombre" required value="${esc(a.nombre)}" placeholder="Ej: Riega las plantas" autofocus></label>
      <label class="field"><span>Indicador</span><textarea class="textarea" name="indicador" rows="2" required placeholder="Qué se observa cuando lo logra">${esc(a.indicador)}</textarea></label>
      <fieldset class="stack" style="border:0;padding:0;margin:0;gap:8px"><legend class="small muted" style="margin-bottom:6px;font-weight:500">Pasos que verá la familia</legend>
        ${ins.map((t, i) => `<input class="input" name="ins${i}" value="${esc(t)}" placeholder="Paso ${i + 1}">`).join("")}</fieldset>
      <div class="row-wrap"><button class="btn" type="submit">${a.id ? "Guardar cambios" : "Crear actividad"}</button><button class="btn btn--sec" type="button" data-action="close-layer">Cancelar</button>
      ${a.id ? `<span class="spacer"></span><button class="btn btn--danger btn--s" type="button" data-action="archivar-act" data-id="${a.id}">${I("trash", "i-s")} Archivar</button>` : ""}</div></form>`));
  };
  H.submits = H.submits || {};
  H.submits.actividad = (form, fd) => {
    const data = { nombre: fd.get("nombre").trim(), indicador: fd.get("indicador").trim(), instrucciones: [0, 1, 2].map((i) => fd.get("ins" + i).trim()).filter(Boolean) };
    if (form.dataset.id) data.id = form.dataset.id;
    A.guardarActividad(data); U.close(); U.toast(form.dataset.id ? "Actividad actualizada" : "Actividad creada");
  };
  X["archivar-act"] = (el) => { A.archivarActividad(el.dataset.id); U.close(); U.toast("Actividad archivada"); };

  /* =================================================================
     REUNIONES
     ================================================================= */
  V.reuniones = () => {
    const st = S();
    const prox = st.reuniones.filter((r) => r.estado === "programada").sort((a, b) => a.fecha.localeCompare(b.fecha));
    const past = st.reuniones.filter((r) => r.estado === "realizada").sort((a, b) => b.fecha.localeCompare(a.fecha));
    const card = (r) => { const regs = registrosDe(r).length; return `<a class="li" href="#reunion/${r.id}"><span class="av" style="border-radius:10px;flex-direction:column;width:46px;height:46px;line-height:1.05"><b class="num" style="font-size:16px">${new Date(r.fecha).getDate()}</b><span style="font-size:10px;text-transform:uppercase">${F.corta(r.fecha).split(" ")[1]}</span></span><div class="li__main"><div class="li__t">${esc(r.titulo)}</div><div class="li__d">${F.hora(r.fecha)} · ${esc(r.lugar)}${r.estado === "realizada" ? ` · ${r.asistentes.length} familias · ${regs} registros` : ""}</div></div>${I("chevR", "i-s")}</a>`; };
    const enReu = Q.pendientes().reunion;
    return `
      <div class="page-head"><div><h1>Reuniones</h1><p>Agenda con las familias y lo que se registró en cada una.</p></div><button class="btn" data-action="reunion-form">${I("plus")} Programar reunión</button></div>
      <div class="grid-main"><div class="stack" style="gap:16px">
        <section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Próximas</h3></div><div class="list">${prox.length ? prox.map(card).join("") : U.empty("calendar", "No hay reuniones programadas")}</div></section>
        <section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Realizadas</h3></div><div class="list">${past.length ? past.map(card).join("") : U.empty("calendar", "Aún no hay reuniones realizadas")}</div></section>
      </div>
      <section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Lo contarán en reunión</h3></div><div class="list">${enReu.length ? enReu.map((x) => { const e = Q.est(x.estudianteId); return `<div class="li">${U.av(e, "s")}<div class="li__main"><div class="li__t small">${esc(e.familia.nombre)}</div><div class="li__d xs">${esc(Q.act(x.actividadId).nombre)}</div></div><button class="btn btn--sec btn--s" data-action="registrar" data-est="${e.id}" data-act="${x.actividadId}">Registrar</button></div>`; }).join("") : U.empty("check", "Ninguna familia por ahora")}</div></section></div>`;
  };
  const registrosDe = (r) => { const out = []; S().intercambios.forEach((x) => x.eventos.forEach((e) => { if (e.reunionId === r.id) out.push({ x, e }); })); return out; };
  V.reunion = ([id]) => {
    const st = S(), r = st.reuniones.find((x) => x.id === id);
    if (!r) return V.notFound();
    const regs = registrosDe(r);
    const enReu = Q.pendientes().reunion;
    const prog = r.estado === "programada";
    return `
      <div class="crumbs"><a href="#reuniones">Reuniones</a>${I("chevR", "i-s")}<span>${F.diaMes(r.fecha)}</span></div>
      <div class="page-head" style="margin-top:4px"><div><h1>${esc(r.titulo)}</h1><p style="text-transform:none">${F.larga(r.fecha).replace(/^./, (c) => c.toUpperCase())}, ${F.hora(r.fecha)} · ${esc(r.lugar)} ${prog ? "" : '· <span class="badge badge--neutral">Realizada</span>'}</p></div>
        <div class="row-wrap">${prog ? `<button class="btn" data-action="registrar" data-reu="${r.id}">${I("note", "i-s")} Registrar lo que cuenta una familia</button><button class="btn btn--sec" data-action="reunion-cerrar" data-id="${r.id}">Marcar como realizada</button>` : `<button class="btn btn--sec" data-action="registrar" data-reu="${r.id}">${I("note", "i-s")} Agregar registro</button>`}<button class="btn btn--ghost btn--icon" data-action="reunion-form" data-id="${r.id}" aria-label="Editar reunión">${I("edit")}</button></div></div>
      <div class="grid-main"><div class="stack" style="gap:16px">
        ${prog && enReu.length ? `<section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Familias que avisaron que contarán algo</h3></div><div class="list">${enReu.map((x) => { const e = Q.est(x.estudianteId); return `<div class="li">${U.av(e, "s")}<div class="li__main"><div class="li__t small">${esc(e.familia.nombre)}</div><div class="li__d xs">${esc(Q.act(x.actividadId).nombre)}</div></div><button class="btn btn--s" data-action="registrar" data-est="${e.id}" data-act="${x.actividadId}" data-reu="${r.id}">Registrar</button></div>`; }).join("")}</div></section>` : ""}
        <section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Registros de esta reunión</h3><span class="xs faint">${regs.length}</span></div><div class="list">${regs.length ? regs.map(({ x, e }) => { const est = Q.est(x.estudianteId); return `<button class="li" data-action="int" data-id="${x.id}">${U.av(est, "s")}<div class="li__main"><div class="li__t small">${esc(est.nombre)} · ${esc(Q.act(x.actividadId).nombre)}</div><div class="li__d xs ellipsis">${esc(e.adjunto ? e.adjunto.nombre : "Relato")}${e.texto ? " · «" + esc(e.texto) + "»" : ""}</div></div>${U.badge(x.estado)}</button>`; }).join("") : U.empty("note", "Sin registros todavía", prog ? "Durante la reunión, registra lo que cuenta cada familia." : "")}</div></section>
        <a class="dev-cta" href="#informes" style="text-decoration:none">${I("book")}<span><b>Informes para esta reunión</b><span class="small muted" style="display:block">Un resumen por estudiante para conversar con cada familia.</span></span>${I("chevR", "i-s")}</a>
        <section class="card"><h3 style="margin-bottom:10px">Notas de la reunión</h3><textarea class="textarea" data-blur="reu-notas" data-id="${r.id}" placeholder="Acuerdos, temas tratados…">${esc(r.notas)}</textarea></section>
      </div>
      <section class="card card--flush"><div class="card__head" style="padding:18px 20px 0;margin-bottom:6px"><h3>Asistencia</h3><span class="xs faint">${r.asistentes.length} de ${st.estudiantes.length}</span></div>
        <div class="list">${st.estudiantes.map((e) => `<label class="li" style="cursor:pointer"><input type="checkbox" data-change="asistencia" data-reu="${r.id}" value="${e.id}" ${r.asistentes.includes(e.id) ? "checked" : ""} style="width:17px;height:17px;accent-color:var(--accent)">${U.av(e, "s")}<span class="li__main small strong">${esc(e.familia.nombre)}</span></label>`).join("")}</div></section></div>`;
  };
  X["reunion-form"] = (el) => {
    const r = el.dataset.id ? S().reuniones.find((x) => x.id === el.dataset.id) : { titulo: "Reunión de apoderados", fecha: "2026-11-25T18:00", lugar: S().curso.nombre.replace("Taller Laboral ", "Sala ") };
    U.open(U.modal(r.id ? "Editar reunión" : "Programar reunión", `<form class="stack" data-submit="reunion" data-id="${r.id || ""}">
      <label class="field"><span>Título</span><input class="input" name="titulo" required value="${esc(r.titulo)}" autofocus></label>
      <div class="grid-2"><label class="field"><span>Fecha</span><input class="input" type="date" name="dia" required value="${r.fecha.slice(0, 10)}"></label><label class="field"><span>Hora</span><input class="input" type="time" name="hora" required value="${r.fecha.slice(11, 16)}"></label></div>
      <label class="field"><span>Lugar</span><input class="input" name="lugar" value="${esc(r.lugar)}"></label>
      <div class="row-wrap"><button class="btn" type="submit">${r.id ? "Guardar" : "Programar"}</button><button class="btn btn--sec" type="button" data-action="close-layer">Cancelar</button></div></form>`));
  };
  H.submits.reunion = (form, fd) => {
    const data = { titulo: fd.get("titulo").trim(), fecha: `${fd.get("dia")}T${fd.get("hora")}`, lugar: fd.get("lugar").trim() };
    if (form.dataset.id) data.id = form.dataset.id;
    A.guardarReunion(data); U.close(); U.toast(form.dataset.id ? "Reunión actualizada" : "Reunión programada");
  };
  X["reunion-cerrar"] = (el) => { A.cerrarReunion(el.dataset.id); U.toast("Reunión marcada como realizada"); };

  /* =================================================================
     REGISTRAR ANTECEDENTE (reunión, cuaderno, llamada)
     ================================================================= */
  X.registrar = (el) => {
    const st = S();
    const reu = el.dataset.reu || (Q.proximaReunion() && Q.proximaReunion().fecha.slice(0, 10) === st.clock.slice(0, 10) ? Q.proximaReunion().id : "");
    const estId = el.dataset.est || "";
    const actId = el.dataset.act || "";
    U.open(U.modal("Registrar antecedente", `<form class="stack" data-submit="registro" data-reu="${reu}">
      <div class="grid-2">
        <label class="field"><span>Estudiante</span><select class="select" name="est" required><option value="">Elegir…</option>${st.estudiantes.map((e) => `<option value="${e.id}" ${e.id === estId ? "selected" : ""}>${esc(e.nombre)}</option>`).join("")}</select></label>
        <label class="field"><span>Actividad</span><select class="select" name="act" required><option value="">Elegir…</option>${Q.actividades().map((a) => `<option value="${a.id}" ${a.id === actId ? "selected" : ""}>${esc(a.nombre)}</option>`).join("")}</select></label>
      </div>
      <div class="field"><span>¿Qué llegó?</span><div class="choices choices--4">${["Relato en reunión", "Video", "Foto", "Pauta"].map((t, i) => `<label class="choice small"><input type="radio" name="tipo" value="${t}" ${i === 0 ? "checked" : ""}>${t === "Relato en reunión" ? "Relato" : t}</label>`).join("")}</div></div>
      <div class="field"><span>¿Cómo quedó?</span><div class="choices choices--2"><label class="choice small"><input type="radio" name="estado" value="recibido" checked>${U.dot("recibido", true)} Recibido</label><label class="choice small"><input type="radio" name="estado" value="aclarar">${U.dot("aclarar", true)} Por aclarar</label></div></div>
      <label class="field"><span>Lo que contó la familia</span><textarea class="textarea" name="texto" rows="3" placeholder="Ej: Hace la cama sola los fines de semana, le cuesta la frazada."></textarea></label>
      <div class="hint">Queda como recibido y sin valoración: luego puedes revisarlo e incorporarlo.</div>
      <div class="row-wrap"><button class="btn" type="submit">Guardar registro</button><button class="btn btn--sec" type="button" data-action="close-layer">Cancelar</button></div></form>`, { sub: reu ? "Se guardará en los registros de la reunión." : "" }));
  };
  H.submits.registro = (form, fd) => {
    const x = A.registrar({ estudianteId: fd.get("est"), actividadId: fd.get("act"), tipo: fd.get("tipo"), estado: fd.get("estado"), texto: fd.get("texto").trim(), reunionId: form.dataset.reu || null });
    U.close(true); H.flash = x.id; H.render();
    U.toast(`Guardado para ${Q.est(x.estudianteId).nombre}`, { action: "Ver", onAction: () => H.openInt(x.id) });
  };

  /* =================================================================
     PANEL DE UN ANTECEDENTE
     ================================================================= */
  H.openInt = (id, mode = "") => {
    const x = Q.int(id);
    if (!x) return;
    const e = Q.est(x.estudianteId), a = Q.act(x.actividadId), per = Q.per(x.periodoId);
    const lastResp = Q.lastEvent(x, ["respuesta", "respuesta-aclaracion", "registro"]);
    const notice = {
      pendiente: () => ["pendiente", `Enviada hace ${Q.diasDesde(x.eventos[0].fecha)} días. La familia aún no responde.`],
      reunion: () => ["reunion", (Q.lastEvent(x, ["reunion"]) || { texto: "La familia lo contará en la reunión." }).texto],
      recibido: () => ["recibido", "Llegó una respuesta. Recibir no genera valoración: la defines tú."],
      aclarar: () => ["aclarar", `Pediste una aclaración ${F.relativa((Q.lastEvent(x, ["aclaracion"]) || Q.lastEvent(x)).fecha)}. Lo recibido se conserva.`],
      incorporado: () => ["incorporado", `Incorporado con valoración ${H.VALORES[x.valoracion]}.${x.observacion ? " " + x.observacion : ""}`],
    }[x.estado]();
    const cerrado = per.estado === "cerrado";
    let body = "", foot = "";
    const sugerencias = () => {
      const n = first(e), act = a.nombre.toLowerCase();
      return [`¡Muy bien, ${n}! Se nota que lo hace con más seguridad.`, `Gracias por enviarlo. En clases seguiremos practicando: ${act}.`, `Vamos avanzando. Un consejo para la casa: una sola indicación a la vez y darle su tiempo.`, `Gracias, familia. Lo revisé y lo sumé a su seguimiento.`];
    };
    const devField = (val = "") => `<div class="dev-box">
        <div class="row"><span class="field-t spacer">Mensaje para la familia de ${esc(first(e))}</span><label class="check small"><input type="checkbox" name="enviar" checked data-change="dev-toggle"> Enviar</label></div>
        <div class="dev-body">
          <div class="sugs">${sugerencias().map((t) => `<button type="button" class="sug" data-action="dev-sug" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
          <textarea class="textarea" name="dev" rows="3" placeholder="Escribe algo para la familia o toca una sugerencia">${esc(val)}</textarea>
          <div class="hint">${I("lock", "i-s")} La familia verá este mensaje en su enlace. La valoración y tu observación son solo para ti.</div>
        </div></div>`;
    if (mode === "valorar") {
      body = `<form class="stack" data-submit="valorar" data-id="${x.id}">
        <div class="field"><span>Valoración pedagógica</span><div class="choices">${Object.entries(H.VALORES).map(([c, n]) => `<label class="choice"><input type="radio" name="val" value="${c}" required ${x.valoracion === c ? "checked" : ""}>${U.val(c)} <span class="strong small">${n}</span></label>`).join("")}</div></div>
        <div class="hint">“No observado” es una categoría pedagógica: no significa que falte una respuesta.</div>
        <label class="field"><span>Observación (solo para ti, opcional)</span><textarea class="textarea" name="obs" rows="2" placeholder="Qué observaste en la evidencia">${esc(x.observacion)}</textarea></label>
        ${devField()}
        <div class="row-wrap"><button class="btn" type="submit">Incorporar al seguimiento</button><button class="btn btn--sec" type="button" data-action="int" data-id="${x.id}">Volver</button></div></form>`;
    } else if (mode === "devolucion") {
      body = `<form class="stack" data-submit="devolucion" data-id="${x.id}">
        <p class="muted">Cuéntale a la familia que viste lo que envió. Un mensaje corto ayuda a que sigan participando.</p>
        ${devField().replace('<label class="check small"><input type="checkbox" name="enviar" checked data-change="dev-toggle"> Enviar</label>', "").replace('name="dev"', 'name="dev" required autofocus')}
        <div class="row-wrap"><button class="btn" type="submit">${I("send", "i-s")} Enviar mensaje</button><button class="btn btn--sec" type="button" data-action="int" data-id="${x.id}">Volver</button></div></form>`;
    } else if (mode === "aclarar") {
      body = `<form class="stack" data-submit="aclarar" data-id="${x.id}">
        <div class="notice notice--recibido">${I("check", "i-s")}<div>Lo recibido se conserva. Pedir una aclaración no lo elimina.</div></div>
        <label class="field"><span>Mensaje para la familia de ${esc(first(e))}</span><textarea class="textarea" name="msg" rows="4" required autofocus>${lastResp && lastResp.adjunto && lastResp.adjunto.tipo === "video" ? "El video termina antes de ver el resultado. ¿Pueden contarnos cómo quedó?" : "¿Nos pueden contar un poco más de cómo lo hizo?"}</textarea></label>
        <div class="row-wrap"><button class="btn" type="submit">Enviar aclaración</button><button class="btn btn--sec" type="button" data-action="int" data-id="${x.id}">Volver</button></div></form>`;
    } else if (mode === "nota") {
      body = `<form class="stack" data-submit="nota" data-id="${x.id}"><label class="field"><span>Nota interna</span><textarea class="textarea" name="nota" rows="4" required autofocus placeholder="Solo la ves tú"></textarea></label><div class="row-wrap"><button class="btn" type="submit">Guardar nota</button><button class="btn btn--sec" type="button" data-action="int" data-id="${x.id}">Volver</button></div></form>`;
    } else {
      const ev = lastResp;
      const dv = x.devolucion;
      const devHtml = dv ? `<div class="dev-sent"><div class="row" style="gap:8px"><span class="av av--s">MG</span><span class="small strong spacer">Tu mensaje a la familia</span><span class="xs ${dv.vista ? "ok-t" : "faint"}">${dv.vista ? `${I("check", "i-s")} Leído${x.gracias ? " · dio las gracias" : ""}` : "Enviado · sin leer"}</span></div><div class="quote quote--dev" style="margin-top:8px">«${esc(dv.texto)}»</div></div>`
        : x.estado === "incorporado" && !cerrado ? `<button class="dev-cta" data-action="int-mode" data-id="${x.id}" data-mode="devolucion">${I("text")}<span><b>Escríbele a la familia</b><span class="small muted" style="display:block">Aún no sabe qué te pareció lo que envió.</span></span>${I("chevR", "i-s")}</button>` : "";
      body = `<div class="notice notice--${notice[0]}">${U.dot(notice[0], true)}<div>${esc(notice[1])}</div></div>
        ${devHtml}
        ${ev && ev.adjunto && ev.adjunto.tipo !== "relato" ? U.evid(ev.adjunto) : ""}
        ${ev && ev.adjunto && ev.adjunto.tipo === "relato" ? `<div class="evid evid--relato">${I("note")}<div class="strong small" style="margin-top:6px">${esc(ev.adjunto.nombre)}</div></div>` : ""}
        ${ev && ev.texto ? `<div><div class="label" style="margin-bottom:6px">${ev.tipo === "registro" ? "Lo que contó la familia" : "Comentario de la familia"}</div><div class="quote">«${esc(ev.texto)}»</div></div>` : ""}
        <details class="fold fold--s" data-fold="int-det" ${vs.folds["int-det"] ? "open" : ""}><summary>Detalles</summary><dl class="kv" style="padding-bottom:6px"><dt>Estudiante</dt><dd><a href="#estudiante/${e.id}" data-action="close-layer">${esc(e.completo)}</a></dd><dt>Actividad</dt><dd>${esc(a.nombre)}</dd><dt>Indicador</dt><dd style="font-weight:400" class="muted">${esc(a.indicador)}</dd><dt>Período</dt><dd>${esc(per.nombre)}${cerrado ? " · cerrado" : ""}</dd><dt>Origen</dt><dd>${x.solicitudId ? `Solicitud del ${F.corta(x.eventos[0].fecha)} por WhatsApp` : "Registro de la docente"}</dd></dl></details>
        <details class="fold fold--s" data-fold="int-hist" ${vs.folds["int-hist"] ? "open" : ""} style="border-top:1px solid var(--line);margin-top:-8px"><summary>Historial <span class="fold__sub">${x.eventos.length} movimientos</span></summary><div class="stack" style="padding-top:6px">${U.timeline(x, { evid: false })}<button class="link" data-action="int-mode" data-id="${x.id}" data-mode="nota" style="align-self:flex-start">${I("plus", "i-s")} Agregar una nota</button></div></details>`;
      if (!cerrado) {
        if (x.estado === "recibido") foot = `<button class="btn" data-action="int-mode" data-id="${x.id}" data-mode="valorar">${I("check", "i-s")} Incorporar y valorar</button><button class="btn btn--sec" data-action="int-mode" data-id="${x.id}" data-mode="aclarar">Pedir aclaración</button>`;
        if (x.estado === "aclarar") foot = `<button class="btn btn--sec" data-action="recordar" data-ids="${x.id}">${I("repeat", "i-s")} Recordar</button><button class="btn btn--ghost" data-action="cancelar-acl" data-id="${x.id}">Cancelar aclaración</button>`;
        if (x.estado === "pendiente") foot = `<button class="btn btn--sec" data-action="recordar" data-ids="${x.id}">${I("repeat", "i-s")} Recordar</button><button class="btn btn--ghost" data-action="registrar" data-est="${e.id}" data-act="${a.id}">Registrar lo que contó</button>`;
        if (x.estado === "reunion") foot = `<button class="btn" data-action="registrar" data-est="${e.id}" data-act="${a.id}">Registrar lo que contó</button>`;
        if (x.estado === "incorporado") foot = `${x.devolucion ? `<button class="btn btn--sec" data-action="int-mode" data-id="${x.id}" data-mode="devolucion">${I("text", "i-s")} Otro mensaje a la familia</button>` : `<button class="btn" data-action="int-mode" data-id="${x.id}" data-mode="devolucion">${I("text", "i-s")} Escribir a la familia</button>`}<button class="btn btn--ghost" data-action="reabrir" data-id="${x.id}">Retirar valoración</button>`;
        if (["pendiente", "aclarar"].includes(x.estado)) foot += `<span class="spacer"></span>${U.demo("Responder como la familia →", `data-go="#familia/${e.id}/${x.id}" style="width:auto"`)}`;
      }
    }
    const head = `<div class="row" style="gap:10px;margin-bottom:4px">${U.av(e, "s")}<span class="small muted">${esc(e.familia.nombre)}</span></div><h2 id="d-t" style="font-size:20px">${esc(e.nombre)} · ${esc(a.nombre)}</h2><div class="row-wrap" style="margin-top:8px">${U.badge(x.estado)}${x.valoracion ? U.val(x.valoracion) : ""}</div>`;
    U.open(U.drawer(head, body, foot), { kind: "drawer" });
  };
  X.int = (el) => H.openInt(el.dataset.id);
  X["int-mode"] = (el) => H.openInt(el.dataset.id, el.dataset.mode);
  H.submits.valorar = (form, fd) => {
    const id = form.dataset.id;
    const dev = fd.get("enviar") ? (fd.get("dev") || "").trim() : "";
    A.incorporar(id, fd.get("val"), fd.get("obs").trim(), dev);
    H.flash = id; U.close();
    U.celebrate(); U.toast(`Incorporado · ${H.VALORES[fd.get("val")]}${dev ? " · Mensaje enviado a la familia" : ""}`, { action: "Deshacer", onAction: () => A.reabrir(id) });
  };
  H.submits.devolucion = (form, fd) => { const t = (fd.get("dev") || "").trim(); if (!t) return; A.devolver(form.dataset.id, t); H.openInt(form.dataset.id); U.toast("Mensaje enviado a la familia"); };
  X["dev-sug"] = (el) => { const ta = el.closest("form").querySelector('textarea[name="dev"]'); ta.value = el.dataset.t; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); el.parentElement.querySelectorAll(".sug").forEach((b) => b.setAttribute("aria-pressed", String(b === el))); };
  H.changes = H.changes || {};
  H.changes["dev-toggle"] = (el) => { el.closest(".dev-box").classList.toggle("is-off", !el.checked); };
  H.submits.aclarar = (form, fd) => { A.pedirAclaracion(form.dataset.id, fd.get("msg").trim()); H.openInt(form.dataset.id); U.toast("Aclaración enviada a la familia"); };
  H.submits.nota = (form, fd) => { A.nota(form.dataset.id, fd.get("nota").trim()); H.openInt(form.dataset.id); };
  X["cancelar-acl"] = (el) => { A.cancelarAclaracion(el.dataset.id); H.openInt(el.dataset.id); };
  X.reabrir = (el) => { A.reabrir(el.dataset.id); H.openInt(el.dataset.id); U.toast("Valoración retirada"); };
  X.recordar = (el) => { const ids = el.dataset.ids.split(",").filter(Boolean); A.recordar(ids); vs.sel.clear(); if (U.isOpen() && U.layerEl().dataset.kind === "drawer") H.openInt(ids[0]); U.toast(ids.length === 1 ? "Recordatorio enviado" : `Recordatorio enviado a ${ids.length} familias`); };
  X["recordar-confirm"] = (el) => {
    const ids = el.dataset.ids.split(",").filter(Boolean);
    const names = ids.map((id) => first(Q.est(Q.int(id).estudianteId)));
    U.open(U.modal(`Recordar a ${ids.length} ${ids.length === 1 ? "familia" : "familias"}`, `<p class="muted">Se enviará un recordatorio por WhatsApp con el mismo enlace de respuesta a: <b>${esc([...new Set(names)].join(", "))}</b>.</p><div class="row-wrap"><button class="btn" data-action="recordar-ok" data-ids="${ids.join(",")}" autofocus>Enviar recordatorio</button><button class="btn btn--sec" data-action="close-layer">Cancelar</button></div>`));
  };
  X["recordar-ok"] = (el) => { U.close(true); X.recordar(el); };

  /* --------------------------------------------------------- novedades */
  X.novedades = () => {
    const st = S(), nov = Q.novedades().slice(0, 30), visto = st.vistoHasta;
    U.open(U.drawer(`<h2 id="d-t" style="font-size:20px">Novedades de las familias</h2><div class="small muted" style="margin-top:4px">Respuestas, aclaraciones y avisos de reunión</div>`,
      `<div class="list" style="margin:-20px">${nov.map(({ x, e }) => { const est = Q.est(x.estudianteId); return `<button class="li" data-action="int" data-id="${x.id}">${U.av(est, "s")}<div class="li__main"><div class="li__t small">${esc(est.familia.nombre)}${e.fecha > visto ? ' <span class="badge badge--recibido" style="height:18px;padding:0 7px">Nuevo</span>' : ""}</div><div class="li__d xs">${esc(novTexto(e))} · ${esc(Q.act(x.actividadId).nombre)} · ${F.relativa(e.fecha)}</div></div>${U.badge(x.estado)}</button>`; }).join("") || U.empty("bell", "Sin novedades")}</div>`), { kind: "drawer", onClose: () => { if (Q.noLeidas()) A.marcarVisto(); } });
  };

  V.notFound = () => `<div class="card">${U.empty("help", "No encontramos esta página", "Puede que se haya reiniciado la demo.", '<a class="btn" href="#panorama">Ir al panorama</a>')}</div>`;
})();
