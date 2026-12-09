function formatSoles(num) {
  return "S/ " + Number(num || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function construirUrlWspGerencia(telefono, texto) {
  const limpio = String(telefono || "").replace(/[^0-9]/g, "");
  const telFinal = limpio.startsWith("51") ? limpio : "51" + limpio;
  return ["https://", "api.", "whatsapp.", "com/send?phone="].join("") + telFinal + "&text=" + encodeURIComponent(texto);
}

const BASE_CFG = typeof PROYECTO !== "undefined" ? PROYECTO : {
  nombreEmpresa: "Inmobiliaria Arcocasas E.I.R.L.",
  nombreProyecto: "Proyecto: Centenario III",
  logoEmpresa: "logo.png",
  pinGerente: "202699",
  numeroWhatsapp: "51964910011",
  titularCuenta: "Inmobiliaria Arcocasas S.A.C.",
  cuentaBCP: "BCP Soles: 355-00000000-0-00 | CCI: 00235500000000000000",
  cuentaInterbank: "Interbank Soles: 500-3000000000 | CCI: 00350001300000000000",
  cuentaCajaHuancayo: "Caja Huancayo: 107-002-111000000000",
  numeroYapePlin: "Yape / Plin: 964 910 011 (Inmobiliaria Arcocasas)",
  enlaceGoogleSheets: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSgYeFND-Bc2vo01j4Dlxgxt5ffh160h9UCuiK9-YUYKzLltuFJn86uE4FJlCCZQCCZNhNQI_afPObj/pub?gid=0&single=true&output=csv"
};
const CATALOGO_PROYECTOS = typeof PROYECTOS !== "undefined" ? PROYECTOS : { "centenario-3": BASE_CFG };
let proyectoActualId = new URLSearchParams(window.location.search).get("proyecto") || Object.keys(CATALOGO_PROYECTOS)[0];
let CFG = CATALOGO_PROYECTOS[proyectoActualId] || BASE_CFG;
let inventarioGer = {};

function keyStorage(sufijo) { return "arcocasas_" + proyectoActualId + "_" + sufijo; }

(function initGerencia() {
  document.getElementById("login-logo").src = CFG.logoEmpresa || "logo.png";
  document.getElementById("login-sub").innerText = CFG.nombreEmpresa;
  document.getElementById("hdr-logo").src = CFG.logoEmpresa || "logo.png";
  document.getElementById("hdr-empresa").innerText = CFG.nombreEmpresa;
  document.getElementById("hdr-proyecto").innerText = CFG.nombreProyecto + " — Gerencia General";
  const hoy = new Date();
  document.getElementById("lbl-fecha-hoy").innerText = "📅 Hoy: " + hoy.toLocaleDateString("es-PE", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const btnSheets = document.getElementById("btn-abrir-sheets"); if (btnSheets) btnSheets.style.display = "none";
  const sel = document.getElementById("select-proyecto");
  sel.innerHTML = "";
  Object.keys(CATALOGO_PROYECTOS).forEach(function(pid) {
    const opt = document.createElement("option");
    opt.value = pid;
    opt.textContent = CATALOGO_PROYECTOS[pid].nombreProyecto || pid;
    if (pid === proyectoActualId) opt.selected = true;
    sel.appendChild(opt);
  });
  sel.onchange = function(e) {
    proyectoActualId = e.target.value;
    CFG = CATALOGO_PROYECTOS[proyectoActualId] || BASE_CFG;
    document.getElementById("hdr-proyecto").innerText = CFG.nombreProyecto + " — Gerencia General";
    cargarTodoGerencia();
  };
  if (sessionStorage.getItem("arcocasas_gerente_ok") === "1") {
    document.getElementById("modal-login-gerente").style.display = "none";
    cargarTodoGerencia();
  }
})();

document.getElementById("ger-pin-input").addEventListener("keydown", function(e) { if (e.key === "Enter") ingresarGerencia(); });

function ingresarGerencia() {
  const pinIngresado = document.getElementById("ger-pin-input").value.trim();
  const pinValido = String(CFG.pinGerente || "202699");
  if (pinIngresado !== pinValido) return alert("PIN de Gerencia incorrecto.");
  sessionStorage.setItem("arcocasas_gerente_ok", "1");
  document.getElementById("modal-login-gerente").style.display = "none";
  cargarTodoGerencia();
}

function cerrarSesionGerente() { sessionStorage.removeItem("arcocasas_gerente_ok"); location.reload(); }

function cambiarTab(nombre, btn) {
  document.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("activo"); });
  document.querySelectorAll(".panel-sec").forEach(function(p) { p.classList.remove("activo"); });
  btn.classList.add("activo");
  document.getElementById("tab-" + nombre).classList.add("activo");
}

async function sincronizarAhora() {
  const btn = document.getElementById("btn-sincronizar");
  if (btn) btn.innerText = "⏳ Sincronizando...";
  
  await cargarInventarioGerencia(true);
  if (btn) {
    btn.innerText = "✅ Sincronizado";
    setTimeout(function() { btn.innerText = "🔄 Sincronizar"; }, 2500);
  }
}

function cargarTodoGerencia() {
   cargarInventarioGerencia(true);
  llenarSelectorPostoresCobranza();
  renderizarCobranzas();
  renderizarPostoresGerencia();
  renderizarEquipoGerencia();
}

async function cargarInventarioGerencia(forzarRed) {
  const excelLocal = localStorage.getItem("arcocasas_excel_" + proyectoActualId);
  if (excelLocal) {
    try {
      const arr = JSON.parse(excelLocal);
      const bloqueadosLocales = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
      inventarioGer = {};
      arr.forEach(function(it) {
        const bloqueoLocal = Boolean(bloqueadosLocales[it.id]);
        let est = String(it.estado || "DISPONIBLE").toUpperCase();
        if (bloqueoLocal) est = "SEPARADO";
        inventarioGer[it.id] = {
          id: it.id, lote: it.lote, area: it.area,
          precioNum: Number(it.precio) || 0,
          estado: est, bloqueoLocal: bloqueoLocal,
          medidas: it.medidas || "Consultar"
        };
      });
      actualizarKPIs();
    } catch(e) {}
  }
  if (Array.isArray(CFG.inventarioLotes) && CFG.inventarioLotes.length > 0) {
    const bloqueadosLocales = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
    inventarioGer = {};
    CFG.inventarioLotes.forEach(function(it) {
      const bloqueoLocal = Boolean(bloqueadosLocales[it.id]);
      let est = String(it.estado || "DISPONIBLE").toUpperCase();
      if (bloqueoLocal) est = "SEPARADO";
      inventarioGer[it.id] = {
        id: it.id, lote: it.lote, area: it.area,
        precioNum: Number(it.precio) || 0,
        estado: est, bloqueoLocal: bloqueoLocal,
        medidas: it.medidas || "Consultar"
      };
    });
    actualizarKPIs();
  }
  if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
    NubeInmobiliaria.leerDatos("lotes").then(function(nube) {
      if (nube) aplicarInventarioNubeGer(nube);
    });
    NubeInmobiliaria.escucharTiempoReal("lotes", aplicarInventarioNubeGer);
    NubeInmobiliaria.leerDatos("cobranzas").then(function(cobNube) {
      if (Array.isArray(cobNube) && cobNube.length > 0) {
        localStorage.setItem(keyStorage("cobranzas"), JSON.stringify(cobNube));
        if (typeof renderizarCobranzas === "function") renderizarCobranzas();
      }
    });
  }
}

function aplicarInventarioNubeGer(nube) {
  const lista = Array.isArray(nube) ? nube : Object.values(nube || {});
  const bloqueadosLocales = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
  inventarioGer = {};
  lista.forEach(function(it) {
    if (!it || !it.id) return;
    let est = String(it.estado || "DISPONIBLE").toUpperCase();
    if (bloqueadosLocales[it.id] && est === "DISPONIBLE") est = "SEPARADO";
    inventarioGer[it.id] = {
      id: it.id,
      manzana: it.manzana || "",
      lote: it.lote || it.id,
      area: it.area || "-",
      precioNum: Number(it.precio) || 0,
      estado: est,
      bloqueoLocal: est === "SEPARADO",
      medidas: it.medidas || "Consultar"
    };
  });
  actualizarKPIs();
}

function actualizarKPIs() {
  const lista = Object.values(inventarioGer);
  let cDisp = 0, cSep = 0, cVend = 0, mDisp = 0, mSep = 0, mVend = 0;
  lista.forEach(function(item) {
    if (item.estado === "DISPONIBLE") { cDisp++; mDisp += item.precioNum; }
    else if (item.estado === "SEPARADO") { cSep++; mSep += item.precioNum; }
    else { cVend++; mVend += item.precioNum; }
  });
  const total = lista.length || 1;
  document.getElementById("kpi-disp-cnt").innerText = cDisp + " lotes";
  document.getElementById("kpi-disp-monto").innerText = formatSoles(mDisp) + " por colocar";
  document.getElementById("kpi-sep-cnt").innerText = cSep + " lotes";
  document.getElementById("kpi-sep-monto").innerText = formatSoles(mSep) + " en reserva";
  document.getElementById("kpi-vend-cnt").innerText = cVend + " lotes";
  document.getElementById("kpi-vend-monto").innerText = formatSoles(mVend) + " colocados";
  document.getElementById("kpi-avance-pct").innerText = Math.round(((cVend + cSep) / total) * 100) + "%";
  document.getElementById("bar-vend").style.width = ((cVend / total) * 100) + "%";
  document.getElementById("bar-sep").style.width = ((cSep / total) * 100) + "%";
  document.getElementById("bar-disp").style.width = ((cDisp / total) * 100) + "%";
  renderizarInventario();
}

function crearCelda(texto, negrita, color) {
  const td = document.createElement("td");
  if (negrita) {
    const st = document.createElement("strong");
    st.textContent = texto;
    if (color) st.style.color = color;
    td.appendChild(st);
  } else {
    td.textContent = texto;
    if (color) td.style.color = color;
  }
  return td;
}

function renderizarInventario() {
  const tbody = document.getElementById("tbody-inventario");
  if (!tbody) return;
  const txt = (document.getElementById("filtro-lote-txt").value || "").toLowerCase().trim();
  const estFiltro = document.getElementById("filtro-lote-est").value;
  tbody.innerHTML = "";

  Object.values(inventarioGer).forEach(function(item) {
    if (txt && !String(item.lote).toLowerCase().includes(txt) && !String(item.id).toLowerCase().includes(txt)) return;
    if (estFiltro !== "TODOS" && item.estado !== estFiltro) return;

    const tr = document.createElement("tr");
    const clasePill = item.estado === "DISPONIBLE" ? "pill-disp" : (item.estado === "SEPARADO" ? "pill-sep" : "pill-vend");
    const precioStr = item.precioNum > 0 ? formatSoles(item.precioNum) : "Histórico / Consultar";

    tr.appendChild(crearCelda("Lote " + item.lote, true));
    tr.appendChild(crearCelda(item.area, false));
    tr.appendChild(crearCelda(item.medidas, false));
    tr.appendChild(crearCelda(precioStr, true, "#38bdf8"));

    const tdEst = document.createElement("td");
    const sp = document.createElement("span");
    sp.className = "pill " + clasePill;
    sp.textContent = item.estado;
    tdEst.appendChild(sp);
    tr.appendChild(tdEst);

    const tdAcc = document.createElement("td");
    if (item.bloqueoLocal) {
      const btnLib = document.createElement("button");
      btnLib.type = "button";
      btnLib.className = "btn-warn-sm";
      btnLib.textContent = "🔓 Liberar Bloqueo";
      btnLib.onclick = async function() {
        if (!confirm("¿Liberar el Lote " + item.lote + "?")) return;
        const blq = JSON.parse(localStorage.getItem("arcocasas_bloqueos") || "{}");
        delete blq[item.id];
        localStorage.setItem("arcocasas_bloqueos", JSON.stringify(blq));
        if (inventarioGer[item.id]) {
          inventarioGer[item.id].estado = "DISPONIBLE";
          inventarioGer[item.id].bloqueoLocal = false;
        }
        actualizarKPIs();
        if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
          await NubeInmobiliaria.actualizarNodo("lotes/" + item.id, { estado: "Disponible" });
        }
      };
      tdAcc.appendChild(btnLib);
    } else {
      tdAcc.textContent = "Sincronizado con Configuración";
      tdAcc.style.color = "#64748b";
      tdAcc.style.fontSize = "0.76rem";
    }
    tr.appendChild(tdAcc);
    tbody.appendChild(tr);
  });
}

function obtenerCobranzas() { return JSON.parse(localStorage.getItem(keyStorage("cobranzas")) || "[]"); }
function guardarCobranzas(lista) {
  localStorage.setItem(keyStorage("cobranzas"), JSON.stringify(lista));
  if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
    NubeInmobiliaria.subirDatos("cobranzas", lista);
  }
}

function agregarClienteCobranza() {
  const nombre = document.getElementById("cob-nombre").value.trim();
  const tel = document.getElementById("cob-tel").value.replace(/[^0-9]/g, "");
  const lote = document.getElementById("cob-lote").value.trim();
  const monto = parseFloat(document.getElementById("cob-monto").value) || 0;
  const dia = parseInt(document.getElementById("cob-dia").value, 10) || 15;
  const total = parseInt(document.getElementById("cob-total").value, 10) || 12;
  if (nombre.length < 3) return alert("Ingresa el nombre del comprador.");
  if (tel.length < 9) return alert("Ingresa un número de WhatsApp válido (9 dígitos).");
  if (!lote || monto <= 0) return alert("Completa el lote y el monto de cuota mensual.");

  const lista = obtenerCobranzas();
  lista.push({
    id: "COB_" + Date.now(),
    nombre: nombre,
    tel: tel,
    lote: lote,
    monto: monto,
    diaPago: Math.min(31, Math.max(1, dia)),
    pagadas: 0,
    totalCuotas: total
  });
  guardarCobranzas(lista);
  document.getElementById("cob-nombre").value = "";
  document.getElementById("cob-tel").value = "";
  document.getElementById("cob-lote").value = "";
  document.getElementById("cob-monto").value = "";
  llenarSelectorPostoresCobranza();
  renderizarCobranzas();
}

function calcularProximoVencimiento(diaPago) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  let anio = hoy.getFullYear(), mes = hoy.getMonth();
  let ultimoDia = new Date(anio, mes + 1, 0).getDate();
  let fechaVenc = new Date(anio, mes, Math.min(diaPago, ultimoDia));
  if (fechaVenc < hoy) {
    mes += 1;
    ultimoDia = new Date(anio, mes + 1, 0).getDate();
    fechaVenc = new Date(anio, mes, Math.min(diaPago, ultimoDia));
  }
  const diffDias = Math.round((fechaVenc - hoy) / (1000 * 60 * 60 * 24));
  const fechaTexto = fechaVenc.toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
  return { diffDias: diffDias, fechaTexto: fechaTexto };
}

function construirMensajeRecordatorio(cliente, tipo, fechaTexto) {
  const LF = String.fromCharCode(10);
  const montoStr = formatSoles(cliente.monto);
  const numCuota = cliente.pagadas + 1;
  if (tipo === "7d") {
    return [
      "Hola *" + cliente.nombre + "*, ¡esperamos que estés teniendo una excelente semana! 😊",
      "",
      "Te saludamos con mucho cariño de *" + CFG.nombreEmpresa + "*. Queremos recordarte de manera preventiva que dentro de *7 días* (el *" + fechaTexto + "*) vence la cuota N° *" + numCuota + "/" + cliente.totalCuotas + "* de tu *" + cliente.lote + "* en nuestro *" + CFG.nombreProyecto + "* por el monto de *" + montoStr + "*.",
      "",
      "Agradecemos muchísimo tu confianza y puntualidad para seguir haciendo realidad tu patrimonio con nosotros. ¡Que tengas un gran día! 🌟"
    ].join(LF);
  }
  return [
    "Hola *" + cliente.nombre + "*, ¿cómo estás? 🌟",
    "",
    "Te escribimos con mucho aprecio de *" + CFG.nombreEmpresa + "* para recordarte amablemente que en solo *2 días* (el *" + fechaTexto + "*) vence tu cuota mensual N° *" + numCuota + "/" + cliente.totalCuotas + "* por *" + montoStr + "* correspondiente a tu *" + cliente.lote + "* (*" + CFG.nombreProyecto + "*).",
    "",
    "Para tu comodidad, te compartimos nuestras cuentas oficiales a nombre de *" + CFG.titularCuenta + "*:",
    "🏦 " + CFG.cuentaBCP,
    "🏦 " + CFG.cuentaInterbank,
    "🏦 " + CFG.cuentaCajaHuancayo,
    "📲 " + CFG.numeroYapePlin,
    "",
    "¡Muchas gracias por ser parte de nuestra familia! Quedamos atentos a tu comprobante. 🤝"
  ].join(LF);
}



function renderizarCobranzas() {
  const lista = typeof obtenerCobranzas === "function" ? obtenerCobranzas() : [];
  const tbody = document.getElementById("tbody-cobranzas");
  if (!tbody) return;
  tbody.innerHTML = "";
  let totalMes = 0;
  lista.forEach(function(c) { if (c.pagadas < c.totalCuotas) totalMes += c.monto; });
  const lblMes = document.getElementById("kpi-cuotas-mes");
  if (lblMes) lblMes.innerText = "Cobranza mensual: " + formatSoles(totalMes);
  if (lista.length === 0) {
    const trV = document.createElement("tr"), tdV = crearCelda("Aún no has registrado clientes con cronograma de cuotas.", false, "#94a3b8");
    tdV.colSpan = 7; tdV.style.textAlign = "center"; tdV.style.padding = "18px"; trV.appendChild(tdV); tbody.appendChild(trV); return;
  }
  const ord = lista.map(function(c, idx) {
    const v = calcularProximoVencimiento(c.diaPago);
    return { c: c, idx: idx, diffDias: v.diffDias, fechaTexto: v.fechaTexto };
  }).sort(function(a, b) { return a.diffDias - b.diffDias; });

  ord.forEach(function(item) {
    const c = item.c, d = item.diffDias, tr = document.createElement("tr");
    const tdEst = document.createElement("td"), sp = document.createElement("span");
    sp.className = "pill pill-disp"; sp.textContent = "Faltan " + d + " días (" + item.fechaTexto + ")";
    if (d === 0) { tr.className = "alerta-hoy"; sp.className = "pill pill-vend"; sp.textContent = "🔴 VENCE HOY (" + item.fechaTexto + ")"; }
    else if (d <= 2) { tr.className = "alerta-2d"; sp.className = "pill pill-sep"; sp.textContent = "🟠 Faltan " + d + " día(s) — Aviso 2d"; }
    else if (d <= 7) { tr.className = "alerta-7d"; sp.className = "pill pill-sep"; sp.textContent = "🟡 Faltan " + d + " días — Aviso 7d"; }
    tdEst.appendChild(sp); tr.appendChild(tdEst);

    const tdCli = document.createElement("td");
    const stN = document.createElement("strong"); stN.textContent = c.nombre;
    const dT = document.createElement("div"); dT.style.fontSize = "0.75rem"; dT.style.color = "#94a3b8"; dT.textContent = "📲 " + c.tel;
    tdCli.appendChild(stN); tdCli.appendChild(dT); tr.appendChild(tdCli);

    const tdL = document.createElement("td");
    const stL = document.createElement("strong"); stL.textContent = c.lote;
    const dD = document.createElement("div"); dD.style.fontSize = "0.74rem"; dD.style.color = "#94a3b8"; dD.textContent = "Día " + c.diaPago + " c/mes";
    tdL.appendChild(stL); tdL.appendChild(dD); tr.appendChild(tdL);

    tr.appendChild(crearCelda(formatSoles(c.monto), true, "#38bdf8"));
    tr.appendChild(crearCelda(c.pagadas + " / " + c.totalCuotas, true));

    const tdW = document.createElement("td"); tdW.style.display = "flex"; tdW.style.gap = "6px"; tdW.style.flexWrap = "wrap";
    const a7 = document.createElement("a"); a7.className = "btn-warn-sm"; a7.href = construirUrlWspGerencia(c.tel, construirMensajeRecordatorio(c, "7d", item.fechaTexto)); a7.target = "_self"; a7.textContent = "💬 Aviso 7 días";
    const a2 = document.createElement("a"); a2.className = "btn-wsp-sm"; a2.href = construirUrlWspGerencia(c.tel, construirMensajeRecordatorio(c, "2d", item.fechaTexto)); a2.target = "_self"; a2.textContent = "💬 Aviso 2 días";
    tdW.appendChild(a7); tdW.appendChild(a2); tr.appendChild(tdW);

    const tdA = document.createElement("td");
    const bP = document.createElement("button"); bP.type = "button"; bP.className = "btn-accion"; bP.style.padding = "6px 9px"; bP.style.fontSize = "0.74rem"; bP.textContent = "✅ Cuota Pagada";
    bP.onclick = function() { const arr = obtenerCobranzas(); if (arr[item.idx].pagadas < arr[item.idx].totalCuotas) { arr[item.idx].pagadas += 1; guardarCobranzas(arr); llenarSelectorPostoresCobranza();
  renderizarCobranzas(); } };
    const bD = document.createElement("button"); bD.type = "button"; bD.className = "btn-danger-sm"; bD.style.marginLeft = "5px"; bD.textContent = "✕";
    bD.onclick = function() { if (!confirm("¿Eliminar a " + c.nombre + "?")) return; const arr = obtenerCobranzas(); arr.splice(item.idx, 1); guardarCobranzas(arr); llenarSelectorPostoresCobranza();
  renderizarCobranzas(); };
    tdA.appendChild(bP); tdA.appendChild(bD); tr.appendChild(tdA);
    tbody.appendChild(tr);
  });
}

function renderizarPostoresGerencia() {
  const general = JSON.parse(localStorage.getItem("arcocasas_postores_general") || "[]");
  const tbody = document.getElementById("tbody-postores");
  if (!tbody) return;
  tbody.innerHTML = "";
  if (general.length === 0) {
    const trV = document.createElement("tr"), tdV = crearCelda("Sin postores registrados aún.", false, "#94a3b8");
    tdV.colSpan = 6; tdV.style.textAlign = "center"; tdV.style.padding = "18px"; trV.appendChild(tdV); tbody.appendChild(trV); return;
  }
  general.forEach(function(p) {
    const telNum = String(p.telefono || "").replace(/[^0-9]/g, ""), tr = document.createElement("tr");
    tr.appendChild(crearCelda((p.dia || "-") + " " + (p.hora || ""), false));
    tr.appendChild(crearCelda(p.cliente || "Sin nombre", true));
    tr.appendChild(crearCelda(p.telefono || "-", false));
    tr.appendChild(crearCelda("Lote " + (p.lote || "-"), true));
    tr.appendChild(crearCelda(p.asesor || "-", false));
    const tdC = document.createElement("td");
    if (telNum.length >= 8) {
      const a = document.createElement("a"); a.className = "btn-wsp-sm"; a.target = "_self"; a.textContent = "💬 Escribir";
      a.href = construirUrlWspGerencia(telNum, "Hola " + p.cliente + ", te saluda Gerencia de " + CFG.nombreEmpresa + " sobre el Lote " + p.lote + ".");
      tdC.appendChild(a);
    } else { tdC.textContent = "Sin número"; }
    tr.appendChild(tdC); tbody.appendChild(tr);
  });
}

function exportarPostoresCSV() {
  const general = JSON.parse(localStorage.getItem("arcocasas_postores_general") || "[]");
  if (general.length === 0) return alert("Sin postores para exportar.");
  const LF = String.fromCharCode(10);
  let csv = "Dia,Hora,Interesado,WhatsApp,Lote,Asesor" + LF;
  general.forEach(function(p) { csv += [p.dia||"", p.hora||"", p.cliente||"", p.telefono||"", p.lote||"", p.asesor||""].join(",") + LF; });
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" })); a.download = "Postores_" + proyectoActualId + ".csv"; a.click();
}

function agregarAsesorEquipo() {
  const nombre = document.getElementById("ase-nombre").value.trim();
  const tel = document.getElementById("ase-tel").value.replace(/[^0-9]/g, "");
  if (nombre.length < 3 || tel.length < 9) return alert("Ingresa el nombre y WhatsApp (9 dígitos) del asesor.");
  const equipo = JSON.parse(localStorage.getItem("arcocasas_equipo_asesores") || "[]");
  equipo.push({ nombre: nombre, tel: tel });
  localStorage.setItem("arcocasas_equipo_asesores", JSON.stringify(equipo));
  document.getElementById("ase-nombre").value = ""; document.getElementById("ase-tel").value = "";
  renderizarEquipoGerencia();
}

function renderizarEquipoGerencia() {
  const equipo = JSON.parse(localStorage.getItem("arcocasas_equipo_asesores") || "[]"), tbody = document.getElementById("tbody-equipo");
  if (!tbody) return;
  tbody.innerHTML = "";
  const base = window.location.href.split("?")[0].replace("gerente.html", "index.html");
  if (equipo.length === 0) {
    const trV = document.createElement("tr"), tdV = crearCelda("Agrega a tus asesores para generar sus enlaces de venta.", false, "#94a3b8");
    tdV.colSpan = 4; tdV.style.textAlign = "center"; tdV.style.padding = "18px"; trV.appendChild(tdV); tbody.appendChild(trV); return;
  }
  equipo.forEach(function(a, idx) {
    const telFull = a.tel.startsWith("51") ? a.tel : "51" + a.tel;
    const linkVenta = base + "?asesor=" + encodeURIComponent(a.nombre) + "&tel=" + telFull;
    const msgAsesor = "Hola *" + a.nombre + "*, aquí tienes tu enlace personalizado de ventas para *" + CFG.nombreProyecto + "*:" + String.fromCharCode(10) + linkVenta;
    const tr = document.createElement("tr");
    tr.appendChild(crearCelda(a.nombre, true));
    tr.appendChild(crearCelda(a.tel, false));
    const tdL = crearCelda(linkVenta, false, "#38bdf8");
    tdL.style.maxWidth = "260px"; tdL.style.overflow = "hidden"; tdL.style.textOverflow = "ellipsis"; tdL.style.whiteSpace = "nowrap"; tdL.style.fontSize = "0.75rem";
    tr.appendChild(tdL);
    const tdA = document.createElement("td"); tdA.style.display = "flex"; tdA.style.gap = "6px"; tdA.style.flexWrap = "wrap";
    const aW = document.createElement("a"); aW.className = "btn-wsp-sm"; aW.href = construirUrlWspGerencia(a.tel, msgAsesor); aW.target = "_self"; aW.textContent = "📲 Enviar Link";
    const bC = document.createElement("button"); bC.type = "button"; bC.className = "btn-accion"; bC.style.padding = "6px 9px"; bC.style.fontSize = "0.74rem"; bC.textContent = "📋 Copiar";
    bC.onclick = function() { navigator.clipboard.writeText(linkVenta); alert("✅ Enlace copiado para " + a.nombre); };
    const bD = document.createElement("button"); bD.type = "button"; bD.className = "btn-danger-sm"; bD.textContent = "✕";
    bD.onclick = function() { equipo.splice(idx, 1); localStorage.setItem("arcocasas_equipo_asesores", JSON.stringify(equipo)); renderizarEquipoGerencia(); };
    tdA.appendChild(aW); tdA.appendChild(bC); tdA.appendChild(bD); tr.appendChild(tdA);
    tbody.appendChild(tr);
  });
}


function llenarSelectorPostoresCobranza() {
  const sel = document.getElementById("sel-postor-autocompletar");
  if (!sel) return;
  const general = JSON.parse(localStorage.getItem("arcocasas_postores_general") || "[]");
  sel.innerHTML = "<option value=\"\">📥 Importar cliente desde Postores del Asesor (" + general.length + ")...</option>";
  general.forEach(function(p, idx) {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = (p.cliente || "Sin nombre") + " — Lote " + (p.lote || "-") + " (" + (p.telefono || "Sin WSP") + ")";
    sel.appendChild(opt);
  });
}

function autocompletarDesdePostor(idxStr) {
  if (idxStr === "") return;
  const general = JSON.parse(localStorage.getItem("arcocasas_postores_general") || "[]");
  const p = general[parseInt(idxStr, 10)];
  if (!p) return;
  document.getElementById("cob-nombre").value = p.cliente || "";
  document.getElementById("cob-tel").value = String(p.telefono || "").replace(/[^0-9]/g, "");
  document.getElementById("cob-lote").value = p.lote ? ("Lote " + p.lote) : "";
}


function parsearAreaM2(areaStr) {
  const m = String(areaStr || "0").replace(/,/g, "").match(/([0-9]+(\.[0-9]+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

async function renderizarAnaliticaAvanzada() {
  const lotes = Object.values(inventarioGer || {});
  let valorTotal = 0, areaTotal = 0, sumaPrecioM2 = 0, cntConPrecio = 0;
  const porManzana = {};

  lotes.forEach(function(it) {
    const precio = Number(it.precioNum) || 0;
    const area = parsearAreaM2(it.area);
    const mz = (it.manzana || (String(it.id).split("-")[1]) || "A").toUpperCase();
    const est = String(it.estado || "DISPONIBLE").toUpperCase();

    valorTotal += precio;
    areaTotal += area;
    if (precio > 0 && area > 0) {
      sumaPrecioM2 += (precio / area);
      cntConPrecio++;
    }

    if (!porManzana[mz]) {
      porManzana[mz] = { mz: mz, total: 0, disp: 0, sep: 0, vend: 0, area: 0, colocado: 0, porRealizar: 0 };
    }
    const g = porManzana[mz];
    g.total++;
    g.area += area;
    if (est === "DISPONIBLE") { g.disp++; g.porRealizar += precio; }
    else if (est === "SEPARADO") { g.sep++; g.colocado += precio; }
    else { g.vend++; g.colocado += precio; }
  });

  const precioM2Prom = cntConPrecio > 0 ? (sumaPrecioM2 / cntConPrecio) : 0;
  const ticketProm = cntConPrecio > 0 ? (valorTotal / cntConPrecio) : 0;

  document.getElementById("ana-valor-total").innerText = formatSoles(valorTotal);
  document.getElementById("ana-area-total").innerText = areaTotal.toLocaleString("es-PE", { maximumFractionDigits: 2 }) + " m² lotizados";
  document.getElementById("ana-precio-m2").innerText = formatSoles(precioM2Prom) + " / m²";
  document.getElementById("ana-ticket-prom").innerText = "Ticket promedio: " + formatSoles(ticketProm);

  // Tabla por Manzanas
  const tbMz = document.getElementById("tbody-ana-manzanas");
  tbMz.innerHTML = "";
  Object.values(porManzana).sort((a, b) => a.mz.localeCompare(b.mz)).forEach(function(m) {
    const pct = m.total > 0 ? Math.round(((m.vend + m.sep) / m.total) * 100) : 0;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td><strong>Mz. " + m.mz + "</strong></td>" +
      "<td>" + m.total + " lotes</td>" +
      "<td><span class='pill pill-disp'>" + m.disp + "</span> / <span class='pill pill-sep'>" + m.sep + "</span> / <span class='pill pill-vend'>" + m.vend + "</span></td>" +
      "<td>" + m.area.toLocaleString("es-PE", { maximumFractionDigits: 2 }) + " m²</td>" +
      "<td style='color:#4ade80;font-weight:800;'>" + formatSoles(m.colocado) + "</td>" +
      "<td style='color:#38bdf8;font-weight:800;'>" + formatSoles(m.porRealizar) + "</td>" +
      "<td><div style='display:flex;align-items:center;gap:8px;'><div style='flex:1;min-width:60px;height:8px;background:#1e293b;border-radius:99px;overflow:hidden;'><div style='width:" + pct + "%;height:100%;background:#38bdf8;'></div></div><strong>" + pct + "%</strong></div></td>";
    tbMz.appendChild(tr);
  });

  // Leer metricas en tiempo real desde Firebase
  let metLotes = {}, metAsesores = {};
  if (typeof NubeInmobiliaria !== "undefined" && NubeInmobiliaria.obtenerConfig().activa) {
    const ana = await NubeInmobiliaria.leerDatos("analitica");
    if (ana) {
      metLotes = ana.lotes || {};
      metAsesores = ana.asesores || {};
    }
  }

  let totalVistas = 0, totalWsp = 0;
  Object.values(metLotes).forEach(v => {
    totalVistas += Number(v.vistas) || 0;
    totalWsp += Number(v.clicsWsp) || 0;
  });
  const convPct = totalVistas > 0 ? Math.min(100, Math.round((totalWsp / totalVistas) * 100)) : 0;

  document.getElementById("ana-vistas-tot").innerText = totalVistas.toLocaleString("es-PE");
  document.getElementById("ana-clics-wsp").innerText = totalWsp.toLocaleString("es-PE") + " consultas directas a WhatsApp";
  document.getElementById("ana-conversion-pct").innerText = convPct + "%";

  // Ranking Lotes Mas Cotizados
  const tbTop = document.getElementById("tbody-ana-top-lotes");
  tbTop.innerHTML = "";
  const rankingLotes = lotes.map(it => {
    const m = metLotes[it.id] || { vistas: 0, clicsWsp: 0 };
    return { it, vistas: Number(m.vistas) || 0, wsp: Number(m.clicsWsp) || 0, score: (Number(m.vistas) || 0) + (Number(m.clicsWsp) || 0) * 3 };
  }).sort((a, b) => b.score - a.score);

  rankingLotes.forEach(r => {
    const tr = document.createElement("tr");
    const badgeDem = r.score >= 5 ? "<span class='pill pill-sep'>🔥 Alta Demanda</span>" : (r.score > 0 ? "<span class='pill pill-disp'>👀 Activo</span>" : "<span style='color:#64748b;'>Sin visitas aún</span>");
    const estCls = r.it.estado === "DISPONIBLE" ? "pill-disp" : (r.it.estado === "SEPARADO" ? "pill-sep" : "pill-vend");
    tr.innerHTML =
      "<td><strong>Lote " + r.it.lote + "</strong></td>" +
      "<td><span class='pill " + estCls + "'>" + r.it.estado + "</span></td>" +
      "<td><strong>" + r.vistas + "</strong></td>" +
      "<td style='color:#4ade80;font-weight:800;'>" + r.wsp + "</td>" +
      "<td>" + badgeDem + "</td>";
    tbTop.appendChild(tr);
  });

  // Ranking Asesores
  const tbAse = document.getElementById("tbody-ana-asesores");
  tbAse.innerHTML = "";
  const listaAse = Object.values(metAsesores).sort((a, b) => (b.clicsWsp || 0) - (a.clicsWsp || 0));
  if (listaAse.length === 0) {
    tbAse.innerHTML = "<tr><td colspan='4' style='text-align:center;color:#94a3b8;padding:16px;'>Aún no hay visitas registradas con enlaces personalizados (?asesor=...).</td></tr>";
  } else {
    listaAse.forEach(a => {
      const v = Number(a.vistas) || 0, w = Number(a.clicsWsp) || 0;
      const c = v > 0 ? Math.min(100, Math.round((w / v) * 100)) : 0;
      const tr = document.createElement("tr");
      tr.innerHTML = "<td><strong>" + a.nombre + "</strong></td><td>" + v + "</td><td style='color:#4ade80;font-weight:800;'>" + w + "</td><td><strong>" + c + "%</strong></td>";
      tbAse.appendChild(tr);
    });
  }
}
