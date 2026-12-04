/* ==========================================================================
   HILO · BIENVENIDA (primera vez de la docente, cuenta vacía)
   Ruta: #bienvenida
   Pasos: hola · tu curso · período · actividades · estudiantes · listo
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, A = H.act, esc = H.esc, I = U.icon;
  const V = H.views, X = H.actions;
  const vs = H.viewState;
  H.inputs = H.inputs || {}; H.changes = H.changes || {};
  const PASOS = ["Hola", "Tu curso", "Período", "Actividades", "Estudiantes", "Listo"];

  const ob = () => {
    if (!vs.ob) {
      const now = H.state().clock;
      vs.ob = {
        step: 0, error: "",
        d: { docente: "", curso: "", programa: "Habilidades domésticas", periodo: H.mesDe(now).id, acts: new Set(["loza", "cama", "ropa", "mesa"]), custom: [], estudiantes: [{ completo: "", apoderado: "" }, { completo: "", apoderado: "" }, { completo: "", apoderado: "" }], pegar: false, lista: "" },
      };
    }
    return vs.ob;
  };
  const meses = () => [0, 1].map((o) => H.mesDe(H.state().clock, o));
  const estValidos = (d) => (d.pegar ? parseLista(d.lista) : d.estudiantes).filter((x) => x.completo.trim());
  // "Diego Muñoz, Paula (mamá)" o "Diego Muñoz<TAB>Paula (mamá)", uno por línea
  const parseLista = (t) => t.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => { const [completo, ...resto] = l.split(/\t|;|,/); return { completo: (completo || "").trim(), apoderado: resto.join(",").trim() }; });
  const actsElegidas = (d) => [...H.PLANTILLAS.filter((p) => d.acts.has(p.id)), ...d.custom.filter((c) => c.nombre.trim())];

  V.bienvenida = () => {
    const o = ob(), d = o.d, st = H.state();
    let body = "", next = "Continuar", back = o.step > 0 && o.step < 5;
    if (o.step === 0) {
      next = "Empezar";
      body = `<div class="ob-hello">
          <div class="ob-wave">${H.M.ghost("ob-ghost")}${H.M.star("ob-star")}</div>
          <h1 class="ob-h">Hola, te damos la bienvenida a Hilo</h1>
          <p class="ob-lead">En unos minutos dejas listo tu curso para pedir a las familias lo que sus hijos e hijas hacen en casa.</p>
          <ol class="ob-how">
            <li><span class="ob-how__n">1</span><span><b>Pides</b> un video, foto o relato de una actividad del programa.</span></li>
            <li><span class="ob-how__n">2</span><span><b>La familia responde</b> desde el celular, con un enlace de WhatsApp y sin crear cuenta.</span></li>
            <li><span class="ob-how__n">3</span><span><b>Revisas y valoras</b> lo que llega, y le respondes a la familia.</span></li>
          </ol></div>`;
    } else if (o.step === 1) {
      body = `<h1 class="ob-h">Cuéntanos de ti y tu curso</h1><p class="ob-lead">Así te verán las familias en los mensajes.</p>
        <div class="stack" style="gap:16px">
          <label class="field"><span>Tu nombre y apellido</span><input class="input" name="docente" data-input="ob" value="${esc(d.docente)}" placeholder="Ej: María González" autocomplete="name" autofocus></label>
          <label class="field"><span>Nombre del curso</span><input class="input" name="curso" data-input="ob" value="${esc(d.curso)}" placeholder="Ej: Taller Laboral 1-B"></label>
          <label class="field"><span>Programa que trabajarás con las familias</span><input class="input" name="programa" data-input="ob" value="${esc(d.programa)}" placeholder="Ej: Habilidades domésticas"></label>
        </div>`;
    } else if (o.step === 2) {
      body = `<h1 class="ob-h">¿Desde qué mes empiezas?</h1><p class="ob-lead">Hilo ordena todo por períodos mensuales. Después puedes abrir los meses siguientes en Programa.</p>
        <div class="ob-months">${meses().map((m, i) => `<label class="ob-month"><input type="radio" name="periodo" value="${m.id}" data-change="ob-radio" ${d.periodo === m.id ? "checked" : ""}><span class="ob-month__n">${esc(m.nombre.split(" ")[0])}</span><span class="ob-month__y">${m.nombre.split(" ")[1]} · ${i === 0 ? "este mes" : "el próximo"}</span></label>`).join("")}</div>`;
    } else if (o.step === 3) {
      const n = actsElegidas(d).length;
      body = `<h1 class="ob-h">¿Qué actividades vas a seguir?</h1><p class="ob-lead">Elige las del programa. Cada una trae un indicador y los pasos que verá la familia, y puedes cambiarlos después.</p>
        <div class="ob-acts">${H.PLANTILLAS.map((p, i) => `<label class="ob-act tile--${(i % 4) + 1}"><input type="checkbox" value="${p.id}" data-change="ob-act" ${d.acts.has(p.id) ? "checked" : ""}><span class="ob-act__ic">${H.M.sticker(i)}</span><span class="ob-act__txt"><span class="ob-act__n">${esc(p.nombre)}</span><span class="ob-act__d">${esc(p.indicador)}</span></span><span class="ob-act__chk">${I("check", "i-s")}</span></label>`).join("")}</div>
        <div class="stack" style="gap:8px;margin-top:6px">${d.custom.map((c, i) => `<div class="row"><input class="input" data-input="ob-custom" data-i="${i}" value="${esc(c.nombre)}" placeholder="Nombre de la actividad, ej: Ordena sus útiles"><button class="btn btn--ghost btn--icon" data-action="ob-custom-del" data-i="${i}" aria-label="Quitar">${I("x")}</button></div>`).join("")}
          <button class="btn btn--sec" data-action="ob-custom-add" style="align-self:flex-start">${I("plus", "i-s")} Agregar otra actividad</button></div>
        <div class="ob-count">${n} ${n === 1 ? "actividad elegida" : "actividades elegidas"}</div>`;
    } else if (o.step === 4) {
      const n = estValidos(d).length;
      body = `<h1 class="ob-h">¿Quiénes están en tu curso?</h1><p class="ob-lead">Agrega a tus estudiantes y quién responde por cada uno. Puedes sumar más después.</p>
        <div class="seg" role="group" aria-label="Forma de agregar" style="margin-bottom:14px"><button aria-pressed="${!d.pegar}" data-action="ob-pegar" data-v="0">Uno por uno</button><button aria-pressed="${d.pegar}" data-action="ob-pegar" data-v="1">Pegar una lista</button></div>
        ${d.pegar
          ? `<label class="field"><span>Un estudiante por línea: nombre y apellido, coma, quién responde</span><textarea class="textarea" data-input="ob-lista" rows="8" placeholder="Diego Muñoz, Paula (mamá)&#10;Elena Vargas, Rosa (mamá)&#10;Hugo López, Patricia (mamá)">${esc(d.lista)}</textarea></label><div class="hint">Sirve copiar dos columnas desde una planilla.</div>`
          : `<div class="ob-rows">${d.estudiantes.map((x, i) => `<div class="ob-row"><span class="ob-row__n num">${i + 1}</span><input class="input" data-input="ob-est" data-i="${i}" data-k="completo" value="${esc(x.completo)}" placeholder="Nombre y apellido"><input class="input" data-input="ob-est" data-i="${i}" data-k="apoderado" value="${esc(x.apoderado)}" placeholder="Quién responde, ej: Paula (mamá)"><button class="btn btn--ghost btn--icon" data-action="ob-est-del" data-i="${i}" aria-label="Quitar fila">${I("x")}</button></div>`).join("")}</div>
             <button class="btn btn--sec" data-action="ob-est-add" style="align-self:flex-start;margin-top:10px">${I("plus", "i-s")} Agregar estudiante</button>`}
        <div class="ob-count" data-ob-count>${n} ${n === 1 ? "estudiante" : "estudiantes"}</div>`;
    } else {
      next = "Ir a mi panorama";
      const nombre = st.docente.nombre;
      body = `<div class="ob-hello">
          <div class="ob-wave ob-wave--done">${H.M.ghost("ob-ghost")}${H.M.star("ob-star")}${H.M.star("ob-star ob-star--2")}${H.M.flower("ob-flower")}</div>
          <h1 class="ob-h">¡Listo, ${esc(nombre)}! Tu curso ya está en Hilo</h1>
          <div class="ob-sum">
            <div><b class="num">${st.estudiantes.length}</b><span>${st.estudiantes.length === 1 ? "estudiante y su familia" : "estudiantes y sus familias"}</span></div>
            <div><b class="num">${st.actividades.length}</b><span>${st.actividades.length === 1 ? "actividad del programa" : "actividades del programa"}</span></div>
            <div><b>${esc(st.periodos[0].nombre.split(" ")[0])}</b><span>período abierto</span></div>
          </div>
          <p class="ob-lead">El siguiente paso es pedir tu primer antecedente: eliges una actividad, las familias y Hilo prepara el mensaje de WhatsApp.</p>
          <button class="btn btn--l btn--dark" data-action="ob-primera">${I("send", "i-s")} Crear mi primera solicitud</button>
        </div>`;
    }
    return `<div class="ob">
      <aside class="ob-side">
        <a class="brand" href="#inicio" aria-label="Hilo">${H.M.logo()}</a>
        <ol class="ob-steps">${PASOS.map((p, i) => `<li class="${i < o.step ? "done" : i === o.step ? "on" : ""}"><span class="ob-steps__i">${i < o.step ? I("check", "i-s") : i + 1}</span>${p}</li>`).join("")}</ol>
        <div class="ob-side__art" aria-hidden="true">${H.M.dots("ob-dots", 6, 4, "br")}${H.M.thread("ob-thread")}</div>
        <p class="xs">Puedes cambiar todo esto después en Programa y Estudiantes.</p>
      </aside>
      <main class="ob-main">
        <div class="ob-bar" aria-hidden="true"><i style="width:${(o.step / (PASOS.length - 1)) * 100}%"></i></div>
        <div class="ob-card" key="${o.step}">${body}
          ${o.error ? `<div class="notice notice--aclarar small" role="alert">${esc(o.error)}</div>` : ""}
        </div>
        <div class="ob-actions ${o.step === PASOS.length - 1 ? "ob-actions--end" : ""}">${back ? `<button class="btn btn--ghost" data-action="ob-back">${I("chevL", "i-s")} Atrás</button>` : "<span></span>"}<button class="btn btn--l btn--dark" data-action="ob-next">${next} ${I("chevR", "i-s")}</button></div>
      </main>
    </div>`;
  };

  /* ---------------------------------------------------------------- acciones */
  const rerender = () => { H.render(); const f = document.querySelector(".ob-card input, .ob-card textarea"); if (f && !f.value) f.focus({ preventScroll: true }); };
  X["ob-next"] = () => {
    const o = ob(), d = o.d;
    o.error = "";
    if (o.step === 1 && (!d.docente.trim() || !d.curso.trim())) o.error = "Escribe tu nombre y el nombre del curso para seguir.";
    if (o.step === 3 && !actsElegidas(d).length) o.error = "Elige al menos una actividad.";
    if (o.step === 4 && !estValidos(d).length) o.error = "Agrega al menos un estudiante.";
    if (o.error) return rerender();
    if (o.step === 4) {
      const per = meses().find((m) => m.id === d.periodo) || meses()[0];
      A.completarBienvenida({ docente: d.docente.trim(), curso: d.curso.trim(), programa: d.programa.trim() || "Programa del hogar", periodo: per, actividades: actsElegidas(d), estudiantes: estValidos(d) });
    }
    if (o.step === 5) { vs.ob = null; H.go("#panorama"); return; }
    o.step++; window.scrollTo(0, 0); rerender();
  };
  X["ob-back"] = () => { const o = ob(); o.error = ""; o.step = Math.max(0, o.step - 1); rerender(); };
  X["ob-primera"] = () => { vs.ob = null; H.draft = { mensajeAuto: true }; H.go("#nueva-solicitud"); };
  X["ob-custom-add"] = () => { ob().d.custom.push({ nombre: "", indicador: "Lo realiza en casa con apoyo mínimo.", instrucciones: ["Pídale que lo haga como siempre.", "Grabe un video corto o saque una foto.", "Súbalo con el enlace o cuéntelo en la próxima reunión."] }); rerender(); const ins = document.querySelectorAll('[data-input="ob-custom"]'); if (ins.length) ins[ins.length - 1].focus(); };
  X["ob-custom-del"] = (el) => { ob().d.custom.splice(Number(el.dataset.i), 1); rerender(); };
  X["ob-est-add"] = () => { ob().d.estudiantes.push({ completo: "", apoderado: "" }); H.render(); const ins = document.querySelectorAll('[data-k="completo"]'); if (ins.length) ins[ins.length - 1].focus(); };
  X["ob-est-del"] = (el) => { const e = ob().d.estudiantes; e.splice(Number(el.dataset.i), 1); if (!e.length) e.push({ completo: "", apoderado: "" }); H.render(); };
  X["ob-pegar"] = (el) => { ob().d.pegar = el.dataset.v === "1"; rerender(); };
  H.inputs.ob = (el) => { ob().d[el.name] = el.value; };
  H.inputs["ob-custom"] = (el) => { const c = ob().d.custom[Number(el.dataset.i)]; c.nombre = el.value; c.id = undefined; };
  const count = () => { const n = estValidos(ob().d).length; const c = document.querySelector("[data-ob-count]"); if (c) c.textContent = `${n} ${n === 1 ? "estudiante" : "estudiantes"}`; };
  H.inputs["ob-est"] = (el) => { ob().d.estudiantes[Number(el.dataset.i)][el.dataset.k] = el.value; count(); };
  H.inputs["ob-lista"] = (el) => { ob().d.lista = el.value; count(); };
  H.changes["ob-radio"] = (el) => { ob().d.periodo = el.value; };
  H.changes["ob-act"] = (el) => { const s = ob().d.acts; el.checked ? s.add(el.value) : s.delete(el.value); const n = actsElegidas(ob().d).length; const c = document.querySelector(".ob-count"); if (c) c.textContent = `${n} ${n === 1 ? "actividad elegida" : "actividades elegidas"}`; };
  // Enter en el último campo avanza
  document.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && ev.target.matches(".ob-card input") && !ev.target.matches('[data-input="ob-est"], [data-input="ob-custom"]')) { ev.preventDefault(); X["ob-next"](); } });
})();
