/* ==========================================================================
   HILO · RUTAS, ESTRUCTURA Y EVENTOS
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H, U = H.ui, Q = H.q, A = H.act, esc = H.esc, I = U.icon;
  const V = H.views, X = H.actions;
  const $app = document.getElementById("app");
  H.changes = H.changes || {}; H.inputs = H.inputs || {}; H.submits = H.submits || {};
  const vs = H.viewState;

  /* ------------------------------------------------------------------ rutas */
  const DOCENTE = {
    panorama: ["Panorama", "home"], pendientes: ["Pendientes", "inbox"], estudiantes: ["Estudiantes", "users"], estudiante: ["Estudiantes", "users"],
    solicitudes: ["Solicitudes", "send"], solicitud: ["Solicitudes", "send"], "nueva-solicitud": ["Solicitudes", "send"],
    programa: ["Programa", "book"], reuniones: ["Reuniones", "calendar"], reunion: ["Reuniones", "calendar"],
    informes: ["Informes", "note"], informe: ["Informes", "note"],
    sistema: ["Sistema de diseño", "sparkle"],
  };
  const NAV = ["panorama", "pendientes", "estudiantes", "solicitudes", "reuniones", "informes", "programa"];
  const parse = () => {
    const raw = decodeURIComponent((location.hash || "").replace(/^#\/?/, ""));
    const [path, qs] = raw.split("?");
    const [name, ...params] = path.split("/").filter(Boolean);
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    return { name: name || "inicio", params, q };
  };
  H.go = (hash) => { if (location.hash === hash) H.render(); else location.hash = hash; };
  window.addEventListener("hashchange", () => { U.close(true); H.render(); window.scrollTo(0, 0); });

  /* -------------------------------------------------------------- estructura */
  function shell(route, content) {
    const st = H.state(), sec = DOCENTE[route.name][0].toLowerCase(), r0 = route.name;
    const active = NAV.find((n) => DOCENTE[n][0].toLowerCase() === sec);
    const p = Q.pendientes(), nPend = p.revisar.length + p.aclarar.length, noLeidas = Q.noLeidas();
    const perSel = (cls = "") => `<select class="select select--s ${cls}" data-change="periodo" aria-label="Período del programa" style="width:auto">${st.periodos.filter((x) => x.estado !== "sin-abrir" || x.id === st.periodo).map((x) => `<option value="${x.id}" ${x.id === st.periodo ? "selected" : ""}>${esc(x.nombre)}${x.estado === "cerrado" ? " · cerrado" : ""}</option>`).join("")}</select>`;
    const bell = `<button class="btn btn--ghost btn--icon bell" data-action="novedades" aria-label="Novedades de las familias${noLeidas ? `, ${noLeidas} nuevas` : ""}">${I("bell")}${noLeidas ? `<span class="n">${noLeidas}</span>` : ""}</button>`;
    const brand = `<a class="brand" href="#inicio" aria-label="Hilo, ir al inicio">${H.M.logo()}</a>`;
    const ini = esc(st.docente.completo.split(" ").slice(0, 2).map((p) => p[0] || "").join("").toUpperCase());
    return `<div class="app">
      <aside class="side">
        ${brand}
        <div class="course"><b>${esc(st.curso.nombre)}</b><span class="xs">${esc(st.programa.nombre)}</span></div>
        <nav class="nav" aria-label="Secciones">${NAV.map((n) => `<a href="#${n}" ${n === active ? 'aria-current="page"' : ""}>${I(DOCENTE[n][1])}${DOCENTE[n][0]}${n === "pendientes" && nPend ? `<span class="n">${nPend}</span>` : ""}</a>`).join("")}</nav>
        <div class="side__art" aria-hidden="true">${H.M.dots("side__dots", 6, 4, "br")}${H.M.ghostFlat("side__ghost")}</div>
        <div class="side__foot">
          <button class="side__ds" data-action="recorrido">${I("play", "i-s")} Recorrido guiado</button>
          <a class="side__ds" href="#sistema" ${r0 === "sistema" ? 'aria-current="page"' : ""}>${I("sparkle", "i-s")} Sistema de diseño</a>
          <a class="demo-pill" href="#familia">${I("phone")}<span><b>SIMULACIÓN</b>Ver como una familia</span></a>
          <div class="side__me"><span class="av av--s av--me">${ini}</span><span class="spacer"><span class="small strong" style="display:block">${esc(st.docente.completo)}</span><span class="xs">Docente</span></span></div>
        </div>
      </aside>
      <div class="main">
        <header class="top">
          <form class="search" data-submit="buscar" role="search">${I("search", "i-s")}<input class="input" type="search" name="q" placeholder="Buscar estudiante…" aria-label="Buscar estudiante"></form>
          <span class="spacer"></span>${perSel()}${bell}<span class="av av--me" title="${esc(st.docente.completo)}">${ini}</span></header>
        <header class="mtop">${brand}<span class="spacer"></span>${perSel()}${bell}</header>
        <div class="page page--r-${r0}" id="page">${content}</div>
      </div>
      <nav class="tabbar" aria-label="Secciones">
        ${["panorama", "pendientes"].map((n) => `<a href="#${n}" ${n === active ? 'aria-current="page"' : ""}>${I(DOCENTE[n][1])}<span>${n === "panorama" ? "Inicio" : DOCENTE[n][0]}</span>${n === "pendientes" && nPend ? `<span class="n">${nPend > 99 ? "99+" : nPend}</span>` : ""}</a>`).join("")}
        <button class="tabbar__fab" data-action="fab" aria-label="Crear: nueva solicitud, registro o estudiante">${I("plus")}</button>
        <a href="#estudiantes" ${active === "estudiantes" ? 'aria-current="page"' : ""}>${I("users")}<span>Estudiantes</span></a>
        <button data-action="mas" ${["solicitudes", "programa", "reuniones", "informes"].includes(active) ? 'aria-current="page"' : ""}>${I("menu")}<span>Más</span></button>
      </nav>
    </div>`;
  }

  /* ------------------------------------------------------- inicio de sesión */
  // Escena animada: el "hilo" une la casa (celular de la familia) con la escuela
  // (pantalla de la docente). Un video viaja de la casa a la escuela, la celda
  // del panorama cambia de estado y luego vuelve una nueva solicitud.
  const HILO_PATH = "M196 214 C 330 214, 146 392, 300 384";
  const escena = () => `<svg class="scene" viewBox="0 0 520 540" role="img" aria-label="Un hilo une el celular de la familia con la pantalla de la docente: viaja un video, se incorpora y vuelve una nueva solicitud.">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#1a0b38" flood-opacity=".35"/></filter>
      <filter id="sh2" x="-30%" y="-60%" width="160%" height="220%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#18181b" flood-opacity=".16"/></filter>
    </defs>
    <!-- fondo -->
    <g class="sc-deco">
      ${H.M.at(H.M.dots("sc-dots", 6, 5, "tr"), 372, 0, 148, 124)}
      ${H.M.at(H.M.dots("sc-dots", 5, 4, "bl"), 0, 430, 120, 96)}
      <g class="sc-spin" style="transform-origin:268px 76px">${H.M.at(H.M.flower("sc-flower"), 234, 42, 68, 69)}</g>
      <g class="sc-twinkle" style="transform-origin:428px 222px">${H.M.at(H.M.star("sc-star"), 406, 200, 44, 44)}</g>
      ${H.M.at(H.M.tris("sc-tris"), 404, 508, 96, 28)}
    </g>
    <g class="sc-ghost">${H.M.at(H.M.ghost(), 44, 338, 150, 180)}</g>

    <!-- hilo -->
    <path class="sc-thread" d="${HILO_PATH}" pathLength="1"/>
    <path class="sc-flow" d="${HILO_PATH}"/>
    <circle class="sc-knot" cx="196" cy="214" r="5"/><circle class="sc-knot" cx="300" cy="384" r="5"/>

    <!-- casa: celular de la familia -->
    <g class="sc-float sc-float--a">
      <text class="sc-cap" x="128" y="58" text-anchor="middle">Casa · familia</text>
      <rect x="64" y="72" width="128" height="236" rx="24" class="sc-dev" filter="url(#sh)"/>
      <rect x="74" y="84" width="108" height="212" rx="16" class="sc-screen"/>
      <rect x="110" y="90" width="36" height="6" rx="3" class="sc-notch"/>
      <rect x="86" y="112" width="52" height="7" rx="3.5" class="sc-ln sc-ln--dark"/>
      <rect x="86" y="126" width="80" height="5" rx="2.5" class="sc-ln"/>
      <rect x="86" y="146" width="84" height="64" rx="10" class="sc-card"/>
      <circle cx="128" cy="178" r="13" class="sc-play"/><path d="M124 171.5v13l10.5-6.5z" class="sc-play-i"/>
      <rect x="86" y="222" width="84" height="22" rx="7" class="sc-btn"/>
      <rect x="104" y="231" width="48" height="4" rx="2" fill="#fff" opacity=".9"/>
      <rect x="86" y="252" width="84" height="22" rx="7" class="sc-btn2"/>
      <!-- notificación que llega -->
      <g class="sc-notif" opacity="0">
        <rect x="80" y="100" width="96" height="34" rx="9" class="sc-notif-bg" filter="url(#sh2)"/>
        <circle cx="94" cy="117" r="6" class="sc-dot-acc"/>
        <rect x="105" y="111" width="56" height="5" rx="2.5" class="sc-ln sc-ln--dark"/>
        <rect x="105" y="120" width="40" height="4" rx="2" class="sc-ln"/>
        <animate attributeName="opacity" values="0;1" dur=".35s" begin="vuelta.end" fill="freeze"/>
        <animate attributeName="opacity" values="1;0" dur=".3s" begin="ida.begin" fill="freeze"/>
      </g>
    </g>

    <!-- escuela: pantalla de la docente -->
    <g class="sc-float sc-float--b">
      <text class="sc-cap" x="384" y="306" text-anchor="middle">Escuela · docente</text>
      <rect x="274" y="318" width="220" height="140" rx="14" class="sc-dev" filter="url(#sh)"/>
      <rect x="284" y="328" width="200" height="120" rx="8" class="sc-screen"/>
      <rect x="366" y="458" width="36" height="22" class="sc-stand"/><rect x="346" y="478" width="76" height="7" rx="3.5" class="sc-stand"/>
      <rect x="296" y="340" width="58" height="6" rx="3" class="sc-ln sc-ln--dark"/>
      ${[0, 1, 2, 3].map((r) => `<rect x="296" y="${358 + r * 21}" width="34" height="5" rx="2.5" class="sc-ln"/>`).join("")}
      ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => {
        if (r === 1 && c === 1) return "";
        const k = ["inc", "rec", "pen", "none", "rec", "", "inc", "rec", "none", "inc", "pen", "rec", "inc", "rec", "inc", "none"][r * 4 + c];
        return `<circle cx="${358 + c * 30}" cy="${361 + r * 21}" r="${k === "none" ? 2 : 6}" class="sc-c sc-c--${k}"/>`;
      }).join("")).join("")}
      <!-- la celda que cambia: pendiente → recibido → incorporado -->
      <g class="sc-live">
        <circle cx="388" cy="382" r="6" class="sc-c sc-c--pen"/>
        <circle cx="388" cy="382" r="6" class="sc-c sc-c--rec" opacity="0">
          <animate attributeName="opacity" values="0;1" dur=".3s" begin="ida.end" fill="freeze"/>
          <animate attributeName="opacity" values="1;0" dur=".2s" begin="ida.end+1.3s" fill="freeze"/>
        </circle>
        <circle cx="388" cy="382" r="6" class="sc-c sc-c--inc" opacity="0">
          <animate attributeName="opacity" values="0;1" dur=".3s" begin="ida.end+1.3s" fill="freeze"/>
          <animate attributeName="opacity" values="1;0" dur=".3s" begin="vuelta.end" fill="freeze"/>
        </circle>
        <circle cx="388" cy="382" r="6" fill="none" class="sc-ring" opacity="0">
          <animate attributeName="r" values="6;15" dur=".7s" begin="ida.end; ida.end+1.3s; vuelta.end"/>
          <animate attributeName="opacity" values=".6;0" dur=".7s" begin="ida.end; ida.end+1.3s; vuelta.end"/>
        </circle>
      </g>
      <!-- etiqueta de estado sobre la pantalla -->
      <g opacity="0" transform="translate(406 334)" class="sc-pillfit">
        <rect width="70" height="20" rx="10" fill="var(--accent-soft)"/><text x="35" y="14" text-anchor="middle" class="sc-pill" fill="var(--accent-ink)">Recibido</text>
        <animate attributeName="opacity" values="0;1" dur=".3s" begin="ida.end" fill="freeze"/>
        <animate attributeName="opacity" values="1;0" dur=".2s" begin="ida.end+1.3s" fill="freeze"/>
      </g>
      <g opacity="0" transform="translate(394 334)" class="sc-pillfit">
        <rect width="82" height="20" rx="10" fill="var(--st-incorporado-bg)"/><text x="41" y="14" text-anchor="middle" class="sc-pill" fill="var(--st-incorporado)">Incorporado</text>
        <animate attributeName="opacity" values="0;1" dur=".3s" begin="ida.end+1.3s" fill="freeze"/>
        <animate attributeName="opacity" values="1;0" dur=".3s" begin="vuelta.begin" fill="freeze"/>
      </g>
    </g>

    <!-- lo que viaja por el hilo -->
    <g class="travel" opacity="0">
      <g class="sc-fit"><g filter="url(#sh2)"><rect x="-50" y="-17" width="100" height="34" rx="17" class="sc-chip"/></g>
      <g class="sc-fit__ic" transform="translate(-31 0)"><circle r="10" fill="var(--accent)"/><path d="M-3.5 -5v10l8-5z" fill="#fff"/></g>
      <text x="-16" y="4.5" class="sc-chip-t">Video de la casa</text></g>
      <animateMotion id="ida" path="${HILO_PATH}" dur="2.4s" begin="1.6s; vuelta.end+1.2s" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 0 .2 1" fill="freeze"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.4s" begin="ida.begin" fill="freeze"/>
    </g>
    <g class="travel" opacity="0">
      <g class="sc-fit"><g filter="url(#sh2)"><rect x="-56" y="-17" width="112" height="34" rx="17" class="sc-chip"/></g>
      <g class="sc-fit__ic" transform="translate(-37 0)"><circle r="10" fill="var(--ink)"/><path d="M-4.5 -2.5l4.5 3 4.5-3M-4.5 -3.5h9v7h-9z" stroke="#fff" stroke-width="1.4" fill="none" stroke-linejoin="round"/></g>
      <text x="-22" y="4.5" class="sc-chip-t">Mensaje a la familia</text></g>
      <animateMotion id="vuelta" path="${HILO_PATH}" dur="2.4s" begin="ida.end+2.6s" calcMode="spline" keyPoints="1;0" keyTimes="0;1" keySplines=".5 0 .2 1" fill="freeze"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.4s" begin="vuelta.begin" fill="freeze"/>
    </g>
  </svg>`;

  V.inicio = () => {
    const st = H.state();
    const tab = vs.loginTab || "docente";
    const panel = tab === "docente" ? `
        <form class="stack login-form" data-submit="login" style="gap:14px">
          <label class="field"><span>Correo</span><input class="input" type="email" name="correo" value="${st.modo === "vacio" ? "docente@demo.hilo" : "maria.gonzalez@demo.hilo"}" readonly></label>
          <label class="field"><span>Contraseña</span><input class="input" type="password" value="demostracion" readonly aria-describedby="demo-note"></label>
          <div class="notice notice--neutral small" id="demo-note">${I("lock", "i-s")}<div>${st.modo === "vacio" ? (st.onboarded ? `Tu cuenta: <b>${esc(st.docente.completo)}</b>, ${esc(st.curso.nombre)}.` : "Cuenta nueva: al entrar, Hilo te guía para crear tu curso.") : `Cuenta de demostración de <b>${esc(st.docente.completo)}</b>, ${esc(st.curso.nombre)}, con datos de ejemplo.`} No necesitas escribir nada.</div></div>
          <button class="btn btn--l btn--block login-go" type="submit"><span class="login-go__t">Entrar</span><span class="spin" aria-hidden="true"></span></button>
          <div class="login-alt">${st.modo === "vacio" ? `<button type="button" class="link" data-action="usar-ejemplo">Usar los datos de ejemplo</button>` : `<span class="small muted">¿Primera vez?</span><button type="button" class="link" data-action="desde-cero">Crear mi curso desde cero</button>`}</div>
        </form>`
      : `
        <div class="stack" style="gap:14px">
          <p class="muted">Las familias <b>no tienen cuenta ni contraseña</b>. Entran desde el enlace que la docente les manda por WhatsApp y ven solo lo de su hijo o hija.</p>
          <div class="wa small">Hola, familia de Diego. En octubre trabajamos «Hace su cama». ¿Puede enviarnos un video corto?\n\n🔗 hilo.app/r/diego-cama</div>
          <a class="btn btn--l btn--block" href="#familia">${I("link", "i-s")} Abrir un enlace de ejemplo</a>
        </div>`;
    return `<div class="login">
      <section class="login__art" aria-hidden="false">
        <div class="login__art-in">
          <a class="brand login__brand" href="#inicio" aria-label="Hilo">${H.M.logo()}</a>
          ${escena()}
          <p class="login__quote">Lo que pasa en casa, conectado con lo que se trabaja en la escuela.</p>
        </div>
      </section>
      <section class="login__panel">
        <div class="login__box">
          <h1 class="login__h">Entra a Hilo</h1>
          <p class="muted login__sub">Seguimiento del hogar entre la docente y las familias.</p>
          <div class="seg login__seg" role="tablist" aria-label="Tipo de acceso">
            <button role="tab" aria-pressed="${tab === "docente"}" aria-selected="${tab === "docente"}" data-action="login-tab" data-tab="docente">${I("monitor", "i-s")} Docente</button>
            <button role="tab" aria-pressed="${tab === "familia"}" aria-selected="${tab === "familia"}" data-action="login-tab" data-tab="familia">${I("phone", "i-s")} Familia</button>
          </div>
          <div class="login__tabpanel" role="tabpanel">${panel}</div>
          <div class="login__foot small faint">Datos de prueba · se guardan en este navegador · <button class="link" data-action="reset">Reiniciar datos</button></div>
        </div>
      </section>
    </div>`;
  };
  X["login-tab"] = (el) => { vs.loginTab = el.dataset.tab; H.renderLogin(); const t = document.querySelector(`.login__seg [data-tab="${vs.loginTab}"]`); if (t) t.focus(); };
  /* Ajusta el ancho de las etiquetas de la escena al texto real (cambia según la fuente cargada) */
  H.fitScene = () => {
    document.querySelectorAll(".scene .sc-fit").forEach((g) => {
      const t = g.querySelector("text"), r = g.querySelector("rect"), ic = g.querySelector(".sc-fit__ic");
      let w; try { w = t.getComputedTextLength(); } catch (e) { return; }
      if (!w) return;
      const W = Math.ceil(w) + 34 + 16, x0 = -W / 2;
      r.setAttribute("x", x0); r.setAttribute("width", W);
      ic.setAttribute("transform", `translate(${x0 + 17} 0)`);
      t.setAttribute("x", x0 + 34);
    });
    document.querySelectorAll(".scene .sc-pillfit").forEach((g) => {
      const t = g.querySelector("text"), r = g.querySelector("rect");
      let w; try { w = t.getComputedTextLength(); } catch (e) { return; }
      if (!w) return;
      const W = Math.ceil(w) + 20;
      r.setAttribute("width", W); t.setAttribute("x", W / 2);
      g.setAttribute("transform", `translate(${478 - W} 334)`);
    });
  };
  H.renderLogin = () => {
    // Solo cambia el panel del formulario, para no reiniciar la animación de la escena
    const tmp = document.createElement("div");
    tmp.innerHTML = V.inicio();
    const cur = document.querySelector(".login__panel");
    if (cur) cur.replaceWith(tmp.querySelector(".login__panel")); else H.render();
  };
  H.submits.login = (form) => {
    const btn = form.querySelector(".login-go");
    btn.classList.add("is-loading"); btn.disabled = true;
    document.querySelector(".login").classList.add("is-leaving");
    const stt = H.state();
    setTimeout(() => H.go(stt.modo === "vacio" && !stt.onboarded ? "#bienvenida" : "#panorama"), 650);
  };

  /* ------------------------------------------------------------------ render */
  H.render = () => {
    const r = parse();
    H.route = r;
    let html;
    const stt = H.state();
    if (stt.modo === "vacio" && !stt.onboarded && (DOCENTE[r.name] || r.name === "familia")) { r.name = "bienvenida"; history.replaceState(null, "", "#bienvenida"); }
    if (r.name === "bienvenida" && stt.onboarded && !vs.ob) { r.name = "panorama"; history.replaceState(null, "", "#panorama"); }
    if (r.name === "bienvenida") html = V.bienvenida();
    else if (DOCENTE[r.name] && V[r.name]) html = shell(r, V[r.name](r.params, r.q));
    else if (r.name === "familia") html = V.familia(r.params, r.q);
    else html = V.inicio();
    const y = window.scrollY;
    const key = r.name + "/" + r.params.join("/");
    const nueva = key !== H._lastKey; H._lastKey = key;
    if (nueva) { $app.classList.add("is-enter"); clearTimeout(H._enterT); H._enterT = setTimeout(() => $app.classList.remove("is-enter"), 1100); }
    const SCROLLERS = [".page", ".fam__body", ".ob-card", ".ficha-body", ".login__panel"];
    const prevScroll = nueva ? null : SCROLLERS.map((q) => { const el = $app.querySelector(q); return el ? el.scrollTop : 0; });
    $app.innerHTML = html;
    if (prevScroll) SCROLLERS.forEach((q, i) => { const el = $app.querySelector(q); if (el && prevScroll[i]) el.scrollTop = prevScroll[i]; });
    if (nueva) U.countUp($app);
    if (H.tour) { if (r.name === "panorama") H.tour.auto("docente"); else if (r.name === "familia" && r.params[0] && !r.params[1]) H.tour.auto("familia"); }
    if (r.name === "inicio") { H.fitScene(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(H.fitScene); }
    if (H.keepScroll) { window.scrollTo(0, y); H.keepScroll = false; }
    document.title = r.name === "familia" ? "Hilo · Familia" : DOCENTE[r.name] ? `Hilo · ${DOCENTE[r.name][0]}` : "Hilo";
    if (r.name === "estudiantes" && r.q.q) H.inputs["filter-est"]({ value: r.q.q });
  };
  H.subscribe(() => { H.keepScroll = true; H.render(); const el = U.layerEl(); if (el && el.dataset.kind === "drawer" && !el.classList.contains("out")) { /* el panel se refresca en su propia acción */ } });

  /* ------------------------------------------------------- acciones globales */
  X["close-layer"] = () => U.close();
  X.play = (el) => U.togglePlay(el);
  X.reset = () => {
    U.open(U.modal("Reiniciar datos", `<p class="muted">Se borra todo lo que hiciste en este navegador. ¿Cómo quieres empezar?</p>
      <div class="choices"><button class="choice" data-action="reset-ok">${I("users")}<span><b>Con datos de ejemplo</b><span class="small muted" style="display:block">Un curso de 12 estudiantes en octubre de 2026, con respuestas de las familias.</span></span></button>
      <button class="choice" data-action="desde-cero-ok">${I("sparkle")}<span><b>Desde cero</b><span class="small muted" style="display:block">Una cuenta vacía, como la primera vez que entra una docente.</span></span></button></div>
      <button class="btn btn--sec" data-action="close-layer">Cancelar</button>`));
  };
  X["desde-cero"] = () => U.open(U.modal("Crear un curso desde cero", `<p class="muted">Se borran los datos de ejemplo de este navegador y empiezas con una cuenta vacía, como la primera vez que entra una docente.</p><div class="row-wrap"><button class="btn" data-action="desde-cero-ok" autofocus>Empezar desde cero</button><button class="btn btn--sec" data-action="close-layer">Cancelar</button></div>`));
  X["desde-cero-ok"] = () => { U.close(true); H.draft = null; vs.ob = null; H.fam && (H.fam.intId = null); H.startBlank(); H.go("#bienvenida"); };
  X["usar-ejemplo"] = () => { H.draft = null; vs.ob = null; H.resetDemo(); U.toast("Datos de ejemplo cargados"); };
  X["reset-ok"] = () => { U.close(true); H.draft = null; vs.ob = null; H.fam && (H.fam.intId = null); H.resetDemo(); H.go("#inicio"); U.toast("Datos de ejemplo cargados"); };
  const hoja = (items) => `<div class="sheet-list">${items.map(([h, ic, t, d, tono]) => `<${h.startsWith("#") ? `a href="${h}"` : `button data-action="${h}"`} class="sheet-li sheet-li--${tono}"><span class="sheet-li__ic">${I(ic)}</span><span class="sheet-li__main"><b>${t}</b><span>${d}</span></span>${I("chevR", "i-s")}</${h.startsWith("#") ? "a" : "button"}>`).join("")}</div>`;
  X.mas = () => U.open(U.modal("Más", hoja([["recorrido", "play", "Recorrido guiado", "Cómo se usa Hilo, paso a paso", 2], ["#solicitudes", "send", "Solicitudes", "Lo que pediste y cómo van respondiendo", 1], ["#reuniones", "calendar", "Reuniones", "Agenda y registros", 2], ["#informes", "note", "Informes", "Resumen del período por estudiante", 3], ["#programa", "book", "Programa", "Períodos, actividades e indicadores", 4], ["#familia", "phone", "Ver como una familia", "Simulación", 1], ["#sistema", "sparkle", "Sistema de diseño", "Colores, letras y componentes de Hilo", 3], ["#inicio", "home", "Inicio de sesión", "Cambiar de rol o reiniciar datos", 2]])));
  X.fab = () => {
    const per = Q.periodo(), abierto = per && per.estado === "abierto";
    U.open(U.modal("Crear", hoja([...(abierto ? [["nueva-solicitud", "send", "Nueva solicitud", "Pide un video, foto o relato a las familias", 1]] : []), ["registrar", "note", "Registrar algo", "Lo que te contó una familia en persona", 2], ["est-agregar", "users", "Agregar estudiantes", "Uno por uno o pegando una lista", 3]])));
  };

  H.changes.periodo = (el) => A.cambiarPeriodo(el.value);
  H.changes["act-filter"] = (el) => { vs.actFilter = el.value; H.render(); };
  H.changes["sol-per"] = (el) => { vs.solPer = el.value; H.render(); };
  H.changes.sel = (el) => { el.checked ? vs.sel.add(el.value) : vs.sel.delete(el.value); H.keepScroll = true; H.render(); };
  H.changes["sel-all"] = (el) => { vs.sel.clear(); if (el.checked) document.querySelectorAll('[data-change="sel"]').forEach((c) => vs.sel.add(c.value)); H.keepScroll = true; H.render(); };
  H.changes.draft = (el) => { const d = H.draft; d[el.name] = el.value; if (d.base) d.estudianteIds = [...new Set([...d.estudianteIds, ...d.base])]; H.keepScroll = true; H.render(); };
  H.changes["draft-est"] = (el) => { const d = H.draft; d.estudianteIds = el.checked ? [...new Set([...d.estudianteIds, el.value])] : d.estudianteIds.filter((x) => x !== el.value); H.keepScroll = true; H.render(); };
  H.changes.asistencia = (el) => A.asistencia(el.dataset.reu, el.value);
  H.inputs["draft-msg"] = (el) => {
    const d = H.draft; d.mensaje = el.value; d.mensajeAuto = false;
    const ej = Q.est(d.estudianteIds[0] || H.state().estudiantes[0].id), n = ej.nombre.split(" ")[0];
    const pv = document.querySelector("[data-preview]");
    if (pv) pv.textContent = `${d.mensaje.replaceAll("{familia}", `familia de ${n}`).replaceAll("{estudiante}", n)}\n\n🔗 enlace de respuesta`;
  };
  H.inputs["filter-est"] = ({ value }) => {
    const q = (value || "").toLowerCase().trim(); let shown = 0;
    document.querySelectorAll("[data-search]").forEach((tr) => { const ok = !q || tr.dataset.search.includes(q); tr.hidden = !ok; if (ok) shown++; });
    const em = document.querySelector("[data-empty]"); if (em) em.hidden = shown > 0;
  };
  H.submits.buscar = (form, fd) => { const q = (fd.get("q") || "").trim(); const st = H.state(); const m = st.estudiantes.filter((e) => e.completo.toLowerCase().includes(q.toLowerCase())); if (m.length === 1) H.go(`#estudiante/${m[0].id}`); else H.go(`#estudiantes?q=${encodeURIComponent(q)}`); };
  const blurs = {
    "nota-est": (el) => { const e = Q.est(el.dataset.id); if (e && e.nota !== el.value) { A.guardarNota(el.dataset.id, el.value); U.toast("Nota guardada"); } },
    "reu-notas": (el) => { const r = H.state().reuniones.find((x) => x.id === el.dataset.id); if (r && r.notas !== el.value) { A.guardarReunion({ id: r.id, notas: el.value }); U.toast("Notas guardadas"); } },
  };

  /* ----------------------------------------------------------------- eventos */
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-action], [data-go]");
    if (!el || el.disabled) return;
    if (el.matches("label, input")) return;
    const act = el.dataset.action, go = el.dataset.go;
    if (act && X[act]) { if (el.tagName !== "A") ev.preventDefault(); X[act](el, ev); }
    if (go) {
      ev.preventDefault();
      if (el.dataset.flash) H.flash = el.dataset.flash;
      if (U.isOpen()) U.close(true);
      H.go(go);
    }
  });
  document.addEventListener("change", (ev) => { const k = ev.target.dataset && ev.target.dataset.change; if (k && H.changes[k]) H.changes[k](ev.target); });
  document.addEventListener("input", (ev) => { const k = ev.target.dataset && ev.target.dataset.input; if (k && H.inputs[k]) H.inputs[k](ev.target); });
  document.addEventListener("focusout", (ev) => { const k = ev.target.dataset && ev.target.dataset.blur; if (k && blurs[k]) blurs[k](ev.target); });
  document.addEventListener("submit", (ev) => { const f = ev.target; const k = f.dataset.submit; if (k && H.submits[k]) { ev.preventDefault(); H.submits[k](f, new FormData(f)); } });
  document.addEventListener("toggle", (ev) => { const k = ev.target.dataset && ev.target.dataset.fold; if (k) { vs.folds = vs.folds || {}; vs.folds[k] = ev.target.open; } }, true);
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && U.isOpen()) U.close(); });
  window.addEventListener("scroll", () => { const t = document.querySelector(".top"); if (t) t.classList.toggle("scrolled", window.scrollY > 4); }, { passive: true });
  // Soltar archivos en la zona de carga de la familia
  document.addEventListener("dragover", (ev) => { const d = ev.target.closest && ev.target.closest("[data-drop]"); if (d) { ev.preventDefault(); d.classList.add("drag"); } });
  document.addEventListener("dragleave", (ev) => { const d = ev.target.closest && ev.target.closest("[data-drop]"); if (d) d.classList.remove("drag"); });
  document.addEventListener("drop", (ev) => { const d = ev.target.closest && ev.target.closest("[data-drop]"); if (d) { ev.preventDefault(); const inp = d.querySelector("input[type=file]"); if (ev.dataTransfer.files.length && H.changes["fam-file"]) H.changes["fam-file"]({ files: ev.dataTransfer.files }); } });

  H.render();
})();
