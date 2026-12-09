if (location.search.indexOf("reset=1") !== -1) { localStorage.removeItem("arcocasas_bloqueos"); }
const L = String.fromCharCode(60), R = String.fromCharCode(62);

const CFG = typeof PROYECTO !== "undefined" ? PROYECTO : {
  nombreEmpresa: "Inmobiliaria Arcocasas E.I.R.L.",
  nombreProyecto: "Proyecto: Centenario III",
  logoEmpresa: "logo.png",
  pinAsesor: "2026",
  numeroWhatsapp: "51964910011",
  titularCuenta: "Inmobiliaria Arcocasas S.A.C.",
  cuentaBCP: "BCP Soles: 355-00000000-0-00 | CCI: 00235500000000000000",
  cuentaInterbank: "Interbank Soles: 500-3000000000 | CCI: 00350001300000000000",
  cuentaCajaHuancayo: "Caja Huancayo: 107-002-111000000000",
  numeroYapePlin: "Yape / Plin: 964 910 011 (Inmobiliaria Arcocasas)",
  docPartidaSunarp: "documentos/partida-sunarp.pdf",
  docHabilitacionUrbana: "documentos/habilitacion-urbana.pdf",
  docPlanoPerimetrico: "documentos/plano-perimetrico.pdf",
  docContratoSeparacion: "documentos/contrato-separacion.pdf"
};

let inventarioLotes = {};
let loteActivoId = null;
let sesionAsesor = null;
let seMovioMapa = false;
const esMovil = () => window.innerWidth <= 768;

(function init() {
  document.getElementById("hdr-logo").src = CFG.logoEmpresa;
  document.getElementById("hdr-empresa").innerText = CFG.nombreEmpresa;
  document.getElementById("hdr-proyecto").innerText = CFG.nombreProyecto + " — Asesor";
  const guardado = localStorage.getItem("arcocasas_sesion_asesor");
  if (guardado) {
    try {
      const parsed = JSON.parse(guardado);
      document.getElementById("login-nombre").value = parsed.nombre || "";
      document.getElementById("login-tel").value = parsed.tel || "";
    } catch (e) {}
  }
  if (!document.querySelector("#caja-mapa svg")) iniciarMapaYDatos();
})();

function procesarIngresoAsesor() {
  const nombre = document.getElementById("login-nombre").value.trim();
  const tel = document.getElementById("login-tel").value.replace(/\D/g, "");
  const pinIngresado = document.getElementById("login-pin").value.trim();

  if (nombre.length < 3) return alert("Por favor, ingresa tu nombre completo.");
  if (tel.length < 9) return alert("Ingresa tu número de WhatsApp válido (9 dígitos).");

  const pinPersonalGuardado = localStorage.getItem("arcocasas_pin_" + tel);
  const pinInicial = String(CFG.pinAsesor || "2026");

  if (!pinPersonalGuardado) {
    if (pinIngresado !== pinInicial) return alert("PIN incorrecto. Usa el PIN inicial: " + pinInicial);
    sesionAsesor = { nombre, tel };
    cerrarModal("modal-login");
    abrirModal("modal-cambio-pin");
  } else {
    if (pinIngresado !== pinPersonalGuardado) return alert("PIN personal incorrecto.");
    sesionAsesor = { nombre, tel };
    localStorage.setItem("arcocasas_sesion_asesor", JSON.stringify(sesionAsesor));
    cerrarModal("modal-login");
    activarSesionEnUI();
  }
}

function procesarCambioPin() {
  const p1 = document.getElementById("nuevo-pin-1").value.trim();
  const p2 = document.getElementById("nuevo-pin-2").value.trim();
  const pinInicial = String(CFG.pinAsesor || "2026");

  if (p1.length < 4) return alert("El nuevo PIN debe tener al menos 4 dígitos.");
  if (p1 === pinInicial) return alert("Elige un PIN diferente a " + pinInicial);
  if (p1 !== p2) return alert("Los PIN ingresados no coinciden.");

  localStorage.setItem("arcocasas_pin_" + sesionAsesor.tel, p1);
  localStorage.setItem("arcocasas_sesion_asesor", JSON.stringify(sesionAsesor));
  cerrarModal("modal-cambio-pin");
  activarSesionEnUI();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    if (document.getElementById("modal-login").style.display === "flex") procesarIngresoAsesor();
    else if (document.getElementById("modal-cambio-pin").style.display === "flex") procesarCambioPin();
  }
});

function activarSesionEnUI() {
  document.getElementById("hdr-proyecto").innerText = CFG.nombreProyecto + " — Asesor: " + sesionAsesor.nombre;
  const baseUrl = window.location.href.split("?")[0].replace("asesor.html", "index.html");
  const telCompleto = sesionAsesor.tel.startsWith("51") ? sesionAsesor.tel : "51" + sesionAsesor.tel;
  const linkPersonal = `${baseUrl}?asesor=${encodeURIComponent(sesionAsesor.nombre)}&tel=${telCompleto}`;

  document.getElementById("btn-vista-cliente").href = linkPersonal;
  document.getElementById("btn-mi-enlace").onclick = () => {
    navigator.clipboard.writeText(linkPersonal).then(() => {
      alert("✅ Enlace personalizado copiado:\n\n" + linkPersonal);
    }).catch(() => prompt("Copia tu enlace:", linkPersonal));
  };
  if (!document.querySelector("#caja-mapa svg")) iniciarMapaYDatos();
}

async function iniciarMapaYDatos() {
  try {
    const res = await fetch("plano.svg?v=" + Date.now());
    let svgText = (await res.text()).replace(/<\?xml.*?\?>/g, "").trim();
    const caja = document.getElementById("caja-mapa");
    caja.innerHTML = svgText;
    const svgEl = caja.querySelector("svg");
    if (svgEl) {
      if (!svgEl.getAttribute("viewBox")) {
        svgEl.setAttribute("viewBox", "0 0 " + (parseFloat(svgEl.getAttribute("width")) || 800) + " " + (parseFloat(svgEl.getAttribute("height")) || 600));
      }
      svgEl.removeAttribute("width");
      svgEl.removeAttribute("height");
      svgEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svgEl.style.width = "100%";
      svgEl.style.height = "100%";
    }
  } catch (e) { console.error("Error SVG:", e); }

  cargarDatosInventario();
  configurarPanZoom();
  configurarEventosCotizador();
}

function aplicarCalibracionAsesor() {
  const est = (CFG && CFG.estilos) || {};
  const caja = document.getElementById("caja-mapa");
  const lienzo = document.getElementById("lienzo-rigido");
  const imgPc = document.querySelector(".img-pc");
  const imgMov = document.querySelector(".img-movil");
  if (!caja) return;
  if (esMovil()) {
    if (lienzo) { lienzo.style.width = "800px"; lienzo.style.height = "1200px"; }
    if (imgPc) imgPc.style.display = "none";
    if (imgMov) { imgMov.style.display = "block"; imgMov.src = est.archivoTerrenoMovil || "terreno-movil.jpg"; }
    caja.style.transform = est.calibracionMovil || "translate(-90px, 22px) rotate(17.5deg) scale(0.96)";
  } else {
    if (lienzo) { lienzo.style.width = "1376px"; lienzo.style.height = "768px"; }
    if (imgPc) { imgPc.style.display = "block"; imgPc.src = est.archivoTerrenoPc || "terreno.jpg"; }
    if (imgMov) imgMov.style.display = "none";
    caja.style.transform = est.calibracionPc || "translate(-506px, 135px) rotate(17.5deg) scale(0.48)";
  }
}

function sincronizarListaLotes(lista) {
  if (!Array.isArray(lista)) lista = Object.values(lista || {});
  const blq = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
  inventarioLotes = {};
  lista.forEach(function(it) {
    if (!it || !it.id) return;
    const precioNum = Number(it.precio) || 0;
    let est = String(it.estado || "DISPONIBLE").toUpperCase();
    if (blq[it.id] && est === "DISPONIBLE") est = "SEPARADO";
    inventarioLotes[it.id] = {
      id: it.id,
      manzana: it.manzana || "",
      lote: String(it.lote || it.id),
      area: it.area || "-",
      precioNum: precioNum,
      precioTexto: precioNum > 0 ? "S/ " + precioNum.toLocaleString("es-PE") : "Disponible",
      estado: est,
      medidas: it.medidas || "Consultar"
    };
  });
  pintarLotesEnPlano();
  actualizarSelectLotesDisponibles();
}

async function cargarDatosInventario() {
  aplicarCalibracionAsesor();
  const slug = (typeof PROYECTOS !== "undefined" ? Object.keys(PROYECTOS)[0] : "proyecto-principal");
  const ex = localStorage.getItem("arcocasas_excel_" + slug);
  const base = ex ? JSON.parse(ex) : (Array.isArray(CFG.inventarioLotes) ? CFG.inventarioLotes : []);
  sincronizarListaLotes(base);

  if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
    const nube = await NubeInmobiliaria.leerDatos("lotes");
    if (nube) sincronizarListaLotes(nube);
    NubeInmobiliaria.escucharTiempoReal("lotes", sincronizarListaLotes);
  }
}

function pintarLotesEnPlano() {
  let cDisp = 0, cSep = 0, cVend = 0;
  Object.values(inventarioLotes).forEach(item => {
    if (item.estado === "DISPONIBLE") cDisp++;
    else if (item.estado === "SEPARADO") cSep++;
    else cVend++;

    const el = document.getElementById(item.id);
    if (!el) return;
    el.classList.add("lote");
    el.classList.remove("disp", "sep", "vend");
    if (item.estado === "DISPONIBLE") el.classList.add("disp");
    else if (item.estado === "SEPARADO") el.classList.add("sep");
    else el.classList.add("vend");

    el.onmouseenter = () => { if (!esMovil() && item.estado === "DISPONIBLE") abrirCotizadorParaLote(item.id); };
    el.onclick = (e) => {
      e.stopPropagation();
      if (seMovioMapa) return;
      if (item.estado === "DISPONIBLE") abrirCotizadorParaLote(item.id);
      else alert(`El Lote ${item.lote} está ${item.estado}.`);
    };
  });
  document.getElementById("cnt-disp").innerText = cDisp;
  document.getElementById("cnt-sep").innerText = cSep;
  document.getElementById("cnt-vend").innerText = cVend;
}

function configurarPanZoom() {
  const area = document.getElementById("panzoom-area");
  const visor = document.getElementById("visor");
  const lienzo = document.getElementById("lienzo-rigido");
  let escala = 1, posX = 0, posY = 0, arrastrando = false, inicioX = 0, inicioY = 0, evCache = [], prevDiff = -1;

  function calcularEscalaBase() {
    const bW = lienzo ? lienzo.offsetWidth : (esMovil() ? 800 : 1600);
    const bH = lienzo ? lienzo.offsetHeight : (esMovil() ? 1200 : 1000);
    return +Math.max(visor.clientWidth / bW, visor.clientHeight / bH).toFixed(4);
  }
  escala = calcularEscalaBase();

  function aplicarZoom() {
    const minEsc = calcularEscalaBase();
    escala = Math.max(minEsc, Math.min(6, escala));
    const bW = lienzo ? lienzo.offsetWidth : (esMovil() ? 800 : 1600);
    const bH = lienzo ? lienzo.offsetHeight : (esMovil() ? 1200 : 1000);
    const maxX = Math.max(0, (bW * escala - visor.clientWidth) / 2);
    const maxY = Math.max(0, (bH * escala - visor.clientHeight) / 2);
    posX = Math.max(-maxX, Math.min(maxX, posX));
    posY = Math.max(-maxY, Math.min(maxY, posY));
    area.style.transform = `translate(${posX}px, ${posY}px) scale(${escala})`;
  }
  aplicarZoom();

  document.getElementById("zoom-in").onclick = () => { escala = +(escala * 1.3).toFixed(3); aplicarZoom(); };
  document.getElementById("zoom-out").onclick = () => { escala = +(escala / 1.3).toFixed(3); aplicarZoom(); };
  document.getElementById("zoom-reset").onclick = () => { escala = calcularEscalaBase(); posX = 0; posY = 0; aplicarZoom(); };

  visor.addEventListener("wheel", (e) => { e.preventDefault(); escala = +(escala * (e.deltaY < 0 ? 1.15 : 0.87)).toFixed(3); aplicarZoom(); }, { passive: false });
visor.addEventListener("pointerdown", (e) => {
if (e.target.closest("#panel-excel") || e.target.closest(".controles-zoom")) return;
evCache.push(e);
if (evCache.length === 1) { arrastrando = true; seMovioMapa = false; inicioX = e.clientX - posX; inicioY = e.clientY - posY; }
});
visor.addEventListener("pointermove", (e) => {
const idx = evCache.findIndex(ev => ev.pointerId === e.pointerId);
if (idx !== -1) evCache[idx] = e;
if (evCache.length === 2) {
arrastrando = false;
const curDiff = Math.hypot(evCache[0].clientX - evCache[1].clientX, evCache[0].clientY - evCache[1].clientY);
if (prevDiff > 0) { escala = +(escala * (curDiff / prevDiff)).toFixed(3); aplicarZoom(); }
prevDiff = curDiff;
} else if (arrastrando && evCache.length === 1) {
if (Math.abs(e.clientX - inicioX - posX) > 4 || Math.abs(e.clientY - inicioY - posY) > 4) seMovioMapa = true;
posX = e.clientX - inicioX; posY = e.clientY - inicioY; aplicarZoom();
}
});
function soltarPuntero(e) {
evCache = evCache.filter(ev => ev.pointerId !== e.pointerId);
if (evCache.length < 2) prevDiff = -1;
if (evCache.length === 0) { arrastrando = false; setTimeout(() => { seMovioMapa = false; }, 60); }
}
visor.addEventListener("pointerup", soltarPuntero);
visor.addEventListener("pointercancel", soltarPuntero);
}
function actualizarSelectLotesDisponibles() {
  const select = document.getElementById("xl-select-lote");
  select.innerHTML = "";
  Object.values(inventarioLotes).filter(function(l) { return l.estado === "DISPONIBLE"; }).forEach(function(l) {
    const opt = document.createElement("option");
    opt.value = l.id;
    opt.textContent = "Lote " + l.lote + " (" + l.area + " — " + l.precioTexto + ")";
    select.appendChild(opt);
  });
}

function abrirCotizadorParaLote(id) {
  const lote = inventarioLotes[id];
  if (!lote) return;
  loteActivoId = id;
  document.getElementById("xl-select-lote").value = id;
  document.getElementById("xl-area-med").innerText = lote.area + " | " + lote.medidas;
  document.getElementById("xl-precio-lista").innerText = formatSoles(lote.precioNum);
  document.getElementById("panel-excel").style.display = "block";
  recalcularExcel();
}

function recalcularExcel() {
  if (!loteActivoId || !inventarioLotes[loteActivoId]) return;
  const lote = inventarioLotes[loteActivoId];
  const descuento = Math.max(0, parseFloat(document.getElementById("xl-descuento").value) || 0);
  const precioFinal = Math.max(0, lote.precioNum - descuento);
  const inicial = Math.max(0, parseFloat(document.getElementById("xl-inicial").value) || 0);
  const saldo = Math.max(0, precioFinal - inicial);
  const meses = Math.max(1, parseInt(document.getElementById("xl-cuotas").value) || 1);
  const cuotaMensual = saldo / meses;

  document.getElementById("xl-precio-final").innerText = formatSoles(precioFinal);
  document.getElementById("xl-saldo").innerText = formatSoles(saldo);
  document.getElementById("xl-cuota-mensual").innerText = formatSoles(cuotaMensual);
  document.getElementById("xl-cuota-letras").innerText = "SON: " + numeroALetrasSoles(cuotaMensual);
}

function configurarEventosCotizador() {
  document.getElementById("cerrar-excel").onclick = function() { document.getElementById("panel-excel").style.display = "none"; };
  document.getElementById("xl-select-lote").onchange = function(e) { abrirCotizadorParaLote(e.target.value); };
  ["xl-descuento", "xl-separacion", "xl-inicial", "xl-cuotas"].forEach(function(id) {
    document.getElementById(id).addEventListener("input", recalcularExcel);
  });

  document.getElementById("btn-xl-postores").onclick = function() {
    document.getElementById("postor-lote-lbl").innerText = "Todos los Lotes";
    renderizarListaPostores();
    abrirModal("modal-postores");
  };

  document.getElementById("btn-registrar-postor").onclick = function() {
    const nombreCli = document.getElementById("xl-cliente-nombre").value.trim() || "Cliente sin nombre";
    const telCli = document.getElementById("xl-cliente-tel").value.trim() || "Sin WhatsApp";
    const lote = inventarioLotes[loteActivoId];
    const ahora = new Date();
    const dia = ahora.toLocaleDateString("es-PE");
    const hora = ahora.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    const key = "arcocasas_postores_general";
    const lista = JSON.parse(localStorage.getItem(key) || "[]");
    lista.unshift({ dia: dia, hora: hora, cliente: nombreCli, telefono: telCli, lote: lote ? lote.lote : "-", asesor: sesionAsesor.nombre });
    localStorage.setItem(key, JSON.stringify(lista));
    renderizarListaPostores();
  };

  document.getElementById("btn-descargar-csv").onclick = function() {
    const lista = obtenerTodosLosPostores();
    if (lista.length === 0) return alert("Sin postores registrados.");
    const LF = String.fromCharCode(10);
    let csv = "Dia,Hora,Nombre,WhatsApp,Lote,Asesor" + LF;
    lista.forEach(function(p) {
      csv += "\"" + p.dia + "\",\"" + p.hora + "\",\"" + p.cliente + "\",\"" + p.telefono + "\",\"" + p.lote + "\",\"" + p.asesor + "\"" + LF;
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "Postores_General_CentenarioIII.csv";
    a.click();
    const resumen = lista.map(function(p, i) {
      return (i + 1) + ". [" + p.dia + " " + p.hora + "] " + p.cliente + " | WSP: " + p.telefono + " | Lote " + p.lote;
    }).join(LF);
    abrirWhatsapp(sesionAsesor.tel, "📋 *REPORTE GENERAL DE POSTORES*" + LF + "Proyecto: " + CFG.nombreProyecto + LF + "Asesor: " + sesionAsesor.nombre + LF + LF + resumen);
  };

  document.getElementById("btn-xl-proforma").onclick = () => {
    const lote = inventarioLotes[loteActivoId];
    const cliente = document.getElementById("xl-cliente-nombre").value.trim() || "Estimado(a) Cliente";
    const telCli = document.getElementById("xl-cliente-tel").value.trim();
    const pLista = formatSoles(lote.precioNum);
    const desc = formatSoles(parseFloat(document.getElementById("xl-descuento").value) || 0);
    const pFinal = document.getElementById("xl-precio-final").innerText;
    const sep = formatSoles(parseFloat(document.getElementById("xl-separacion").value) || 0);
    const ini = formatSoles(parseFloat(document.getElementById("xl-inicial").value) || 0);
    const meses = document.getElementById("xl-cuotas").value;
    const cuota = document.getElementById("xl-cuota-mensual").innerText;
    const letras = document.getElementById("xl-cuota-letras").innerText;

    document.getElementById("contenido-proforma").innerHTML = [
      L + "strong" + R + CFG.nombreEmpresa + L + "/strong" + R + L + "br" + R,
      L + "em" + R + CFG.nombreProyecto + " — Concepción, Junín" + L + "/em" + R + L + "br" + R + L + "br" + R,
      L + "strong" + R + "PROFORMA DE SEPARACIÓN DE LOTE" + L + "/strong" + R + L + "br" + R,
      L + "strong" + R + "Fecha:" + L + "/strong" + R + " " + new Date().toLocaleDateString("es-PE") + L + "br" + R,
      L + "strong" + R + "Cliente:" + L + "/strong" + R + " " + cliente + L + "br" + R,
      L + "strong" + R + "Asesor:" + L + "/strong" + R + " " + sesionAsesor.nombre + " (" + sesionAsesor.tel + ")" + L + "hr" + R,
      L + "strong" + R + "Lote:" + L + "/strong" + R + " " + lote.lote + " | " + L + "strong" + R + "Área:" + L + "/strong" + R + " " + lote.area + L + "br" + R,
      L + "strong" + R + "Medidas:" + L + "/strong" + R + " " + lote.medidas + L + "br" + R,
      L + "strong" + R + "Precio Lista:" + L + "/strong" + R + " " + pLista + " | " + L + "strong" + R + "Descuento:" + L + "/strong" + R + " -" + desc + L + "br" + R,
      L + "strong" + R + "Precio Final:" + L + "/strong" + R + " " + pFinal + L + "br" + R,
      L + "strong" + R + "Separación:" + L + "/strong" + R + " " + sep + " | " + L + "strong" + R + "Inicial:" + L + "/strong" + R + " " + ini + L + "br" + R,
      L + "strong" + R + "Plan:" + L + "/strong" + R + " " + meses + " cuotas de " + L + "strong" + R + cuota + L + "/strong" + R + " (" + letras + ")" + L + "hr" + R,
      L + "strong" + R + "Cuentas (" + CFG.titularCuenta + "):" + L + "/strong" + R + L + "br" + R + "• " + CFG.cuentaBCP + L + "br" + R + "• " + CFG.cuentaInterbank + L + "br" + R + "• " + CFG.cuentaCajaHuancayo + L + "br" + R + "• " + CFG.numeroYapePlin
    ].join("");
    abrirModal("modal-proforma");

    const telLimpio = telCli.replace(/[^0-9]/g, "");
    const destino = telLimpio.length >= 9 ? telLimpio : sesionAsesor.tel;
    const textoWsp = [
      "*PROFORMA — " + CFG.nombreEmpresa.toUpperCase() + "*",
      "📍 *" + CFG.nombreProyecto + "*",
      "👤 *Cliente:* " + cliente,
      "🏡 *Lote " + lote.lote + "* (" + lote.area + ")",
      "💰 *Precio Final:* " + pFinal,
      "🔒 *Separación:* " + sep + " | *Inicial:* " + ini,
      "📅 *Plan:* " + meses + " cuotas de *" + cuota + "* (" + letras + ")",
      "🏦 *Cuentas:* " + CFG.cuentaBCP + " | " + CFG.numeroYapePlin,
      "Asesor: *" + sesionAsesor.nombre + "*"
    ].join(String.fromCharCode(10));
    document.getElementById("btn-enviar-proforma-wsp").href = construirUrlWhatsapp(destino, textoWsp);
  };

  document.getElementById("btn-xl-docs").onclick = () => {
    const telCli = document.getElementById("xl-cliente-tel").value.trim();
    document.getElementById("docs-cliente-lbl").innerText = telCli || "Ingresa teléfono en hoja";
    const base = window.location.href.substring(0, window.location.href.lastIndexOf("/") + 1);
    const docs = [
      { nombre: "📜 Partida Registral SUNARP", url: base + CFG.docPartidaSunarp },
      { nombre: "🏘️ Habilitación Urbana", url: base + CFG.docHabilitacionUrbana },
      { nombre: "📐 Plano Perimétrico", url: base + CFG.docPlanoPerimetrico },
      { nombre: "📝 Contrato de Separación", url: base + CFG.docContratoSeparacion }
    ];
    const cont = document.getElementById("lista-docs-legales");
    cont.innerHTML = "";
    docs.forEach(d => {
      const div = document.createElement("div");
      div.className = "doc-item";
      const sp = document.createElement("span");
      sp.innerText = d.nombre;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-enviar-doc";
      btn.innerText = "📲 Enviar";
      btn.onclick = () => {
        const destino = telCli.length >= 9 ? telCli : sesionAsesor.tel;
        abrirWhatsapp(destino, `Documento oficial *${CFG.nombreEmpresa}* (${CFG.nombreProyecto}):\n*${d.nombre}*\n🔗 ${d.url}`);
      };
      div.appendChild(sp);
      div.appendChild(btn);
      cont.appendChild(div);
    });
    abrirModal("modal-docs");
  };

  document.getElementById("btn-xl-bloquear").onclick = async () => {
    const lote = inventarioLotes[loteActivoId];
    const cliente = document.getElementById("xl-cliente-nombre").value.trim() || "Cliente en proceso";
    const separacion = formatSoles(parseFloat(document.getElementById("xl-separacion").value) || 500);
    if (!confirm(`¿Confirmas BLOQUEAR el Lote ${lote.lote} como SEPARADO para ${cliente}?`)) return;
    const bloqueos = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
    bloqueos[lote.id] = true;
    localStorage.setItem("arcocasas_bloqueos", JSON.stringify(bloqueos));
    inventarioLotes[lote.id].estado = "SEPARADO";
    if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
      await NubeInmobiliaria.actualizarNodo("lotes/" + lote.id, {
        id: lote.id,
        manzana: lote.manzana || "A",
        lote: lote.lote,
        area: lote.area,
        precio: lote.precioNum,
        estado: "Separado",
        medidas: lote.medidas
      });
    }
    pintarLotesEnPlano();
    actualizarSelectLotesDisponibles();
    document.getElementById("panel-excel").style.display = "none";
    abrirWhatsapp(CFG.numeroWhatsapp, `🚨 *BLOQUEO DE LOTE — SEPARADO*\nProyecto: *${CFG.nombreProyecto}*\n🏡 *Lote:* ${lote.lote} (${lote.area})\n👤 *Cliente:* ${cliente}\n💵 *Separación:* ${separacion}\n🧑‍💼 *Asesor:* ${sesionAsesor.nombre} (${sesionAsesor.tel})`);
  };
}

function obtenerTodosLosPostores() {
  const general = JSON.parse(localStorage.getItem("arcocasas_postores_general") || "[]");
  const combinados = general.slice();
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("arcocasas_postores_") && k !== "arcocasas_postores_general") {
      const arr = JSON.parse(localStorage.getItem(k) || "[]");
      arr.forEach(function(item) {
        const partes = String(item.fecha || "").split(",");
        combinados.push({
          dia: (partes[0] || "-").trim(),
          hora: (partes[1] || "-").trim(),
          cliente: item.cliente || "Sin nombre",
          telefono: item.telefono || "Sin WhatsApp",
          lote: item.lote || "-",
          asesor: item.asesor || ""
        });
      });
    }
  }
  return combinados;
}

function renderizarListaPostores() {
  const lista = obtenerTodosLosPostores();
  const cont = document.getElementById("contenedor-lista-postores");
  cont.innerHTML = "";
  if (lista.length === 0) {
    cont.innerText = "Sin postores registrados aún.";
    cont.style.padding = "12px";
    return;
  }
  lista.forEach(function(p, idx) {
    const telNum = String(p.telefono || "").replace(/[^0-9]/g, "");
    const tieneTel = telNum.length >= 8;
    const el = document.createElement(tieneTel ? "a" : "div");
    el.className = "item-postor";
    el.style.display = "block";
    el.style.textDecoration = "none";
    el.style.color = "#0f172a";
    el.innerText = (idx + 1) + ". 📅 " + p.dia + " ⏰ " + p.hora + " | 👤 " + p.cliente + " | 📲 " + p.telefono + " | 🏡 Lote " + p.lote + (tieneTel ? "  💬" : "");
    if (tieneTel) {
      const saludo = "Hola " + p.cliente + ", te saluda " + (sesionAsesor ? sesionAsesor.nombre : "tu asesor") + " de " + CFG.nombreEmpresa + " sobre tu interés en el Lote " + p.lote + " (" + CFG.nombreProyecto + ").";
      el.href = construirUrlWhatsapp(telNum, saludo);
      el.target = "_self";
      el.style.cursor = "pointer";
      el.onmouseenter = function() { el.style.background = "#f0fdf4"; };
      el.onmouseleave = function() { el.style.background = "#ffffff"; };
    }
    cont.appendChild(el);
  });
}

function formatSoles(num) { return "S/ " + Number(num || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

function construirUrlWhatsapp(telefono, texto) {
  const limpio = String(telefono || "").replace(/[^0-9]/g, "");
  const telFinal = limpio.startsWith("51") ? limpio : "51" + limpio;
  return ["https://", "api.", "whatsapp.", "com/send?phone="].join("") + telFinal + "&text=" + encodeURIComponent(texto);
}
function abrirWhatsapp(telefono, texto) {
  const url = construirUrlWhatsapp(telefono, texto);
  const win = window.location.assign(url);
  if (!win || win.closed || typeof win.closed === "undefined") {
    window.location.href = url;
  }
}

function abrirModal(id) { document.getElementById(id).style.display = "flex"; }
function cerrarModal(id) { document.getElementById(id).style.display = "none"; }

function numeroALetrasSoles(numero) {
  const entero = Math.floor(numero);
  const centavosStr = String(Math.round((numero - entero) * 100)).padStart(2, "0");
  if (entero === 0) return `CERO CON ${centavosStr}/100 SOLES`;
  const unidades = ["", "UN", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE"];
  const decenas = ["", "DIEZ", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
  const especiales = { 11: "ONCE", 12: "DOCE", 13: "TRECE", 14: "CATORCE", 15: "QUINCE", 16: "DIECISEIS", 17: "DIECISIETE", 18: "DIECIOCHO", 19: "DIECINUEVE", 21: "VEINTIUN", 22: "VEINTIDOS", 23: "VEINTITRES", 24: "VEINTICUATRO", 25: "VEINTICINCO", 26: "VEINTISEIS", 27: "VEINTISIETE", 28: "VEINTIOCHO", 29: "VEINTINUEVE" };
  const centenas = ["", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS", "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"];
  function grupo(n) {
    if (n === 0) return ""; if (n === 100) return "CIEN";
    let s = ""; const c = Math.floor(n / 100), r = n % 100;
    if (c > 0) s += centenas[c] + " ";
    if (r > 0) {
      if (especiales[r]) s += especiales[r];
      else if (r < 10) s += unidades[r];
      else { const d = Math.floor(r / 10), u = r % 10; s += decenas[d] + (u > 0 ? " Y " + unidades[u] : ""); }
    }
    return s.trim();
  }
  let res = ""; const miles = Math.floor(entero / 1000), resto = entero % 1000;
if (miles > 0) res += (miles === 1 ? "MIL" : grupo(miles) + " MIL") + " ";
if (resto > 0) res += grupo(resto);
  return res.trim() + " CON " + centavosStr + "/100 SOLES";
}
