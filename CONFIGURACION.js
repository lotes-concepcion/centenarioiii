// CONFIGURACIÓN MAESTRA MULTI-PROYECTO
const PROYECTO = {
  "nombreEmpresa": "Inmobiliaria Arcocasas E.I.R.L.",
  "nombreProyecto": "Proyecto: Centenario III",
  "logoEmpresa": "logo.png",
  "pinAsesor": "2026",
  "pinGerente": "202699",
  "numeroWhatsapp": "51964910011",
  "enlaceGoogleMaps": "https://goo.gl",
  "urlFirebase": "https://proyectos-inmobiliarios-danilo-default-rtdb.firebaseio.com",
  "titularCuenta": "Inmobiliaria Arcocasas S.A.C.",
  "cuentaBCP": "BCP Soles: 355-00000000-0-00 | CCI: 00235500000000000000",
  "cuentaInterbank": "Interbank Soles: 500-3000000000 | CCI: 00350001300000000000",
  "cuentaCajaHuancayo": "Caja Huancayo: 107-002-111000000000",
  "numeroYapePlin": "Yape / Plin: 964 910 011 (Inmobiliaria Arcocasas)",
  "docPartidaSunarp": "documentos/partida-sunarp.pdf",
  "docHabilitacionUrbana": "documentos/habilitacion-urbana.pdf",
  "docPlanoPerimetrico": "documentos/plano-perimetrico.pdf",
  "docContratoSeparacion": "documentos/contrato-separacion.pdf",
  "montoSeparacionPromo": 500,
  "bonoDescuentoPromo": 5000,
  "inventarioLotes": [
    {
      "id": "MZ-A-L01",
      "manzana": "A",
      "lote": "1",
      "area": "117.43 m2",
      "precio": 0,
      "estado": "Vendido",
      "medidas": "8.81 x 15.54 x 7.31 x 13.55"
    },
    {
      "id": "MZ-A-L02",
      "manzana": "A",
      "lote": "2",
      "area": "114.00 m2",
      "precio": 80000,
      "estado": "Separado",
      "medidas": "7.46 x 15.34 x 7.31 x 15.54"
    },
    {
      "id": "MZ-A-L03",
      "manzana": "A",
      "lote": "3",
      "area": "112.63 m2",
      "precio": 0,
      "estado": "Vendido",
      "medidas": "7.47 x 15.15 x 7.31 x 15.34"
    },
    {
      "id": "MZ-A-L04",
      "manzana": "A",
      "lote": "4",
      "area": "562.54 m2",
      "precio": 394000,
      "estado": "Disponible",
      "medidas": "20.89 x 29.04 x 17.85 x 29.13"
    },
    {
      "id": "MZ-A-L05",
      "manzana": "A",
      "lote": "5",
      "area": "146.99 m2",
      "precio": 93000,
      "estado": "Disponible",
      "medidas": "7.00 x 21.03 x 6.98 x 21.48"
    },
    {
      "id": "MZ-A-L06",
      "manzana": "A",
      "lote": "6",
      "area": "151.76 m2",
      "precio": 96000,
      "estado": "Disponible",
      "medidas": "7.00 x 21.48 x 7.00 x 21.93"
    }
  ],
  "estilos": {
    "colorPrimario": "#0284c7",
    "colorSecundario": "#16a34a",
    "colorFondo": "#070d19",
    "colorDisponible": "#4ade80",
    "colorSeparado": "#facc15",
    "colorVendido": "#fb7185",
    "fuente": "",
    "tamanoLetra": "16px",
    "archivoPlanoSvg": "plano.svg",
    "archivoTerrenoPc": "terreno.jpg",
    "archivoTerrenoMovil": "terreno-movil.jpg",
    "calibracionPc": "translate(-376px, -47px) rotate(17.5deg) scale(0.81)",
    "calibracionMovil": "translate(-90px, 22px) rotate(17.5deg) scale(0.96)",
    "garantia1": "⚡💧 Servicios Básicos: Luz, Agua, Desagüe y Veredas",
    "garantia2": "📜 Inscrito en SUNARP",
    "garantia3": "🏘️ Habilitación Urbana"
  }
};

const PROYECTOS = {
  "centenario-3": {
    "nombreEmpresa": "Inmobiliaria Arcocasas E.I.R.L.",
    "nombreProyecto": "Proyecto: Centenario III",
    "logoEmpresa": "logo.png",
    "pinAsesor": "2026",
    "pinGerente": "202699",
    "numeroWhatsapp": "51964910011",
    "enlaceGoogleMaps": "https://goo.gl",
    "urlFirebase": "https://proyectos-inmobiliarios-danilo-default-rtdb.firebaseio.com",
    "titularCuenta": "Inmobiliaria Arcocasas S.A.C.",
    "cuentaBCP": "BCP Soles: 355-00000000-0-00 | CCI: 00235500000000000000",
    "cuentaInterbank": "Interbank Soles: 500-3000000000 | CCI: 00350001300000000000",
    "cuentaCajaHuancayo": "Caja Huancayo: 107-002-111000000000",
    "numeroYapePlin": "Yape / Plin: 964 910 011 (Inmobiliaria Arcocasas)",
    "docPartidaSunarp": "documentos/partida-sunarp.pdf",
    "docHabilitacionUrbana": "documentos/habilitacion-urbana.pdf",
    "docPlanoPerimetrico": "documentos/plano-perimetrico.pdf",
    "docContratoSeparacion": "documentos/contrato-separacion.pdf",
    "montoSeparacionPromo": 500,
    "bonoDescuentoPromo": 5000,
    "inventarioLotes": [
      {
        "id": "MZ-A-L01",
        "manzana": "A",
        "lote": "1",
        "area": "117.43 m2",
        "precio": 0,
        "estado": "Vendido",
        "medidas": "8.81 x 15.54 x 7.31 x 13.55"
      },
      {
        "id": "MZ-A-L02",
        "manzana": "A",
        "lote": "2",
        "area": "114.00 m2",
        "precio": 80000,
        "estado": "Separado",
        "medidas": "7.46 x 15.34 x 7.31 x 15.54"
      },
      {
        "id": "MZ-A-L03",
        "manzana": "A",
        "lote": "3",
        "area": "112.63 m2",
        "precio": 0,
        "estado": "Vendido",
        "medidas": "7.47 x 15.15 x 7.31 x 15.34"
      },
      {
        "id": "MZ-A-L04",
        "manzana": "A",
        "lote": "4",
        "area": "562.54 m2",
        "precio": 394000,
        "estado": "Disponible",
        "medidas": "20.89 x 29.04 x 17.85 x 29.13"
      },
      {
        "id": "MZ-A-L05",
        "manzana": "A",
        "lote": "5",
        "area": "146.99 m2",
        "precio": 93000,
        "estado": "Disponible",
        "medidas": "7.00 x 21.03 x 6.98 x 21.48"
      },
      {
        "id": "MZ-A-L06",
        "manzana": "A",
        "lote": "6",
        "area": "151.76 m2",
        "precio": 96000,
        "estado": "Disponible",
        "medidas": "7.00 x 21.48 x 7.00 x 21.93"
      }
    ],
    "estilos": {
      "colorPrimario": "#0284c7",
      "colorSecundario": "#16a34a",
      "colorFondo": "#070d19",
      "colorDisponible": "#4ade80",
      "colorSeparado": "#facc15",
      "colorVendido": "#fb7185",
      "fuente": "",
      "tamanoLetra": "16px",
      "archivoPlanoSvg": "plano.svg",
      "archivoTerrenoPc": "terreno.jpg",
      "archivoTerrenoMovil": "terreno-movil.jpg",
      "calibracionPc": "translate(-376px, -47px) rotate(17.5deg) scale(0.81)",
      "calibracionMovil": "translate(-90px, 22px) rotate(17.5deg) scale(0.96)",
      "garantia1": "⚡💧 Servicios Básicos: Luz, Agua, Desagüe y Veredas",
      "garantia2": "📜 Inscrito en SUNARP",
      "garantia3": "🏘️ Habilitación Urbana"
    }
  }
};