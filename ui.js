/* ==========================================================================
   HILO · PIEZAS DE INTERFAZ COMPARTIDAS
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H;
  const U = (H.ui = {});

  H.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const esc = H.esc;

  /* ------------------------------------------------------------------ íconos */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    pause: '<path d="M8 4v16M16 4v16"/>',
    video: '<path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    text: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    thread: '<path d="M4 18c3-8 6 4 9-4s5-6 7-2" /><circle cx="4" cy="18" r="1.6" fill="currentColor" stroke="none"/><circle cx="20" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5"/>',
    arrowL: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
  };
  U.icon = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  U.ICONOS = Object.keys(P);
  const I = U.icon;

  /* ------------------------------------------------------------------ estados */
  U.ESTADOS = {
    pendiente: { label: "Pendiente", desc: "Esperando respuesta de la familia" },
    reunion: { label: "En reunión", desc: "La familia lo contará en la reunión" },
    recibido: { label: "Recibido", desc: "Llegó algo, falta revisarlo" },
    aclarar: { label: "Por aclarar", desc: "Se pidió una aclaración a la familia" },
    incorporado: { label: "Incorporado", desc: "Incorporado al seguimiento con valoración" },
  };
  U.dot = (estado, s) => {
    const cls = `dot dot--${estado || "vacio"}${s ? " dot--s" : ""}`;
    const inner = estado === "recibido" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13M6 12l6 6 6-6"/></svg>'
      : estado === "incorporado" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
      : estado === "reunion" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 3v4M17 3v4M4 11h16"/></svg>'
      : estado === "aclarar" ? "?" : "";
    return `<span class="${cls}" aria-hidden="true">${inner}</span>`;
  };
  U.badge = (estado, txt) => `<span class="badge badge--${estado}">${U.dot(estado, true)}${esc(txt || U.ESTADOS[estado].label)}</span>`;
  U.val = (code) => (code ? `<span class="val" title="${H.VALORES[code]}">${code}</span>` : "");
  U.valFull = (code) => `<span class="row" style="gap:6px">${U.val(code)}<span class="small">${H.VALORES[code]}</span></span>`;
  const avTono = (U.tono = (id) => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return (h % 5) + 1; });
  U.av = (est, size = "") => `<span class="av av--c${avTono(est.id)} ${size ? "av--" + size : ""}" aria-hidden="true">${esc(est.iniciales)}</span>`;
  U.bar = (k, total) => {
    const ests = ["incorporado", "recibido", "aclarar", "reunion", "pendiente"];
    const suma = ests.reduce((a, e) => a + (k[e] || 0), 0), t = total || suma || 1;
    return `<div class="bar" role="img" aria-label="${k.incorporado || 0} incorporados de ${t}">${ests.map((e) => (k[e] ? `<i class="b-${e}" style="flex:${k[e]} 1 0"></i>` : "")).join("")}${t > suma ? `<i class="b-vacio" style="flex:${t - suma} 1 0"></i>` : ""}</div>`;
  };
  /* Etiquetas de estado con número, en palabras (para tarjetas de solicitudes e informes) */
  U.CHIP = { recibido: ["por revisar", "por revisar"], aclarar: ["por aclarar", "por aclarar"], pendiente: ["sin respuesta", "sin respuesta"], reunion: ["en reunión", "en reunión"], incorporado: ["incorporado", "incorporados"] };
  U.chips = (k) => `<div class="pchips">${["incorporado", "recibido", "aclarar", "reunion", "pendiente"].filter((e) => k[e]).map((e) => `<span class="pchip pchip--${e}"><i></i><b class="num">${k[e]}</b> ${U.CHIP[e][k[e] === 1 ? 0 : 1]}</span>`).join("")}</div>`;
  U.legend = () => `<div class="legend">${Object.keys(U.ESTADOS).map((e) => `<span>${U.dot(e, true)} ${U.ESTADOS[e].label}</span>`).join("")}<span>${U.dot(null, true)} Sin solicitud</span><span style="margin-left:auto">${Object.keys(H.VALORES).map((v) => `${U.val(v)} ${H.VALORES[v]}`).join("&nbsp;&nbsp; ")}</span></div>`;
  U.empty = (icon, title, text = "", action = "") => `<div class="empty">${H.M ? H.M.ghostFlat("empty__ghost") : I(icon)}<div class="strong">${esc(title)}</div>${text ? `<div class="small">${esc(text)}</div>` : ""}${action}</div>`;
  U.demo = (txt, attrs) => `<button class="demo-card" ${attrs}><b>SIMULACIÓN</b>${esc(txt)}</button>`;

  /* --------------------------------------------------------------- evidencia */
  // Videos subidos en esta sesión: se guardan solo en memoria (no caben en localStorage)
  H.media = new Map();
  U.evid = (adj, small) => {
    if (!adj) return "";
    if (adj.tipo === "relato") return "";
    if (adj.tipo === "foto") {
      return `<div class="evid ${small ? "evid--s" : ""}">${adj.dataUrl ? `<img src="${esc(adj.dataUrl)}" alt="Foto enviada por la familia">` : `${I("image")}<span class="evid__name">${esc(adj.nombre)}</span>`}</div>`;
    }
    const url = adj.mediaId && H.media.get(adj.mediaId);
    if (url) return `<div class="evid ${small ? "evid--s" : ""}"><video src="${url}" controls playsinline preload="metadata"></video></div>`;
    return `<div class="evid ${small ? "evid--s" : ""}" data-player data-dur="${esc(adj.duracion || "0:30")}">
      <span class="evid__name">${esc(adj.nombre)}</span>
      <button class="evid__play" data-action="play" aria-label="Reproducir video">${I("play")}</button>
      <div class="evid__meta"><span class="evid__track"><i></i></span><span class="evid__time num">0:00 / ${esc(adj.duracion || "0:30")}</span></div>
    </div>`;
  };
  // Reproductor simulado para videos de ejemplo
  let playT = null;
  U.togglePlay = (btn) => {
    const box = btn.closest("[data-player]");
    const [m, s] = box.dataset.dur.split(":").map(Number);
    const total = m * 60 + s;
    const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
    if (box.dataset.playing === "1") { clearInterval(playT); box.dataset.playing = "0"; btn.innerHTML = I("play"); return; }
    document.querySelectorAll('[data-player][data-playing="1"]').forEach((b) => { b.dataset.playing = "0"; const pb = b.querySelector(".evid__play"); if (pb) pb.innerHTML = I("play"); });
    clearInterval(playT);
    let t = Number(box.dataset.t || 0); if (t >= total) t = 0;
    box.dataset.playing = "1"; btn.innerHTML = I("pause");
    playT = setInterval(() => {
      t = Math.min(total, t + 0.25); box.dataset.t = t;
      box.querySelector(".evid__track i").style.width = `${(t / total) * 100}%`;
      box.querySelector(".evid__time").textContent = `${fmt(t)} / ${box.dataset.dur}`;
      if (t >= total) { clearInterval(playT); box.dataset.playing = "0"; btn.innerHTML = I("play"); }
    }, 250);
  };

  /* --------------------------------------------------------------- historial */
  const EV = {
    solicitud: ["send", "", (e) => `${H.state().docente.nombre} envió la solicitud`],
    recordatorio: ["repeat", "", (e) => `${H.state().docente.nombre} envió un recordatorio`],
    respuesta: ["upload", "fam", (e) => `La familia respondió${e.adjunto ? (e.adjunto.tipo === "video" ? " con un video" : " con una foto") : " con un mensaje"}`],
    reunion: ["calendar", "fam", () => "La familia lo contará en la reunión"],
    aclaracion: ["help", "warn", (e) => `${H.state().docente.nombre} pidió una aclaración`],
    "respuesta-aclaracion": ["text", "fam", () => "La familia respondió la aclaración"],
    incorporado: ["check", "ok", (e) => `${H.state().docente.nombre} lo incorporó · ${H.VALORES[e.valoracion]}`],
    devolucion: ["text", "", () => `${H.state().docente.nombre} le escribió a la familia`],
    gracias: ["star", "fam", () => "La familia dio las gracias por tu mensaje"],
    registro: ["note", "", (e) => `${H.state().docente.nombre} registró ${e.adjunto && e.adjunto.nombre ? e.adjunto.nombre.toLowerCase() : "un antecedente"}`],
    nota: ["edit", "", () => "Nota"],
  };
  U.timeline = (x, opts = {}) => `<div class="timeline">${[...x.eventos].reverse().map((e) => {
    const [ic, tone, title] = EV[e.tipo] || EV.nota;
    const showEvid = opts.evid !== false && e.adjunto && e.adjunto.tipo !== "relato";
    return `<div class="tl"><span class="tl__ic ${tone ? "tl__ic--" + tone : ""}">${I(ic)}</span><div>
      <div class="tl__h"><b>${esc(title(e))}</b><span class="xs faint">${H.fmt.cortaHora(e.fecha)}</span></div>
      ${e.texto || showEvid || e.devolucion ? `<div class="tl__body stack" style="gap:8px">${showEvid ? U.evid(e.adjunto, true) : ""}${e.texto ? `<div class="quote">${["respuesta", "respuesta-aclaracion", "registro", "devolucion"].includes(e.tipo) ? "«" + esc(e.texto) + "»" : (e.tipo === "incorporado" ? '<span class="faint">Observación: </span>' : "") + esc(e.texto)}</div>` : ""}${e.devolucion ? `<div class="quote quote--dev"><span class="xs faint" style="display:block;margin-bottom:2px">Mensaje a la familia</span>«${esc(e.devolucion)}»</div>` : ""}</div>` : ""}
    </div></div>`;
  }).join("")}</div>`;

  /* ------------------------------------------------------------------ capas */
  let current = null;
  const host = () => document.getElementById("layers");
  U.open = (html, { kind = "modal", onClose } = {}) => {
    U.close(true);
    const el = document.createElement("div");
    el.className = "layer";
    el.dataset.kind = kind;
    el.innerHTML = `<div class="scrim" data-action="close-layer"></div>${html}`;
    host().appendChild(el);
    current = { el, onClose, prevFocus: document.activeElement };
    const f = el.querySelector("[autofocus]") || el.querySelector(".drawer__body button, .modal button:not([data-action=close-layer]), input, textarea, select");
    setTimeout(() => f && f.focus({ preventScroll: true }), 40);
    return el;
  };
  U.close = (now) => {
    if (!current) return;
    const { el, onClose, prevFocus } = current;
    current = null;
    if (onClose) onClose();
    if (now) el.remove();
    else { el.classList.add("out"); setTimeout(() => el.remove(), 160); }
    if (prevFocus && prevFocus.focus && document.contains(prevFocus)) prevFocus.focus({ preventScroll: true });
  };
  U.isOpen = () => !!current;
  U.layerEl = () => current && current.el;
  U.modal = (title, body, { sub = "", wide = false } = {}) => `<div class="modal ${wide ? "modal--l" : ""}" role="dialog" aria-modal="true" aria-labelledby="m-t">
    <div class="modal__head"><div><h2 id="m-t">${title}</h2>${sub ? `<div class="small muted" style="margin-top:4px">${sub}</div>` : ""}</div><button class="btn btn--ghost btn--icon" data-action="close-layer" aria-label="Cerrar">${I("x")}</button></div>
    ${body}</div>`;
  U.drawer = (head, body, foot = "") => `<aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="d-t">
    <div class="drawer__head"><div>${head}</div><button class="btn btn--ghost btn--icon" data-action="close-layer" aria-label="Cerrar">${I("x")}</button></div>
    <div class="drawer__body">${body}</div>${foot ? `<div class="drawer__foot">${foot}</div>` : ""}</aside>`;

  U.toast = (msg, { action, onAction, ms = 3200 } = {}) => {
    let box = document.querySelector(".toasts");
    if (!box) { box = document.createElement("div"); box.className = "toasts"; box.setAttribute("role", "status"); document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${H.M ? `<span class="toast__gh">${H.M.ghost()}</span>` : I("check", "i-s")}<span>${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ""}`;
    if (action) t.querySelector("button").onclick = () => { onAction && onAction(); t.remove(); };
    box.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 160); }, ms);
  };

  /* Celebración: piezas de la marca que saltan desde un punto (o el centro abajo) */
  U.celebrate = (from) => {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : innerHeight - 90;
    const box = document.createElement("div"); box.className = "burst"; box.style.left = x + "px"; box.style.top = y + "px"; box.setAttribute("aria-hidden", "true");
    const piezas = ["star", "cross", "dot", "dot", "sparkles", "flower", "dot", "star", "dot", "cross", "star", "dot", "seal", "flower"];
    box.innerHTML = piezas.map((k, i) => {
      const ang = (-160 + (140 / (piezas.length - 1)) * i + (Math.random() * 16 - 8)) * Math.PI / 180, dist = 90 + Math.random() * 110;
      const svg = k === "star" ? H.M.star() : k === "flower" ? H.M.flower() : H.M[k] ? H.M[k]() : `<i class="burst__dot burst__dot--${(i % 4) + 1}"></i>`;
      return `<span style="--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--r:${Math.round(Math.random() * 300 - 150)}deg;--d:${(i % 5) * 18}ms">${svg}</span>`;
    }).join("");
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1300);
  };

  /* Números que cuentan al aparecer */
  U.countUp = (root = document) => {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelectorAll("[data-count]").forEach((el) => {
      const fin = parseInt(el.dataset.count, 10); if (!(fin > 1)) return;
      const t0 = performance.now(), dur = Math.min(900, 300 + fin * 40);
      const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(fin * e); if (p < 1) requestAnimationFrame(step); };
      el.textContent = "0"; requestAnimationFrame(step);
    });
  };

  /* --------------------------------------------------------- archivos reales */
  // Foto: se reduce a ~900 px y se guarda como JPEG para que quepa en el navegador
  U.readPhoto = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        res({ tipo: "foto", nombre: file.name, dataUrl: c.toDataURL("image/jpeg", 0.72) });
      };
      img.onerror = () => res({ tipo: "foto", nombre: file.name });
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
  U.readVideo = (file) => new Promise((res) => {
    const url = URL.createObjectURL(file);
    const id = H.uid("media");
    H.media.set(id, url);
    const v = document.createElement("video");
    v.preload = "metadata";
    const done = (d) => res({ tipo: "video", nombre: file.name, duracion: d, mediaId: id });
    v.onloadedmetadata = () => { const s = Math.round(v.duration || 0); done(isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "0:30"); };
    v.onerror = () => done("0:30");
    v.src = url;
  });
})();
