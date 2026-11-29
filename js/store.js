/* ==========================================================================
   HILO · DATOS, ESTADO Y ACCIONES
   --------------------------------------------------------------------------
   Todo el estado de la plataforma vive aquí y se guarda en el navegador
   (localStorage). Las vistas leen con los "selectores" y cambian el estado
   solo a través de las "acciones", así cada cambio queda registrado como
   un evento en el historial del antecedente.

   Estados de un antecedente (intercambio entre docente y familia):
     pendiente   solicitud enviada, sin respuesta
     reunion     la familia avisó que lo contará en la reunión
     recibido    llegó algo (video, foto, texto o relato en reunión)
     aclarar     la docente pidió una aclaración a la familia
     incorporado la docente lo incorporó al seguimiento con una valoración
   ========================================================================== */
(function () {
  "use strict";
  const KEY = "hilo-plataforma-v1";
  const H = (window.H = window.H || {});

  /* ------------------------------------------------------------ utilidades */
  let seq = 0;
  const uid = (p = "id") => `${p}-${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  H.uid = uid;

  /* ----------------------------------------------------------- datos base */
  const ACTIVIDADES = [
    {
      id: "loza", nombre: "Lava la loza",
      indicador: "Lava, enjuaga y deja secar la loza de una comida con apoyo verbal mínimo.",
      instrucciones: ["Pídale que lave la loza de una comida, como lo hace siempre.", "Grabe un video corto o saque una foto al terminar.", "Súbalo con el enlace o cuéntelo en la próxima reunión."],
    },
    {
      id: "cama", nombre: "Hace su cama",
      indicador: "Estira sábana y cobertor y acomoda la almohada sin ayuda física.",
      instrucciones: ["Pídale que haga su cama como siempre.", "Grabe un video corto, de menos de un minuto.", "Súbalo con el enlace o cuéntelo en la próxima reunión."],
    },
    {
      id: "ropa", nombre: "Ordena su ropa",
      indicador: "Dobla y guarda su ropa limpia en el lugar que corresponde.",
      instrucciones: ["Deje la ropa limpia sobre la cama y pídale que la guarde.", "Saque una foto o grabe un video corto del resultado.", "Súbalo con el enlace o cuéntelo en la próxima reunión."],
    },
    {
      id: "mesa", nombre: "Pone la mesa",
      indicador: "Pone platos, vasos y cubiertos para la familia siguiendo un orden.",
      instrucciones: ["Antes de una comida, pídale que ponga la mesa para todos.", "Saque una foto de la mesa lista o grabe un video corto.", "Súbalo con el enlace o cuéntelo en la próxima reunión."],
    },
  ];

  const ESTUDIANTES = [
    ["antonia", "Antonia P.", "Antonia Pérez", "Claudia (mamá)"],
    ["benjamin", "Benjamín S.", "Benjamín Soto", "Jorge (papá)"],
    ["camila", "Camila R.", "Camila Rojas", "Ana (abuela)"],
    ["diego", "Diego M.", "Diego Muñoz", "Paula (mamá)"],
    ["elena", "Elena V.", "Elena Vargas", "Rosa (mamá)"],
    ["felipe", "Felipe A.", "Felipe Araya", "Marcela (mamá)"],
    ["gabriela", "Gabriela T.", "Gabriela Torres", "Luis (papá)"],
    ["hugo", "Hugo L.", "Hugo López", "Patricia (mamá)"],
    ["isidora", "Isidora C.", "Isidora Castro", "Andrés (papá)"],
    ["joaquin", "Joaquín F.", "Joaquín Fuentes", "Carmen (tía)"],
    ["karen", "Karen O.", "Karen Ortiz", "Sonia (mamá)"],
    ["lucas", "Lucas B.", "Lucas Bravo", "Pedro (papá)"],
  ].map(([id, nombre, completo, apoderado]) => ({
    id, nombre, completo,
    iniciales: completo.split(" ").map((p) => p[0]).join(""),
    familia: { nombre: `Familia de ${nombre.split(" ")[0]}`, apoderado, canal: "WhatsApp" },
    nota: "",
  }));

  // Estado de octubre (curso del prototipo de Figma).
  // - sin solicitud · P pendiente · M lo contará en reunión · R recibido · ? por aclarar · S/AV/N/NO incorporado
  const OCTUBRE = {
    antonia: { loza: "-", cama: "AV", ropa: "R", mesa: "R" },
    benjamin: { loza: "R", cama: "-", ropa: "R", mesa: "R" },
    camila: { loza: "N", cama: "P", ropa: "R", mesa: "-" },
    diego: { loza: "R", cama: "-", ropa: "-", mesa: "S" },
    elena: { loza: "R", cama: "R", ropa: "-", mesa: "NO" },
    felipe: { loza: "R", cama: "-", ropa: "AV", mesa: "-" },
    gabriela: { loza: "R", cama: "P", ropa: "S", mesa: "R" },
    hugo: { loza: "AV", cama: "?", ropa: "-", mesa: "S" },
    isidora: { loza: "S", cama: "P", ropa: "M", mesa: "R" },
    joaquin: { loza: "NO", cama: "-", ropa: "-", mesa: "R" },
    karen: { loza: "P", cama: "NO", ropa: "P", mesa: "P" },
    lucas: { loza: "-", cama: "N", ropa: "R", mesa: "R" },
  };
  // Septiembre (período cerrado): todo incorporado o sin solicitud
  const SEPTIEMBRE = {
    antonia: { loza: "AV", cama: "AV", ropa: "S", mesa: "S" },
    benjamin: { loza: "N", cama: "AV", ropa: "AV", mesa: "S" },
    camila: { loza: "AV", cama: "N", ropa: "-", mesa: "AV" },
    diego: { loza: "S", cama: "AV", ropa: "AV", mesa: "S" },
    elena: { loza: "AV", cama: "S", ropa: "NO", mesa: "AV" },
    felipe: { loza: "S", cama: "-", ropa: "AV", mesa: "AV" },
    gabriela: { loza: "AV", cama: "N", ropa: "S", mesa: "S" },
    hugo: { loza: "N", cama: "AV", ropa: "N", mesa: "AV" },
    isidora: { loza: "S", cama: "AV", ropa: "AV", mesa: "S" },
    joaquin: { loza: "NO", cama: "N", ropa: "-", mesa: "AV" },
    karen: { loza: "N", cama: "AV", ropa: "N", mesa: "NO" },
    lucas: { loza: "AV", cama: "S", ropa: "AV", mesa: "S" },
  };

  const COMENTARIOS = {
    loza: ["Lavó todo solo, le costó secar los vasos.", "Necesitó que le recordara el detergente.", "Lo hizo después de almuerzo, bien concentrado.", "Enjuagó todo, pero dejó la olla para después.", "Lavó los platos y los dejó en el secador."],
    cama: ["Lo hizo solo, pero le costó estirar la frazada.", "Quedó bien, pero no puso la almohada.", "La hizo apenas se levantó, sin que le dijéramos.", "Estiró la sábana con un poco de ayuda.", "Le gusta hacerla, demora pero queda ordenada."],
    ropa: ["Dobló las poleras; los pantalones con ayuda.", "Guardó todo en su cajón, quedó desordenado.", "Separó la ropa interior y los calcetines sola.", "Lo hizo con música, tardó pero terminó.", "Dobló todo y lo guardó en el closet."],
    mesa: ["Puso platos y cubiertos para todos.", "Se le olvidaron los vasos, después los trajo.", "Lo hizo antes de once, contó cuántos éramos.", "Puso la mesa y ayudó a servir el pan.", "Ordenó los cubiertos a cada lado del plato."],
  };
  const VALORES = { S: "Siempre", AV: "A veces", N: "Nunca", NO: "No observado" };
  H.VALORES = VALORES;

  // fecha de envío de cada solicitud de octubre y septiembre
  const ENVIO_OCT = { loza: "2026-10-01T10:15", mesa: "2026-10-01T10:20", cama: "2026-10-02T09:40", ropa: "2026-10-03T11:05" };
  const ENVIO_SEP = { loza: "2026-09-02T10:00", mesa: "2026-09-02T10:05", cama: "2026-09-03T09:30", ropa: "2026-09-04T11:00" };

  const plusH = (iso, h) => { const d = new Date(iso); d.setMinutes(d.getMinutes() + Math.round(h * 60)); return isoLocal(d); };
  const isoLocal = (d) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
  H.isoLocal = isoLocal;

  function mensajeBase(actNombre, periodoNombre) {
    return `Hola, {familia}. En ${periodoNombre.split(" ")[0].toLowerCase()} trabajamos «${actNombre}». ¿Puede enviarnos un video corto o una foto de {estudiante} haciéndolo? Puede responder aquí, sin crear cuenta.`;
  }
  H.mensajeBase = mensajeBase;

  function seed() {
    const st = {
      version: 2,
      clock: "2026-10-09T09:12",
      curso: { nombre: "Taller Laboral 1-B" },
      docente: { nombre: "María", completo: "María González" },
      programa: { nombre: "Habilidades domésticas" },
      periodos: [
        { id: "2026-09", nombre: "Septiembre 2026", estado: "cerrado" },
        { id: "2026-10", nombre: "Octubre 2026", estado: "abierto" },
        { id: "2026-11", nombre: "Noviembre 2026", estado: "sin-abrir" },
      ],
      periodo: "2026-10",
      actividades: JSON.parse(JSON.stringify(ACTIVIDADES)),
      estudiantes: JSON.parse(JSON.stringify(ESTUDIANTES)),
      solicitudes: [],
      intercambios: [],
      reuniones: [],
      vistoHasta: "2026-10-08T20:00",
      modo: "ejemplo",
      onboarded: true,
    };
    let n = 0;
    const pick = (arr) => arr[n++ % arr.length];

    const build = (mapa, periodoId, envios, cerrado) => {
      ACTIVIDADES.forEach((a, ai) => {
        const destinatarios = st.estudiantes.filter((e) => mapa[e.id][a.id] !== "-").map((e) => e.id);
        if (!destinatarios.length) return;
        const sol = { id: uid("sol"), actividadId: a.id, periodoId, creada: envios[a.id], mensaje: mensajeBase(a.nombre, periodoId === "2026-09" ? "Septiembre" : "Octubre"), estudianteIds: destinatarios };
        st.solicitudes.push(sol);
        destinatarios.forEach((eid, i) => {
          const code = mapa[eid][a.id];
          const est = st.estudiantes.find((e) => e.id === eid);
          const first = est.nombre.split(" ")[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
          const ev = [{ id: uid("ev"), tipo: "solicitud", fecha: sol.creada, autor: "docente", texto: "Solicitud enviada por WhatsApp con enlace." }];
          const it = { id: uid("int"), solicitudId: sol.id, estudianteId: eid, actividadId: a.id, periodoId, estado: "pendiente", valoracion: null, observacion: "", eventos: ev, origen: "enlace" };
          const resp = plusH(sol.creada, 20 + ((i * 13 + ai * 7) % 90));
          const adj = (i + ai) % 3 === 2 ? { tipo: "foto", nombre: `${a.id}-${first}.jpg` } : { tipo: "video", nombre: `${a.id}-${first}.mp4`, duracion: `0:${String(22 + ((i * 7 + ai * 5) % 35)).padStart(2, "0")}` };
          const relato = cerrado && (i + ai) % 5 === 0;
          if (code === "P") {
            if ((i + ai) % 2 === 0) ev.push({ id: uid("ev"), tipo: "recordatorio", fecha: plusH(sol.creada, 96), autor: "docente", texto: "Recordatorio enviado por WhatsApp." });
          } else if (code === "M") {
            it.estado = "reunion";
            ev.push({ id: uid("ev"), tipo: "reunion", fecha: resp, autor: "familia", texto: "Lo contará en la reunión del 28 de octubre." });
          } else {
            if (relato) {
              it.origen = "reunion";
              ev.push({ id: uid("ev"), tipo: "registro", fecha: "2026-09-16T18:40", autor: "docente", texto: pick(COMENTARIOS[a.id]), adjunto: { tipo: "relato", nombre: "Relato en reunión" } });
            } else {
              ev.push({ id: uid("ev"), tipo: "respuesta", fecha: resp, autor: "familia", texto: pick(COMENTARIOS[a.id]), adjunto: adj });
            }
            it.estado = "recibido";
            if (code === "?") {
              it.estado = "aclarar";
              ev.push({ id: uid("ev"), tipo: "aclaracion", fecha: plusH(resp, 18), autor: "docente", texto: "El video se corta antes del final. ¿Pueden contarnos si terminó de hacer la cama?" });
            }
            if (VALORES[code]) {
              it.estado = "incorporado";
              it.valoracion = code;
              ev.push({ id: uid("ev"), tipo: "incorporado", fecha: plusH(resp, 22), autor: "docente", texto: "", valoracion: code });
            }
          }
          st.intercambios.push(it);
        });
      });
    };
    build(SEPTIEMBRE, "2026-09", ENVIO_SEP, true);
    build(OCTUBRE, "2026-10", ENVIO_OCT, false);

    // Dos respuestas que llegaron después de la última visita de María (novedades)
    const nov = st.intercambios.filter((x) => x.periodoId === "2026-10" && x.estado === "recibido").slice(-2);
    nov.forEach((x, i) => { const r = x.eventos.find((e) => e.tipo === "respuesta"); if (r) r.fecha = i ? "2026-10-09T08:47" : "2026-10-08T21:30"; });

    // Mensajes de vuelta a la familia en algunos antecedentes ya incorporados
    const DEV = [
      ["diego", "mesa", "¡Diego puso la mesa muy ordenado! Seguiremos practicando dónde va cada cubierto.", false],
      ["gabriela", "ropa", "Gabriela dobló todo muy bien. Gracias por mandarlo tan rápido.", true],
      ["antonia", "cama", "Antonia ya estira la sábana sola. En clases vamos a practicar la frazada.", true],
      ["hugo", "loza", "Hugo lavó con mucho cuidado. Si puede, que practique secar los vasos.", false],
    ];
    DEV.forEach(([eid, aid, texto, vista]) => {
      const x = st.intercambios.filter((i) => i.estudianteId === eid && i.actividadId === aid && i.periodoId === "2026-10" && i.estado === "incorporado").pop();
      if (!x) return;
      const inc = x.eventos.find((e) => e.tipo === "incorporado");
      inc.devolucion = texto;
      x.devolucion = { texto, fecha: inc.fecha, vista };
      if (vista && eid === "gabriela") { x.gracias = true; x.eventos.push({ id: uid("ev"), tipo: "gracias", fecha: plusH(inc.fecha, 3), autor: "familia", texto: "" }); }
    });

    st.reuniones = [
      { id: uid("reu"), titulo: "Reunión de apoderados", fecha: "2026-09-16T18:00", lugar: "Sala 1-B", estado: "realizada", notas: "Asistieron 9 familias. Se presentó el programa de Habilidades domésticas.", asistentes: ["antonia", "benjamin", "diego", "elena", "gabriela", "hugo", "isidora", "karen", "lucas"] },
      { id: uid("reu"), titulo: "Reunión de apoderados", fecha: "2026-10-28T18:00", lugar: "Sala 1-B", estado: "programada", notas: "", asistentes: [] },
    ];
    return st;
  }

  /* ---------------------------------------------------------- persistencia */
  let S;
  const listeners = [];
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const st = JSON.parse(raw); if (st && st.version === 2) return st; }
    } catch (e) { /* sin almacenamiento */ }
    return seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* lleno o no disponible: queda en memoria */ } }
  function emit() { save(); listeners.forEach((fn) => fn()); }
  S = load();
  H.state = () => S;
  H.subscribe = (fn) => listeners.push(fn);
  H.resetDemo = () => { S = seed(); emit(); };

  /* ------------------------------------------------- empezar desde cero */
  // Cuenta nueva: sin curso, sin estudiantes, sin actividades. La docente
  // la configura en la bienvenida (#bienvenida).
  function seedVacio() {
    const now = isoLocal(new Date());
    return { version: 2, modo: "vacio", onboarded: false, clock: now, curso: { nombre: "" }, docente: { nombre: "", completo: "" }, programa: { nombre: "" }, periodos: [], periodo: null, actividades: [], estudiantes: [], solicitudes: [], intercambios: [], reuniones: [], vistoHasta: now };
  }
  H.startBlank = () => { S = seedVacio(); emit(); };

  // Plantillas sugeridas en la bienvenida (la docente elige y puede editar)
  H.PLANTILLAS = [
    ...ACTIVIDADES,
    { id: "dientes", nombre: "Se lava los dientes", indicador: "Se lava los dientes siguiendo los pasos, con apoyo verbal mínimo.", instrucciones: ["Después de una comida, pídale que se lave los dientes.", "Grabe un video corto del momento.", "Súbalo con el enlace o cuéntelo en la próxima reunión."] },
    { id: "plantas", nombre: "Riega las plantas", indicador: "Riega las plantas de la casa sin derramar agua fuera del macetero.", instrucciones: ["Pídale que riegue una o dos plantas de la casa.", "Saque una foto o grabe un video corto.", "Súbalo con el enlace o cuéntelo en la próxima reunión."] },
    { id: "colacion", nombre: "Prepara su colación", indicador: "Prepara una colación simple y guarda lo que usó.", instrucciones: ["Pídale que prepare su colación, por ejemplo un pan con algo.", "Saque una foto del resultado o grabe un video.", "Súbalo con el enlace o cuéntelo en la próxima reunión."] },
    { id: "basura", nombre: "Saca la basura", indicador: "Junta la basura, cierra la bolsa y la deja en el lugar que corresponde.", instrucciones: ["Pídale que saque la basura como se hace en la casa.", "Grabe un video corto.", "Súbalo con el enlace o cuéntelo en la próxima reunión."] },
  ];
  const MESES_N = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  H.mesDe = (iso, offset = 0) => { const d = new Date(iso); d.setDate(1); d.setMonth(d.getMonth() + offset); return { id: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, nombre: `${MESES_N[d.getMonth()]} ${d.getFullYear()}` }; };
  const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const nuevoEst = (completo, apoderado, usados) => {
    const partes = completo.trim().split(/\s+/);
    const nombre = partes.length > 1 ? `${partes[0]} ${partes[1][0].toUpperCase()}.` : partes[0];
    let id = slug(partes[0]) || "est", n = 2;
    while (usados.has(id)) id = `${slug(partes[0])}-${n++}`;
    usados.add(id);
    return { id, nombre, completo: completo.trim(), iniciales: partes.slice(0, 2).map((p) => p[0].toUpperCase()).join(""), familia: { nombre: `Familia de ${partes[0]}`, apoderado: (apoderado || "").trim() || "Apoderado/a", canal: "WhatsApp" }, nota: "" };
  };
  H.nuevoEst = nuevoEst;
  window.addEventListener("storage", (e) => { if (e.key === KEY) { S = load(); listeners.forEach((fn) => fn()); } });

  /* ------------------------------------------------------------------ reloj */
  // La demo vive en octubre de 2026: cada acción avanza el reloj unos minutos.
  function tick(min = 3) { const d = new Date(S.clock); d.setMinutes(d.getMinutes() + min); S.clock = isoLocal(d); return S.clock; }
  H.now = () => S.clock;

  /* ------------------------------------------------------------- selectores */
  const Q = (H.q = {});
  Q.est = (id) => S.estudiantes.find((e) => e.id === id);
  Q.act = (id) => S.actividades.find((a) => a.id === id);
  Q.per = (id) => S.periodos.find((p) => p.id === id);
  Q.sol = (id) => S.solicitudes.find((s) => s.id === id);
  Q.int = (id) => S.intercambios.find((x) => x.id === id);
  Q.actividades = () => S.actividades.filter((a) => !a.archivada);
  Q.periodo = () => Q.per(S.periodo);
  Q.lastEvent = (x, tipos) => [...x.eventos].reverse().find((e) => !tipos || tipos.includes(e.tipo));
  Q.updated = (x) => x.eventos[x.eventos.length - 1].fecha;
  Q.inPeriod = (perId = S.periodo) => S.intercambios.filter((x) => x.periodoId === perId);
  Q.celda = (estId, actId, perId = S.periodo) => {
    const xs = S.intercambios.filter((x) => x.estudianteId === estId && x.actividadId === actId && x.periodoId === perId);
    return xs.length ? xs[xs.length - 1] : null;
  };
  Q.kpis = (perId = S.periodo, actId) => {
    const k = { pendiente: 0, reunion: 0, recibido: 0, aclarar: 0, incorporado: 0, total: 0 };
    S.estudiantes.forEach((e) => (actId ? [Q.act(actId)] : Q.actividades()).forEach((a) => {
      const c = Q.celda(e.id, a.id, perId);
      if (c) { k[c.estado]++; k.total++; }
    }));
    return k;
  };
  Q.diasDesde = (iso) => Math.max(0, Math.floor((new Date(S.clock) - new Date(iso)) / 86400000));
  Q.esperaDias = (x) => Q.diasDesde((Q.lastEvent(x, ["solicitud", "recordatorio", "aclaracion"]) || x.eventos[0]).fecha);
  Q.pendientes = (perId = S.periodo) => {
    const xs = Q.inPeriod(perId).filter((x) => Q.celda(x.estudianteId, x.actividadId, perId) === x);
    return {
      revisar: xs.filter((x) => x.estado === "recibido").sort((a, b) => Q.updated(a).localeCompare(Q.updated(b))),
      aclarar: xs.filter((x) => x.estado === "aclarar"),
      sinRespuesta: xs.filter((x) => x.estado === "pendiente").sort((a, b) => Q.esperaDias(b) - Q.esperaDias(a)),
      reunion: xs.filter((x) => x.estado === "reunion"),
    };
  };
  Q.novedades = () => {
    const out = [];
    S.intercambios.forEach((x) => x.eventos.forEach((e) => { if (e.autor === "familia") out.push({ x, e }); }));
    return out.sort((a, b) => b.e.fecha.localeCompare(a.e.fecha));
  };
  Q.noLeidas = () => Q.novedades().filter((n) => n.e.fecha > S.vistoHasta).length;
  Q.progresoEst = (estId, perId = S.periodo) => {
    const acts = Q.actividades();
    const cs = acts.map((a) => Q.celda(estId, a.id, perId));
    return { total: acts.length, incorporadas: cs.filter((c) => c && c.estado === "incorporado").length, abiertas: cs.filter((c) => c && c.estado !== "incorporado").length, sin: cs.filter((c) => !c).length };
  };
  Q.solEstado = (sol) => {
    const xs = S.intercambios.filter((x) => x.solicitudId === sol.id);
    const k = { pendiente: 0, reunion: 0, recibido: 0, aclarar: 0, incorporado: 0 };
    xs.forEach((x) => k[x.estado]++);
    return { xs, k, total: xs.length, respondidas: xs.length - k.pendiente - k.reunion };
  };
  Q.proximaReunion = () => S.reuniones.filter((r) => r.estado === "programada").sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  Q.familiaPendientes = (estId) => S.intercambios.filter((x) => x.estudianteId === estId && ["pendiente", "reunion", "aclarar"].includes(x.estado) && Q.per(x.periodoId).estado === "abierto");
  Q.familiaEnviadas = (estId) => S.intercambios.filter((x) => x.estudianteId === estId && x.eventos.some((e) => e.autor === "familia" && (e.tipo === "respuesta" || e.tipo === "respuesta-aclaracion"))).sort((a, b) => Q.updated(b).localeCompare(Q.updated(a)));
  Q.familiaMensajes = (estId) => S.intercambios.filter((x) => x.estudianteId === estId && x.devolucion && !x.devolucion.vista).sort((a, b) => b.devolucion.fecha.localeCompare(a.devolucion.fecha));
  Q.mensaje = (sol, est) => sol.mensaje.replaceAll("{familia}", `familia de ${est.nombre.split(" ")[0]}`).replaceAll("{estudiante}", est.nombre.split(" ")[0]);

  /* ---------------------------------------------------------------- acciones */
  const A = (H.act = {});
  const ev = (x, tipo, autor, extra = {}) => { const e = { id: uid("ev"), tipo, autor, fecha: tick(), texto: "", ...extra }; x.eventos.push(e); return e; };

  A.cambiarPeriodo = (id) => { S.periodo = id; emit(); };
  A.marcarVisto = () => { S.vistoHasta = S.clock; emit(); };

  A.crearSolicitud = ({ actividadId, periodoId, estudianteIds, mensaje }) => {
    const sol = { id: uid("sol"), actividadId, periodoId, creada: tick(), mensaje, estudianteIds: [...estudianteIds] };
    S.solicitudes.push(sol);
    estudianteIds.forEach((eid) => {
      const x = { id: uid("int"), solicitudId: sol.id, estudianteId: eid, actividadId, periodoId, estado: "pendiente", valoracion: null, observacion: "", origen: "enlace", eventos: [] };
      ev(x, "solicitud", "docente", { texto: "Solicitud enviada por WhatsApp con enlace." });
      S.intercambios.push(x);
    });
    emit();
    return sol;
  };
  A.recordar = (ids) => {
    ids.forEach((id) => { const x = Q.int(id); if (x && ["pendiente", "aclarar"].includes(x.estado)) ev(x, "recordatorio", "docente", { texto: "Recordatorio enviado por WhatsApp." }); });
    emit();
  };
  A.pedirAclaracion = (id, texto) => { const x = Q.int(id); ev(x, "aclaracion", "docente", { texto }); x.estado = "aclarar"; emit(); };
  A.cancelarAclaracion = (id) => { const x = Q.int(id); ev(x, "nota", "docente", { texto: "Aclaración cancelada. Se mantiene lo recibido." }); x.estado = "recibido"; emit(); };
  A.incorporar = (id, valoracion, observacion, devolucion) => {
    const x = Q.int(id);
    x.estado = "incorporado"; x.valoracion = valoracion; x.observacion = observacion || "";
    const e = ev(x, "incorporado", "docente", { valoracion, texto: observacion || "", devolucion: devolucion || "" });
    if (devolucion) { x.devolucion = { texto: devolucion, fecha: e.fecha, vista: false }; x.gracias = false; }
    emit();
  };
  // Mensaje de vuelta a la familia sobre algo que ya se incorporó
  A.devolver = (id, texto) => {
    const x = Q.int(id);
    const e = ev(x, "devolucion", "docente", { texto });
    x.devolucion = { texto, fecha: e.fecha, vista: false }; x.gracias = false;
    emit();
  };
  // La familia abre el mensaje (no avisa a nadie, solo se marca como leído)
  A.verDevolucion = (id) => { const x = Q.int(id); if (x && x.devolucion && !x.devolucion.vista) { x.devolucion.vista = true; x.devolucion.vistaFecha = S.clock; save(); } };
  A.agradecer = (id) => { const x = Q.int(id); if (x.gracias) return; x.gracias = true; ev(x, "gracias", "familia"); emit(); };
  A.reabrir = (id) => { const x = Q.int(id); x.estado = "recibido"; x.valoracion = null; ev(x, "nota", "docente", { texto: "Valoración retirada para revisarla de nuevo." }); emit(); };
  A.nota = (id, texto) => { const x = Q.int(id); ev(x, "nota", "docente", { texto }); emit(); };

  // Registro de algo que llegó fuera del enlace (reunión, cuaderno, llamada)
  A.registrar = ({ estudianteId, actividadId, periodoId = S.periodo, tipo, estado, texto, reunionId }) => {
    let x = Q.celda(estudianteId, actividadId, periodoId);
    if (!x || x.estado === "incorporado") {
      x = { id: uid("int"), solicitudId: null, estudianteId, actividadId, periodoId, estado: "recibido", valoracion: null, observacion: "", origen: "reunion", eventos: [] };
      S.intercambios.push(x);
    }
    ev(x, "registro", "docente", { texto: texto || "", adjunto: { tipo: "relato", nombre: tipo }, reunionId });
    x.estado = estado === "aclarar" ? "aclarar" : "recibido";
    emit();
    return x;
  };

  // Familia
  A.responder = (id, { texto, adjunto }) => {
    const x = Q.int(id);
    const tipo = x.estado === "aclarar" ? "respuesta-aclaracion" : "respuesta";
    ev(x, tipo, "familia", { texto: texto || "", adjunto: adjunto || null });
    x.estado = "recibido";
    emit();
  };
  A.contarEnReunion = (id) => {
    const x = Q.int(id);
    const r = Q.proximaReunion();
    ev(x, "reunion", "familia", { texto: r ? `Lo contará en la reunión del ${H.fmt.diaMes(r.fecha)}.` : "Lo contará en la próxima reunión." });
    x.estado = "reunion";
    emit();
  };

  // Programa
  A.guardarActividad = (data) => {
    if (data.id) Object.assign(Q.act(data.id), data);
    else S.actividades.push({ ...data, id: uid("act") });
    emit();
  };
  A.archivarActividad = (id) => { Q.act(id).archivada = true; emit(); };
  A.estadoPeriodo = (id, estado) => {
    const p = Q.per(id); p.estado = estado;
    if (estado === "abierto") S.periodo = id;
    emit();
  };
  A.nuevoPeriodo = () => {
    const last = S.periodos[S.periodos.length - 1];
    const [y, m] = last.id.split("-").map(Number);
    const d = new Date(y, m, 1);
    const id = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const nombre = d.toLocaleDateString("es-CL", { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase()).replace(" de ", " ");
    S.periodos.push({ id, nombre, estado: "sin-abrir" });
    emit();
  };

  // Estudiantes
  A.guardarNota = (estId, nota) => { Q.est(estId).nota = nota; emit(); };
  A.agregarEstudiantes = (lista) => {
    const usados = new Set(S.estudiantes.map((e) => e.id));
    lista.filter((x) => x.completo && x.completo.trim()).forEach((x) => S.estudiantes.push(nuevoEst(x.completo, x.apoderado, usados)));
    S.estudiantes.sort((a, b) => a.completo.localeCompare(b.completo, "es"));
    emit();
  };
  A.editarEstudiante = (id, { completo, apoderado }) => {
    const e = Q.est(id), n = nuevoEst(completo, apoderado, new Set());
    Object.assign(e, { nombre: n.nombre, completo: n.completo, iniciales: n.iniciales });
    e.familia.nombre = n.familia.nombre; e.familia.apoderado = n.familia.apoderado;
    emit();
  };
  A.quitarEstudiante = (id) => {
    S.estudiantes = S.estudiantes.filter((e) => e.id !== id);
    S.intercambios = S.intercambios.filter((x) => x.estudianteId !== id);
    S.solicitudes.forEach((s) => { s.estudianteIds = s.estudianteIds.filter((x) => x !== id); });
    emit();
  };
  // Termina la bienvenida: deja la cuenta lista para usar
  A.completarBienvenida = ({ docente, curso, programa, periodo, actividades, estudiantes }) => {
    S.docente = { nombre: docente.split(" ")[0], completo: docente };
    S.curso = { nombre: curso };
    S.programa = { nombre: programa };
    S.periodos = [{ id: periodo.id, nombre: periodo.nombre, estado: "abierto" }];
    S.periodo = periodo.id;
    S.actividades = actividades.map((a) => ({ id: a.id || uid("act"), nombre: a.nombre, indicador: a.indicador, instrucciones: [...(a.instrucciones || [])] }));
    S.estudiantes = [];
    S.onboarded = true;
    A.agregarEstudiantes(estudiantes);
  };

  // Reuniones
  A.guardarReunion = (data) => {
    if (data.id) Object.assign(S.reuniones.find((r) => r.id === data.id), data);
    else S.reuniones.push({ asistentes: [], notas: "", estado: "programada", ...data, id: uid("reu") });
    emit();
  };
  A.asistencia = (reuId, estId) => {
    const r = S.reuniones.find((x) => x.id === reuId);
    r.asistentes = r.asistentes.includes(estId) ? r.asistentes.filter((x) => x !== estId) : [...r.asistentes, estId];
    emit();
  };
  A.cerrarReunion = (reuId, notas) => { const r = S.reuniones.find((x) => x.id === reuId); r.estado = "realizada"; if (notas !== undefined) r.notas = notas; emit(); };

  /* -------------------------------------------------------------- formatos */
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const MESES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  H.fmt = {
    corta: (iso) => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()]}`; },
    hora: (iso) => iso.slice(11, 16),
    cortaHora: (iso) => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()]}, ${iso.slice(11, 16)}`; },
    larga: (iso) => { const d = new Date(iso); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES_L[d.getMonth()]}`; },
    diaMes: (iso) => { const d = new Date(iso); return `${d.getDate()} de ${MESES_L[d.getMonth()]}`; },
    relativa: (iso) => {
      const dias = Math.floor((new Date(S.clock) - new Date(iso)) / 86400000);
      const mins = Math.floor((new Date(S.clock) - new Date(iso)) / 60000);
      if (mins < 2) return "recién";
      if (mins < 60) return `hace ${mins} min`;
      if (dias < 1 && new Date(S.clock).getDate() === new Date(iso).getDate()) return `hoy, ${iso.slice(11, 16)}`;
      if (dias < 2) return `ayer, ${iso.slice(11, 16)}`;
      return `hace ${dias} días`;
    },
  };
})();
