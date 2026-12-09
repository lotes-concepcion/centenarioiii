const BASE_DEFAULT = typeof PROYECTO !== "undefined" ? PROYECTO : {
nombreEmpresa: "Nombre de Inmobiliaria S.A.C.",
nombreProyecto: "Proyecto: Residencial Ejemplo I",
logoEmpresa: "logo.png",
pinAsesor: "2026",
pinGerente: "202699",
numeroWhatsapp: "51900000000",
enlaceGoogleMaps: "google.com",
urlFirebase: "",
titularCuenta: "Nombre de Inmobiliaria S.A.C.",
cuentaBCP: "",
cuentaInterbank: "",
cuentaCajaHuancayo: "",
numeroYapePlin: "",
docPartidaSunarp: "documentos/partida-sunarp.pdf",
docHabilitacionUrbana: "documentos/habilitacion-urbana.pdf",
docPlanoPerimetrico: "documentos/plano-perimetrico.pdf",
docContratoSeparacion: "documentos/contrato-separacion.pdf",
montoSeparacionPromo: 500,
bonoDescuentoPromo: 5000,
estilos: {}
};
let listaProyectos = typeof PROYECTOS !== "undefined" ? JSON.parse(JSON.stringify(PROYECTOS)) : {
"proyecto-principal": Object.assign({}, BASE_DEFAULT)
};
let idActivo = Object.keys(listaProyectos)[0];
let modoCalibradorActual = "pc";
const urlsLocalesPlanos = { svg: "", pc: "", movil: "" };
(function initConfig() {
document.getElementById("login-logo").src = BASE_DEFAULT.logoEmpresa || "logo.png";
document.getElementById("hdr-logo").src = BASE_DEFAULT.logoEmpresa || "logo.png";
document.getElementById("hdr-emp").innerText = (BASE_DEFAULT.nombreEmpresa || "SISTEMA INMOBILIARIO").toUpperCase();
if (sessionStorage.getItem("arcocasas_cfg_ok") === "1") {
document.getElementById("modal-login-cfg").style.display = "none";
poblarSelectorProyectos();
cargarFormulario(idActivo);
}
})();
document.getElementById("cfg-pin-input").addEventListener("keydown", function(e) {
if (e.key === "Enter") ingresarConfig();
});
function ingresarConfig() {
const pin = document.getElementById("cfg-pin-input").value.trim();
const valido = String(BASE_DEFAULT.pinGerente || "202699");
if (pin !== valido) return alert("PIN incorrecto.");
sessionStorage.setItem("arcocasas_cfg_ok", "1");
document.getElementById("modal-login-cfg").style.display = "none";
poblarSelectorProyectos();
cargarFormulario(idActivo);
}
function salirConfig() {
sessionStorage.removeItem("arcocasas_cfg_ok");
location.reload();
}
function abrirTabCfg(tab, btn) {
document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("activo"));
document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activo"));
btn.classList.add("activo");
document.getElementById("sec-" + tab).classList.add("activo");
}
function poblarSelectorProyectos() {
const sel = document.getElementById("sel-proyecto-cfg");
sel.innerHTML = "";
Object.keys(listaProyectos).forEach(k => {
const opt = document.createElement("option");
opt.value = k;
opt.textContent = listaProyectos[k].nombreProyecto || k;
if (k === idActivo) opt.selected = true;
sel.appendChild(opt);
});
sel.onchange = e => {
guardarFormularioEnMemoria();
idActivo = e.target.value;
cargarFormulario(idActivo);
};
}
function crearNuevoProyecto() {
const nombre = prompt("Nombre del nuevo proyecto:");
if (!nombre || nombre.trim().length < 3) return;
guardarFormularioEnMemoria();
const slug = nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || ("proy-" + Date.now());
listaProyectos[slug] = Object.assign({}, listaProyectos[idActivo], {
nombreProyecto: nombre.trim()
});
idActivo = slug;
poblarSelectorProyectos();
cargarFormulario(idActivo);
setEstado("✨ Nuevo proyecto creado: " + nombre.trim(), "#38bdf8");
}
function setEstado(msg, color = "#4ade80") {
const el = document.getElementById("estado-guardado");
if (el) { el.innerText = msg; el.style.color = color; }
}
function cargarFormulario(id) {
const p = listaProyectos[id] || BASE_DEFAULT;
document.getElementById("cfg-empresa").value = p.nombreEmpresa || "";
document.getElementById("cfg-proyecto").value = p.nombreProyecto || "";
document.getElementById("cfg-wsp").value = p.numeroWhatsapp || "";
document.getElementById("cfg-maps").value = p.enlaceGoogleMaps || "";
document.getElementById("cfg-pin-asesor").value = p.pinAsesor || "2026";
document.getElementById("cfg-pin-gerente").value = p.pinGerente || "202699";
document.getElementById("cfg-firebase-url").value = p.urlFirebase || "";
document.getElementById("cfg-titular").value = p.titularCuenta || "";
document.getElementById("cfg-bcp").value = p.cuentaBCP || "";
document.getElementById("cfg-interbank").value = p.cuentaInterbank || "";
document.getElementById("cfg-caja").value = p.cuentaCajaHuancayo || "";
document.getElementById("cfg-yape").value = p.numeroYapePlin || "";
document.getElementById("cfg-doc-sunarp").value = p.docPartidaSunarp || "";
document.getElementById("cfg-doc-hab").value = p.docHabilitacionUrbana || "";
document.getElementById("cfg-doc-plano").value = p.docPlanoPerimetrico || "";
document.getElementById("cfg-doc-contrato").value = p.docContratoSeparacion || "";
document.getElementById("cfg-promo-sep").value = p.montoSeparacionPromo || 500;
document.getElementById("cfg-promo-desc").value = p.bonoDescuentoPromo || 5000;
const est = p.estilos || {};
document.getElementById("cfg-logo-ruta").value = p.logoEmpresa || "logo.png";
document.getElementById("prev-logo-img").src = p.logoEmpresa || "logo.png";
document.getElementById("cfg-col-primario").value = est.colorPrimario || "#0284c7";
document.getElementById("cfg-col-secundario").value = est.colorSecundario || "#16a34a";
document.getElementById("cfg-col-fondo").value = est.colorFondo || "#070d19";
document.getElementById("cfg-col-disp").value = est.colorDisponible || "#4ade80";
document.getElementById("cfg-col-sep").value = est.colorSeparado || "#facc15";
document.getElementById("cfg-col-vend").value = est.colorVendido || "#fb7185";
document.getElementById("cfg-fuente").value = est.fuente || "Montserrat, -apple-system, BlinkMacSystemFont, sans-serif";
document.getElementById("cfg-tamano-letra").value = est.tamanoLetra || "16px";
document.getElementById("cfg-arch-svg").value = est.archivoPlanoSvg || "plano.svg";
document.getElementById("cfg-arch-pc").value = est.archivoTerrenoPc || "terreno.jpg";
document.getElementById("cfg-arch-movil").value = est.archivoTerrenoMovil || "terreno-movil.jpg";
document.getElementById("cfg-cal-pc").value = est.calibracionPc || "translate(-482px, 116px) rotate(19deg) scale(0.42)";
document.getElementById("cfg-cal-movil").value = est.calibracionMovil || "translate(-73px, 22px) rotate(16deg) scale(1.75)";
document.getElementById("cfg-badge-1").value = est.garantia1 || "⚡💧 Servicios Básicos: Luz, Agua, Desagüe y Veredas";
document.getElementById("cfg-badge-2").value = est.garantia2 || "📜 Inscrito en SUNARP";
document.getElementById("cfg-badge-3").value = est.garantia3 || "🏘️ Habilitación Urbana";
renderizarTablaExcel(id);
actualizarVistaPrevia();
}
function guardarFormularioEnMemoria() {
const lotes = leerTablaExcelDOM();
listaProyectos[idActivo] = {
nombreEmpresa: document.getElementById("cfg-empresa").value.trim(),
nombreProyecto: document.getElementById("cfg-proyecto").value.trim(),
logoEmpresa: document.getElementById("cfg-logo-ruta").value.trim() || "logo.png",
pinAsesor: document.getElementById("cfg-pin-asesor").value.trim() || "2026",
pinGerente: document.getElementById("cfg-pin-gerente").value.trim() || "202699",
numeroWhatsapp: document.getElementById("cfg-wsp").value.trim(),
enlaceGoogleMaps: document.getElementById("cfg-maps").value.trim(),
urlFirebase: document.getElementById("cfg-firebase-url").value.trim().replace(new RegExp("/+$"), ""),
titularCuenta: document.getElementById("cfg-titular").value.trim(),
cuentaBCP: document.getElementById("cfg-bcp").value.trim(),
cuentaInterbank: document.getElementById("cfg-interbank").value.trim(),
cuentaCajaHuancayo: document.getElementById("cfg-caja").value.trim(),
numeroYapePlin: document.getElementById("cfg-yape").value.trim(),
docPartidaSunarp: document.getElementById("cfg-doc-sunarp").value.trim(),
docHabilitacionUrbana: document.getElementById("cfg-doc-hab").value.trim(),
docPlanoPerimetrico: document.getElementById("cfg-doc-plano").value.trim(),
docContratoSeparacion: document.getElementById("cfg-doc-contrato").value.trim(),
montoSeparacionPromo: Number(document.getElementById("cfg-promo-sep").value) || 500,
bonoDescuentoPromo: Number(document.getElementById("cfg-promo-desc").value) || 5000,
inventarioLotes: lotes,
estilos: {
colorPrimario: document.getElementById("cfg-col-primario").value,
colorSecundario: document.getElementById("cfg-col-secundario").value,
colorFondo: document.getElementById("cfg-col-fondo").value,
colorDisponible: document.getElementById("cfg-col-disp").value,
colorSeparado: document.getElementById("cfg-col-sep").value,
colorVendido: document.getElementById("cfg-col-vend").value,
fuente: document.getElementById("cfg-fuente").value,
tamanoLetra: document.getElementById("cfg-tamano-letra").value,
archivoPlanoSvg: document.getElementById("cfg-arch-svg").value.trim(),
archivoTerrenoPc: document.getElementById("cfg-arch-pc").value.trim(),
archivoTerrenoMovil: document.getElementById("cfg-arch-movil").value.trim(),
calibracionPc: document.getElementById("cfg-cal-pc").value.trim(),
calibracionMovil: document.getElementById("cfg-cal-movil").value.trim(),
garantia1: document.getElementById("cfg-badge-1").value.trim(),
garantia2: document.getElementById("cfg-badge-2").value.trim(),
garantia3: document.getElementById("cfg-badge-3").value.trim()
}
};
localStorage.setItem("arcocasas_excel_" + idActivo, JSON.stringify(lotes));
}
function generarTextoArchivoJS() {
guardarFormularioEnMemoria();
const principal = listaProyectos[idActivo];
return [
"// CONFIGURACIÓN MAESTRA MULTI-PROYECTO",
"const PROYECTO = " + JSON.stringify(principal, null, 2) + ";",
"",
"const PROYECTOS = " + JSON.stringify(listaProyectos, null, 2) + ";"
].join(String.fromCharCode(10));
}
async function guardarTodoSistema() {
const contenido = generarTextoArchivoJS();
const proy = listaProyectos[idActivo];
let guardadoDisco = false;
try {
const res = await fetch("/api/guardar-config", {
method: "POST",
headers: { "Content-Type": "application/javascript" },
body: contenido
});
if (res.ok) guardadoDisco = true;
} catch (e) {}
let guardadoNube = false;
if (proy.urlFirebase && typeof NubeInmobiliaria !== "undefined") {
const mapaLotes = {};
(proy.inventarioLotes || []).forEach(it => { mapaLotes[it.id] = it; });
guardadoNube = await NubeInmobiliaria.subirDatos("lotes", mapaLotes, proy.urlFirebase);
}
if (guardadoDisco && guardadoNube) {
setEstado("✅ Guardado en carpeta local y sincronizado en Firebase");
alert("✅ ¡Guardado en disco y sincronizado en Firebase! Recarga el Plano del Cliente (Cmd+R).");
} else if (guardadoDisco) {
setEstado("✅ Guardado directo en CONFIGURACION.js (servidor local activo)");
alert("✅ ¡Guardado directo en CONFIGURACION.js! Recarga el Plano del Cliente (Cmd+R) para ver la calibración.");
} else if (guardadoNube) {
setEstado("☁️ Sincronizado en Firebase (Descarga CONFIGURACION.js si estás en GitHub)");
} else {
descargarConfiguracionJS();
}
}
function descargarConfiguracionJS() {
const contenido = generarTextoArchivoJS();
const blob = new Blob([contenido], { type: "application/javascript;charset=utf-8;" });
const a = document.createElement("a");
a.href = URL.createObjectURL(blob);
a.download = "CONFIGURACION.js";
a.click();
setEstado("✅ Archivo CONFIGURACION.js descargado");
}
async function probarConexionFirebase() {
const url = document.getElementById("cfg-firebase-url").value.trim().replace(new RegExp("/+$"), "");
if (!url.startsWith("http")) return alert("Ingresa una URL válida de Firebase (ej. firebaseio.com)");
setEstado("⏳ Probando conexión con Firebase...", "#facc15");
try {
const res = await fetch(url + "/.json?shallow=true");
if (res.ok) {
setEstado("✅ Conexión exitosa con Firebase Realtime Database");
alert("✅ ¡Conexión exitosa con Firebase!");
} else {
setEstado("❌ Error de permisos o URL en Firebase (" + res.status + ")", "#fb7185");
alert("Error HTTP " + res.status + ". Verifica las reglas de lectura/escritura en Firebase.");
}
} catch (e) {
setEstado("❌ No se pudo conectar a Firebase", "#fb7185");
alert("No se pudo conectar. Revisa tu conexión a internet o la URL.");
}
}
async function subirLotesANube() {
guardarFormularioEnMemoria();
const proy = listaProyectos[idActivo];
if (!proy.urlFirebase) return alert("Primero pega la URL de Firebase Realtime Database.");
const mapaLotes = {};
(proy.inventarioLotes || []).forEach(it => { mapaLotes[it.id] = it; });
setEstado("⏳ Subiendo lotes a Firebase...", "#facc15");
const ok = await NubeInmobiliaria.subirDatos("lotes", mapaLotes, proy.urlFirebase);
if (ok) setEstado("☁️ Lotes sincronizados en Firebase correctamente");
else setEstado("❌ Error subiendo lotes a Firebase", "#fb7185");
}
function previsualizarLogoLocal(input) {
if (input.files && input.files[0]) {
document.getElementById("cfg-logo-ruta").value = input.files[0].name;
const reader = new FileReader();
reader.onload = e => { document.getElementById("prev-logo-img").src = e.target.result; };
reader.readAsDataURL(input.files[0]);
}
}
function actualizarVistaPrevia() {
const box = document.getElementById("box-preview-tema");
const btn = document.getElementById("prev-btn-muestra");
const cPrim = document.getElementById("cfg-col-primario").value;
const cSec = document.getElementById("cfg-col-secundario").value;
const cFon = document.getElementById("cfg-col-fondo").value;
const fuente = document.getElementById("cfg-fuente").value;
box.style.background = cFon;
box.style.borderColor = cPrim;
box.style.fontFamily = fuente;
btn.style.background = "linear-gradient(135deg, " + cPrim + ", " + cSec + ")";
document.getElementById("prev-emp-txt").innerText = document.getElementById("cfg-empresa").value || "Inmobiliaria";
document.getElementById("prev-proy-txt").innerText = document.getElementById("cfg-proyecto").value || "Proyecto";
}
function cargarArchivoPlano(input, inputTextoId, tipo) {
if (!input.files || !input.files[0]) return;
const file = input.files[0];
document.getElementById(inputTextoId).value = file.name;
const reader = new FileReader();
reader.onload = e => {
urlsLocalesPlanos[tipo] = e.target.result;
if (document.getElementById("visor-calibrador-cfg").style.display !== "none") {
activarCalibradorCfg(modoCalibradorActual);
}
};
reader.readAsDataURL(file);
}
function activarCalibradorCfg(modo) {
modoCalibradorActual = modo;
const visor = document.getElementById("visor-calibrador-cfg");
const lienzo = document.getElementById("cal-lienzo");
const imgFondo = document.getElementById("cal-img-fondo");
const imgSvg = document.getElementById("cal-img-svg");
visor.style.display = "block";
document.getElementById("cal-cfg-titulo").innerText = modo === "pc"
? "🎯 Calibrador PC (1376 × 768) — Vista Escritorio"
: "🎯 Calibrador Móvil (800 × 1200) — Vista Celular";
if (modo === "pc") {
const wrap = document.getElementById("cal-wrapper"); if (wrap) { wrap.style.width = (1376 * 0.55) + "px"; wrap.style.height = (768 * 0.55) + "px"; } lienzo.style.width = "1376px"; lienzo.style.height = "768px"; lienzo.style.transform = "scale(0.55)";
imgFondo.src = urlsLocalesPlanos.pc || document.getElementById("cfg-arch-pc").value || "terreno.jpg";
} else {
const wrap = document.getElementById("cal-wrapper"); if (wrap) { wrap.style.width = (800 * 0.45) + "px"; wrap.style.height = (1200 * 0.45) + "px"; } lienzo.style.width = "800px"; lienzo.style.height = "1200px"; lienzo.style.transform = "scale(0.45)";
imgFondo.src = urlsLocalesPlanos.movil || document.getElementById("cfg-arch-movil").value || "terreno-movil.jpg";
}
const rutaSvg = urlsLocalesPlanos.svg || (document.getElementById("cfg-arch-svg").value || "plano.svg") + "?v=" + Date.now();
fetch(rutaSvg).then(function(r) { return r.text(); }).then(function(txt) {
  imgSvg.innerHTML = txt.replace(/<\?xml.*?\?>/g, "").trim();
  const sEl = imgSvg.querySelector("svg");
  if (sEl) {
    if (!sEl.getAttribute("viewBox")) {
      sEl.setAttribute("viewBox", "0 0 " + (parseFloat(sEl.getAttribute("width")) || 800) + " " + (parseFloat(sEl.getAttribute("height")) || 600));
    }
    sEl.removeAttribute("width");
    sEl.removeAttribute("height");
    sEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
    sEl.style.width = "100%";
    sEl.style.height = "100%";
  }
});
const valActual = document.getElementById(modo === "pc" ? "cfg-cal-pc" : "cfg-cal-movil").value;
const m = valActual.match(/translate([-0-9.]+)px,\s*([-0-9.]+)px\srotate\(([-0-9.]+)deg\)\sscale\(([-0-9.]+)\)/);
document.getElementById("cal-num-x").value = m ? m[1] : (modo === "pc" ? "-506" : "-90");
document.getElementById("cal-num-y").value = m ? m[2] : (modo === "pc" ? "135" : "22");
document.getElementById("cal-num-r").value = m ? m[3] : "17.5";
document.getElementById("cal-num-s").value = m ? m[4] : (modo === "pc" ? "0.48" : "0.96");
actualizarTransformCal();
}
function actualizarTransformCal() {
const x = document.getElementById("cal-num-x").value;
const y = document.getElementById("cal-num-y").value;
const r = document.getElementById("cal-num-r").value;
const s = document.getElementById("cal-num-s").value;
const tr = "translate(" + x + "px, " + y + "px) rotate(" + r + "deg) scale(" + s + ")";
document.getElementById("cal-img-svg").style.transform = tr;
document.getElementById(modoCalibradorActual === "pc" ? "cfg-cal-pc" : "cfg-cal-movil").value = tr;
}
function asignarRutaDocumento(input, inputId) {
if (!input.files || !input.files[0]) return;
document.getElementById(inputId).value = "documentos/" + input.files[0].name;
setEstado("📄 Documento asignado: documentos/" + input.files[0].name);
}
function obtenerLotesProyecto(id) {
const p = listaProyectos[id] || {};
if (Array.isArray(p.inventarioLotes) && p.inventarioLotes.length > 0) return p.inventarioLotes;
const guardado = localStorage.getItem("arcocasas_excel_" + id);
if (guardado) { try { const parsed = JSON.parse(guardado); if (Array.isArray(parsed) && parsed.length > 0) return parsed; } catch (e) {} }
return [
{ id: "MZ-A-L01", manzana: "A", lote: "1", area: "120.00 m2", precio: 85000, estado: "Disponible", medidas: "8.00 x 15.00" }
];
}
function renderizarTablaExcel(id) {
const tbody = document.getElementById("tbody-excel-lotes");
if (!tbody) return;
const lotes = obtenerLotesProyecto(id);
tbody.innerHTML = "";
lotes.forEach((item, idx) => {
const tr = document.createElement("tr");
tr.style.borderBottom = "1px solid rgba(255,255,255,0.08)";
function celdaInput(val, tipo, ancho, campo) {
const td = document.createElement("td"); td.style.padding = "6px";
const inp = document.createElement("input");
inp.type = tipo; inp.value = val; inp.style.width = ancho;
inp.style.padding = "6px 8px"; inp.style.borderRadius = "6px";
inp.style.border = "1px solid #334155"; inp.style.background = "#0b1221";
inp.style.color = "#fff"; inp.style.fontWeight = "700"; inp.style.fontSize = "0.8rem";
inp.dataset.idx = idx; inp.dataset.campo = campo;
td.appendChild(inp); return td;
}
tr.appendChild(celdaInput(item.id, "text", "105px", "id"));
tr.appendChild(celdaInput(item.manzana || "A", "text", "48px", "manzana"));
tr.appendChild(celdaInput(item.lote, "text", "52px", "lote"));
tr.appendChild(celdaInput(item.area, "text", "95px", "area"));
tr.appendChild(celdaInput(item.precio, "number", "105px", "precio"));
const tdEst = document.createElement("td"); tdEst.style.padding = "6px";
const sel = document.createElement("select");
sel.style.padding = "6px 8px"; sel.style.borderRadius = "6px";
sel.style.border = "1px solid #334155"; sel.style.background = "#0b1221";
sel.style.color = "#38bdf8"; sel.style.fontWeight = "800"; sel.style.fontSize = "0.8rem";
sel.dataset.idx = idx; sel.dataset.campo = "estado";
["Disponible", "Separado", "Vendido"].forEach(op => {
const o = document.createElement("option"); o.value = op; o.textContent = op;
if (String(item.estado).toLowerCase() === op.toLowerCase()) o.selected = true;
sel.appendChild(o);
});
tdEst.appendChild(sel); tr.appendChild(tdEst);
tr.appendChild(celdaInput(item.medidas || "", "text", "185px", "medidas"));
const tdDel = document.createElement("td"); tdDel.style.padding = "6px";
const btn = document.createElement("button"); btn.type = "button";
btn.className = "btn-top btn-salir"; btn.style.padding = "4px 8px"; btn.textContent = "✕";
btn.onclick = () => {
const arr = leerTablaExcelDOM(); arr.splice(idx, 1);
listaProyectos[idActivo].inventarioLotes = arr;
renderizarTablaExcel(idActivo);
};
tdDel.appendChild(btn); tr.appendChild(tdDel);
tbody.appendChild(tr);
});
}
function leerTablaExcelDOM() {
const tbody = document.getElementById("tbody-excel-lotes");
if (!tbody) return [];
const filas = [];
tbody.querySelectorAll("tr").forEach(tr => {
const obj = {};
tr.querySelectorAll("input, select").forEach(el => {
const c = el.dataset.campo;
obj[c] = c === "precio" ? (parseFloat(el.value) || 0) : el.value.trim();
});
if (obj.id) filas.push(obj);
});
return filas;
}
function agregarFilaLoteExcel() {
const arr = leerTablaExcelDOM();
const n = arr.length + 1;
const numStr = n < 10 ? "0" + n : String(n);
arr.push({ id: "MZ-A-L" + numStr, manzana: "A", lote: String(n), area: "120.00 m2", precio: 95000, estado: "Disponible", medidas: "8.00 x 15.00" });
listaProyectos[idActivo].inventarioLotes = arr;
renderizarTablaExcel(idActivo);
}


window.ingresarConfig = ingresarConfig;
window.salirConfig = salirConfig;
window.abrirTabCfg = abrirTabCfg;
window.crearNuevoProyecto = crearNuevoProyecto;
window.guardarTodoSistema = guardarTodoSistema;
window.descargarConfiguracionJS = descargarConfiguracionJS;
window.probarConexionFirebase = probarConexionFirebase;
window.subirLotesANube = subirLotesANube;
window.previsualizarLogoLocal = previsualizarLogoLocal;
window.actualizarVistaPrevia = actualizarVistaPrevia;
window.cargarArchivoPlano = cargarArchivoPlano;
window.activarCalibradorCfg = activarCalibradorCfg;
window.actualizarTransformCal = actualizarTransformCal;
window.asignarRutaDocumento = asignarRutaDocumento;
window.agregarFilaLoteExcel = agregarFilaLoteExcel;


async function sincronizarDesdeNubeCfg() {
  const proy = listaProyectos[idActivo];
  const url = (proy && proy.urlFirebase) || (BASE_DEFAULT && BASE_DEFAULT.urlFirebase) || "";
  if (!url || typeof NubeInmobiliaria === "undefined") return;
  const lotesNube = await NubeInmobiliaria.leerDatos("lotes", url);
  if (!lotesNube) return;
  const listaNube = Array.isArray(lotesNube) ? lotesNube : Object.values(lotesNube);
  if (listaNube.length > 0) {
    listaProyectos[idActivo].inventarioLotes = listaNube;
    localStorage.setItem("arcocasas_excel_" + idActivo, JSON.stringify(listaNube));
    renderizarTablaExcel(idActivo);
    setEstado("☁️ Sincronizado con Firebase en tiempo real", "#38bdf8");
  }
}
