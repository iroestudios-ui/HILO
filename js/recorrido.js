/* ==========================================================================
   HILO · RECORRIDO GUIADO
   El fantasma de Hilo acompaña el recorrido más importante de la plataforma:
   pedir → la familia responde → revisar y valorar → responderle.
   Cada paso ilumina una parte real de la interfaz; si en una pantalla no
   existe lo que se quiere mostrar (por ejemplo, una cuenta nueva sin
   respuestas), ese paso se salta solo.
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, Q = H.q, X = H.actions;
  const T = (H.tour = { active: false });
  const VISTO = { docente: "hilo-recorrido-docente-v1", familia: "hilo-recorrido-familia-v1" };
  const visto = (id) => { try { return localStorage.getItem(VISTO[id]) === "1"; } catch (e) { return true; } };
  const marcar = (id) => { try { localStorage.setItem(VISTO[id], "1"); } catch (e) { /* sin almacenamiento */ } };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const movil = () => matchMedia("(max-width: 720px)").matches;
  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const buscar = (sel) => { if (!sel) return null; for (const s of [].concat(sel)) { const el = [...document.querySelectorAll(s)].find(visible); if (el) return el; } return null; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------- recorridos */
  const RECORRIDOS = {
    docente: () => {
      const st = H.state(), doc = st.docente.nombre || "profe";
      const primero = Q.pendientes().revisar[0];
      return [
        { centro: true, cara: "hola", t: `¡Hola, ${doc}!`, d: "Te acompaño en un recorrido corto por Hilo. Son 2 minutos y lo puedes ver de nuevo cuando quieras." },
        { ruta: "#panorama", sel: ".hero", t: "Aquí empieza tu día", d: "Esta tarjeta te dice lo más importante en este momento: qué revisar, a quién esperar o qué pedir." },
        { ruta: "#panorama", sel: [".bento .minis", ".steps-card"], t: "Lo demás, a un toque", d: "Familias que aún no responden, preguntas pendientes, la próxima reunión y cuánto has avanzado." },
        { ruta: "#panorama", sel: ".blk--prog", t: "Tu programa", d: "Cada actividad tiene su tarjeta y su figura. Ves cuántos estudiantes ya la tienen lista y cuáles llegaron para revisar." },
        { ruta: "#panorama", sel: [".tabbar__fab", ".greet__acts [data-action='nueva-solicitud']", ".hero [data-action='nueva-solicitud']"], t: "Todo parte con una solicitud", d: "Eliges una actividad y a qué familias pedírsela. Les llega un enlace por WhatsApp: sin cuenta ni contraseña." },
        { ruta: "#pendientes", sel: [".tabs", ".list--inbox .li", ".page .card"], t: "Las respuestas llegan aquí", d: "Cuando una familia envía un video, una foto o un relato, aparece en Pendientes, ordenado por lo más antiguo." },
        primero && { ruta: "#pendientes", sel: ".list--inbox .li .btn", t: "Revisa lo que llegó", d: "Toca Revisar para ver lo que mandó la familia." },
        primero && { ruta: "#pendientes", panel: primero.id, sel: [".drawer .evid", ".drawer__body"], t: "Mira la evidencia", d: "Aquí está el video o la foto, con el comentario de la familia y todo el historial de esa actividad." },
        primero && { ruta: "#pendientes", panel: primero.id, sel: ".drawer [data-mode='valorar']", t: "Valora y responde", d: "Si está bien, lo incorporas: eliges cómo lo hace (Siempre, A veces, Nunca…) y le escribes un mensaje corto a la familia. Si algo no se entiende, pides una aclaración." },
        { ruta: "#panorama", sel: [".side .demo-pill", ".tabbar [data-action='mas']"], t: "Prueba el otro lado", d: movil() ? "En Más → Ver como una familia ves exactamente lo que recibe un apoderado en su celular." : "Con Ver como una familia ves exactamente lo que recibe un apoderado en su celular." },
        { centro: true, cara: "fiesta", t: "¡Eso es todo!", d: `Pedir, recibir, valorar y responder: ese es el hilo. Puedes volver a ver este recorrido desde ${movil() ? "Más" : "el menú lateral"}.` },
      ].filter(Boolean);
    },
    familia: () => {
      const st = H.state(), doc = st.docente.nombre || "la docente";
      const est = (location.hash.split("/")[1] || "").split("?")[0];
      const pend = est && Q.familiaPendientes ? Q.familiaPendientes(est)[0] : null;
      const casa = est ? `#familia/${est}` : null, resp = pend ? `#familia/${est}/${pend.id}` : null;
      return [
        { centro: true, cara: "hola", t: "Así ve Hilo una familia", d: `Esto es lo que abre un apoderado desde el enlace que le manda ${doc} por WhatsApp. No necesita cuenta ni contraseña.` },
        { ruta: casa, sel: [".fam-pend", ".fam-hi"], t: "Lo que pide la docente", d: "Cada tarjeta es algo que se le pidió. Al tocarla, se ve qué hacer y cómo responder." },
        resp && { ruta: resp, sel: [".fam-big__opts", ".fam-big"], t: "Responder es simple", d: "Puede grabar un video, mandar una foto, escribir o avisar que lo contará en la reunión." },
        { centro: true, cara: "fiesta", t: "¡Listo!", d: `Cuando la familia envía, a ${doc} le llega a Pendientes para revisarlo.` },
      ].filter(Boolean);
    },
  };

  /* --------------------------------------------------------------- dibujo */
  let host, pasos = [], i = 0, id = "", objetivo = null, token = 0;
  const pieza = () => {
    if (!host) { host = document.createElement("div"); host.id = "tour"; document.body.appendChild(host); }
    return host;
  };

  const html = (p) => {
    const n = pasos.length, fin = i === n - 1;
    const ghost = H.M.ghost("tour__gh");
    const deco = p.cara === "fiesta" ? `${H.M.star("tour__st")}${H.M.star("tour__st tour__st--2")}${H.M.flower("tour__fl")}` : p.cara === "hola" ? H.M.star("tour__st") : "";
    return `<div class="tour ${p.centro ? "tour--centro" : ""}" role="dialog" aria-modal="true" aria-labelledby="tour-t" aria-describedby="tour-d">
      <div class="tour__spot ${p.centro ? "is-off" : ""}"></div>
      <div class="tour__bubble">
        <div class="tour__char" aria-hidden="true">${ghost}${deco}</div>
        <div class="tour__card">
          <div class="tour__top"><span class="tour__n">${i + 1} de ${n}</span><span class="tour__prog" aria-hidden="true"><i style="width:${((i + 1) / n) * 100}%"></i></span></div>
          <h3 id="tour-t">${esc(p.t)}</h3>
          <p id="tour-d">${esc(p.d)}</p>
          <div class="tour__foot">
            ${fin ? "" : `<button class="tour__skip" data-tour="fin">Saltar</button>`}
            <span class="tour__dots" aria-hidden="true">${pasos.map((_, k) => `<i class="${k === i ? "on" : k < i ? "ok" : ""}"></i>`).join("")}</span>
            ${i > 0 && !fin ? `<button class="btn btn--sec btn--s btn--icon" data-tour="atras" aria-label="Paso anterior">${U.icon("chevL", "i-s")}</button>` : ""}
            <button class="btn btn--s tour__next" data-tour="${fin ? "fin" : "sig"}">${fin ? "Empezar" : i === 0 ? "Vamos" : "Siguiente"} ${fin ? "" : U.icon("chevR", "i-s")}</button>
          </div>
        </div>
      </div>
    </div>`;
  };

  /* coloca el foco de luz y la burbuja junto al objetivo */
  const ubicar = (animar = false) => {
    if (!host || !T.active) return;
    const spot = host.querySelector(".tour__spot"), bub = host.querySelector(".tour__bubble");
    if (!spot || !bub) return;
    const p = pasos[i];
    if (p.centro || !objetivo || !document.contains(objetivo)) { bub.removeAttribute("style"); T._prev = T._prevB = null; return; }
    const r = objetivo.getBoundingClientRect(), pad = 8, W = innerWidth, Hh = innerHeight;
    const top = Math.max(6, r.top - pad), left = Math.max(6, r.left - pad);
    const w = Math.min(W - 12, r.right + pad) - left;
    let h = Math.min(Hh - 6, r.bottom + pad) - top;
    if (h > Hh * 0.6) h = Math.round(Hh * 0.42); // objetivos muy altos: se ilumina solo su parte de arriba
    const br = Math.min((parseFloat(getComputedStyle(objetivo).borderTopLeftRadius) || 16) + pad, 40);
    /* FLIP: se fija el tamaño final y se anima solo transform desde la caja anterior */
    const prev = T._prev, sig = { top, left, w, h };
    spot.classList.remove("is-moving");
    Object.assign(spot.style, { width: w + "px", height: h + "px", borderRadius: br + "px" });
    if (prev && animar) {
      spot.style.transform = `translate3d(${prev.left}px, ${prev.top}px, 0) scale(${prev.w / w}, ${prev.h / h})`;
      void spot.offsetWidth;
      spot.classList.add("is-moving");
    }
    spot.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    T._prev = sig;
    const bh = bub.offsetHeight, bw = bub.offsetWidth, gap = 14;
    const abajo = Hh - (top + h), arriba = top;
    let y = abajo >= bh + gap || abajo >= arriba ? top + h + gap : top - bh - gap;
    y = Math.max(10, Math.min(y, Hh - bh - 10));
    const x = movil() ? 12 : Math.max(16, Math.min(left + w / 2 - bw / 2, W - bw - 16));
    Object.assign(bub.style, { top: "0px", left: "0px", right: movil() ? "auto" : "auto", width: movil() ? `calc(100vw - 24px)` : "" });
    const pb = T._prevB;
    bub.classList.remove("is-moving");
    if (pb && animar) { bub.style.transform = `translate3d(${pb.x}px, ${pb.y}px, 0)`; void bub.offsetWidth; bub.classList.add("is-moving"); }
    bub.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    T._prevB = { x, y };
  };

  const mostrar = async (k, dir = 1) => {
    const mio = ++token;
    i = k;
    let p = pasos[i];
    if (!p) return T.fin();
    // panel lateral: abrir o cerrar según el paso
    const panelAbierto = !!document.querySelector(".layer[data-kind='drawer']");
    if (p.ruta && location.hash !== p.ruta) { if (panelAbierto) U.close(true); location.hash = p.ruta; await espera(420); }
    if (p.panel) { if (!panelAbierto) { H.openInt(p.panel); await espera(450); } }
    else if (panelAbierto) { U.close(true); await espera(250); }
    if (mio !== token) return;
    objetivo = p.centro ? null : buscar(p.sel);
    if (!p.centro && !objetivo) { // no está en esta pantalla: saltar
      const sig = i + dir;
      if (sig < 0 || sig >= pasos.length) return T.fin();
      return mostrar(sig, dir);
    }
    if (objetivo) { objetivo.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" }); await espera(60); }
    if (mio !== token) return;
    pieza().innerHTML = html(p);
    ubicar(true);
    const nx = host.querySelector(".tour__next"); if (nx) nx.focus({ preventScroll: true });
    if (p.cara === "fiesta") U.celebrate(host.querySelector(".tour__gh"));
  };

  T.start = (cual = "docente") => {
    if (T.active) T.fin(true);
    id = cual; pasos = RECORRIDOS[cual](); T.active = true; T._prev = T._prevB = null;
    document.documentElement.classList.add("tour-on");
    mostrar(0);
  };
  T.fin = (silencioso) => {
    token++;
    T.active = false; marcar(id);
    document.documentElement.classList.remove("tour-on");
    if (document.querySelector(".layer[data-kind='drawer']")) U.close(true);
    if (host) { const t = host.querySelector(".tour"); if (t && !silencioso) { t.classList.add("out"); setTimeout(() => { if (!T.active) host.innerHTML = ""; }, 250); } else host.innerHTML = ""; }
  };
  T.auto = (cual) => { if (!T.active && !visto(cual)) setTimeout(() => { if (!T.active && !visto(cual)) T.start(cual); }, 900); };

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-tour]");
    if (!b || !T.active) return;
    ev.preventDefault();
    const a = b.dataset.tour;
    if (a === "sig") mostrar(i + 1, 1);
    else if (a === "atras") mostrar(i - 1, -1);
    else T.fin();
  });
  document.addEventListener("keydown", (ev) => {
    if (!T.active) return;
    if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); T.fin(); }
    else if (ev.key === "ArrowRight") mostrar(Math.min(i + 1, pasos.length - 1), 1);
    else if (ev.key === "ArrowLeft" && i > 0) mostrar(i - 1, -1);
  }, true);
  addEventListener("resize", () => ubicar(false));
  document.addEventListener("scroll", () => requestAnimationFrame(() => ubicar(false)), true);

  X["recorrido"] = (el) => { U.close(true); T.start((el && el.dataset.cual) || "docente"); };
})();
