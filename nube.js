const NubeInmobiliaria = (function() {
  function obtenerConfig() {
    const cfg = typeof PROYECTO !== "undefined" ? PROYECTO : {};
    const urlBase = (cfg.urlFirebase || "").trim().replace(new RegExp("/+$"), "");
    const slug = (typeof PROYECTOS !== "undefined" ? Object.keys(PROYECTOS)[0] : "") ||
                 (cfg.nombreProyecto || "proyecto").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
                 "proyecto-default";
    return { urlBase, slug, activa: urlBase.startsWith("http") };
  }

  function endpoint(ruta, urlOverride) {
    const { urlBase, slug } = obtenerConfig();
    const base = (urlOverride || urlBase || "").trim().replace(new RegExp("/+$"), "");
    if (!base) return "";
    return base + "/inmobiliaria/" + slug + "/" + ruta + ".json";
  }

  async function subirDatos(ruta, datos, urlOverride) {
    const url = endpoint(ruta, urlOverride);
    if (!url) return false;
    try {
      const res = await fetch(url, {
        method: "PUT", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function actualizarNodo(ruta, parcial, urlOverride) {
    const url = endpoint(ruta, urlOverride);
    if (!url) return false;
    try {
      const res = await fetch(url, {
        method: "PATCH", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parcial)
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function leerDatos(ruta, urlOverride) {
    const url = endpoint(ruta, urlOverride);
    if (!url) return null;
    try {
      const res = await fetch(url + "?t=" + Date.now());
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  }

  function escucharTiempoReal(ruta, callback) {
    const url = endpoint(ruta);
    if (!url) return null;
    let ultimoHash = "";
    const refrescar = async () => {
      const data = await leerDatos(ruta);
      if (!data) return;
      const hash = JSON.stringify(data);
      if (hash !== ultimoHash) {
        ultimoHash = hash;
        callback(data);
      }
    };
    refrescar();
    const timer = setInterval(refrescar, 2500);
    if (typeof EventSource !== "undefined") {
      try {
        const es = new EventSource(url);
        es.addEventListener("put", refrescar);
        es.addEventListener("patch", refrescar);
      } catch (e) {}
    }
    return timer;
  }


  async function registrarEventoAnalitica(loteId, tipoEvento, asesorNombre) {
    const { activo } = (() => ({ activo: obtenerConfig().activa }))();
    if (!activo) return;
    try {
      if (loteId) {
        const actual = (await leerDatos("analitica/lotes/" + loteId)) || { vistas: 0, clicsWsp: 0 };
        const patch = {
          vistas: (Number(actual.vistas) || 0) + (tipoEvento === "vista" ? 1 : 0),
          clicsWsp: (Number(actual.clicsWsp) || 0) + (tipoEvento === "wsp" ? 1 : 0),
          ultimaActividad: new Date().toLocaleString("es-PE")
        };
        await actualizarNodo("analitica/lotes/" + loteId, patch);
      }
      if (asesorNombre) {
        const slugAse = asesorNombre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (slugAse) {
          const actAse = (await leerDatos("analitica/asesores/" + slugAse)) || { nombre: asesorNombre, vistas: 0, clicsWsp: 0 };
          await actualizarNodo("analitica/asesores/" + slugAse, {
            nombre: asesorNombre,
            vistas: (Number(actAse.vistas) || 0) + (tipoEvento === "vista" ? 1 : 0),
            clicsWsp: (Number(actAse.clicsWsp) || 0) + (tipoEvento === "wsp" ? 1 : 0)
          });
        }
      }
    } catch (e) {}
  }

  return { obtenerConfig, subirDatos, actualizarNodo, leerDatos, escucharTiempoReal, registrarEventoAnalitica };
})();
