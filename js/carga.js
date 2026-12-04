/* ==========================================================================
   HILO · PANTALLAS DE CARGA
   - H.splash(texto, ms): pantalla completa morada con el logotipo armándose,
     el fantasma saludando y el hilo dibujándose. Se usa al abrir la app y al
     entrar como docente o como familia.
   - H.cargando(texto, ms): tarjeta chica con el fantasma, para acciones que
     "viajan" (enviar una solicitud, enviar una respuesta).
   Ambas devuelven una promesa que se cumple cuando la carga termina.
   Si el equipo pide reducir el movimiento, duran casi nada.
   ========================================================================== */
(function () {
  "use strict";
  const H = window.H;
  const quieto = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  H.splash = (texto = "", ms = 1500, hasta = null, tope = 3000) => new Promise((ok) => {
    const M = H.M;
    const dur = quieto() ? 250 : ms;
    const el = document.createElement("div");
    el.className = "splash" + (texto ? " splash--late" : "");
    el.setAttribute("role", "status");
    el.setAttribute("aria-label", texto || "Cargando Hilo");
    el.innerHTML = `
      <div class="splash__pat" aria-hidden="true"></div>
      ${M.dots("splash__dots splash__dots--a", 6, 5, "tr")}${M.dots("splash__dots splash__dots--b", 6, 4, "bl")}
      ${M.tris("splash__tris")}
      <div class="splash__in">
        <div class="splash__logo">${M.logo("splash__word")}${M.ghost("splash__ghost")}</div>
        ${M.thread("splash__thread")}
        ${texto ? `<p class="splash__t">${esc(texto)}<span class="splash__dotsload"><i></i><i></i><i></i></span></p>` : ""}
      </div>
      ${M.star("splash__st")}${M.flower("splash__fl")}`;
    document.body.appendChild(el);
    const cerrar = () => { el.classList.add("out"); setTimeout(() => { el.remove(); ok(); }, quieto() ? 50 : 420); };
    const minimo = new Promise((r) => setTimeout(r, dur));
    const espera = hasta ? Promise.race([Promise.all([minimo, hasta]), new Promise((r) => setTimeout(r, Math.max(dur, tope)))]) : minimo;
    espera.then(cerrar, cerrar);
  });
  /* Las tipografías listas antes de mostrar la app: así el texto no cambia de forma en medio de una animación */
  H.fuentesListas = () => (document.fonts && document.fonts.ready ? Promise.all([document.fonts.load('600 20px "Fredoka"'), document.fonts.load('400 16px "Nunito"'), document.fonts.load('800 16px "Nunito"')]).then(() => document.fonts.ready).catch(() => null) : Promise.resolve());

  H.cargando = (texto = "Un momento", ms = 1100) => new Promise((ok) => {
    const el = document.createElement("div");
    el.className = "loading";
    el.setAttribute("role", "status");
    el.innerHTML = `<div class="loading__card"><div class="loading__gh">${H.M.ghost()}<span class="loading__shadow"></span></div><p>${esc(texto)}<span class="splash__dotsload"><i></i><i></i><i></i></span></p></div>`;
    document.body.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => { el.remove(); ok(); }, 220); }, quieto() ? 150 : ms);
  });

  /* ---------------------------------------------------------- rendimiento */
  /* Decoraciones con animación infinita: se pausan cuando no están en pantalla */
  const DECO = ".hero__art, .side__art, .empty__ghost, .fam-big__art, .fam-hi, .ob-wave, .ob-side__art, .ds-ghost, .ds-box, .scene, .acard__art, .greet__help, .fam__help, .steps-card, .tabbar__fab";
  const io = "IntersectionObserver" in window ? new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      en.target.classList.toggle("anim-off", !en.isIntersecting);
      if (en.target.matches(".scene") && en.target.pauseAnimations) { try { en.isIntersecting ? en.target.unpauseAnimations() : en.target.pauseAnimations(); } catch (e) { /* SVG sin SMIL */ } }
    });
  }, { rootMargin: "80px" }) : null;
  H.observarAnim = (root = document) => { if (!io) return; io.disconnect(); root.querySelectorAll(DECO).forEach((el) => io.observe(el)); };
  /* Pestaña oculta o app en segundo plano: todo en pausa (CSS y la escena SVG del login) */
  document.addEventListener("visibilitychange", () => {
    const oculto = document.hidden;
    document.documentElement.classList.toggle("doc-hidden", oculto);
    document.querySelectorAll("svg.scene").forEach((sv) => { try { oculto ? sv.pauseAnimations() : sv.unpauseAnimations(); } catch (e) { /* nada */ } });
  });

  /* Al abrir la app: una vez por pestaña */
  let primera = true;
  H.splashInicial = () => {
    if (!primera) return; primera = false;
    try { if (sessionStorage.getItem("hilo-splash")) return; sessionStorage.setItem("hilo-splash", "1"); } catch (e) { /* sin almacenamiento */ }
    H.splash("", 1500, H.fuentesListas());
  };
})();
