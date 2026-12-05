/**
 * Modelo de datos y Datos_Iniciales (Anexo A).
 * Módulo: data — cargado como script clásico para funcionar con file://.
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});

  const CATEGORIAS = ["Software", "Hardware", "Acceso", "Otro"];
  const PRIORIDADES = ["Alta", "Media", "Baja"];
  const ESTADOS = ["Pendiente", "En proceso", "Finalizada"];

  const DATOS_INICIALES_BASE = [
    {
      solicitante: "Laura Gómez",
      correo: "lgomez@unal.edu.co",
      categoria: "Software",
      descripcion: "No puede ingresar al aplicativo de Cursos Libres.",
      prioridad: "Alta",
      estado: "Pendiente",
    },
    {
      solicitante: "Carlos Ruiz",
      correo: "cruiz@unal.edu.co",
      categoria: "Hardware",
      descripcion: "El equipo del salón no reconoce el teclado.",
      prioridad: "Media",
      estado: "En proceso",
    },
    {
      solicitante: "María Torres",
      correo: "mtorres@unal.edu.co",
      categoria: "Acceso",
      descripcion: "Solicita recuperación de acceso a la App UIFCE.",
      prioridad: "Alta",
      estado: "Pendiente",
    },
    {
      solicitante: "Julián Pérez",
      correo: "jperez@unal.edu.co",
      categoria: "Otro",
      descripcion: "Requiere orientación para publicar un documento.",
      prioridad: "Baja",
      estado: "Finalizada",
    },
    {
      solicitante: "Andrea Silva",
      correo: "asilva@unal.edu.co",
      categoria: "Software",
      descripcion: "El formulario de inscripción no carga correctamente.",
      prioridad: "Media",
      estado: "Pendiente",
    },
    {
      solicitante: "Felipe Rojas",
      correo: "frojas@unal.edu.co",
      categoria: "Hardware",
      descripcion: "El proyector pierde señal durante las clases.",
      prioridad: "Alta",
      estado: "En proceso",
    },
  ];

  function generarId() {
    const aleatorio = Math.random().toString(36).slice(2, 8);
    return "s-" + Date.now() + "-" + aleatorio;
  }

  function crearSolicitud(datos) {
    return {
      id: generarId(),
      solicitante: datos.solicitante,
      correo: datos.correo,
      categoria: datos.categoria,
      descripcion: datos.descripcion,
      prioridad: datos.prioridad,
      estado: datos.estado || "Pendiente",
      fechaCreacion: new Date().toISOString(),
    };
  }

  function obtenerDatosIniciales() {
    return DATOS_INICIALES_BASE.map(function (item) {
      return crearSolicitud({
        solicitante: item.solicitante,
        correo: item.correo,
        categoria: item.categoria,
        descripcion: item.descripcion,
        prioridad: item.prioridad,
        estado: item.estado,
      });
    });
  }

  function esSolicitudValida(valor) {
    if (valor === null || typeof valor !== "object") return false;
    if (typeof valor.id !== "string" || valor.id.trim() === "") return false;
    if (typeof valor.solicitante !== "string") return false;
    if (typeof valor.correo !== "string") return false;
    if (typeof valor.descripcion !== "string") return false;
    if (
      typeof valor.fechaCreacion !== "string" ||
      Number.isNaN(Date.parse(valor.fechaCreacion))
    ) {
      return false;
    }
    if (CATEGORIAS.indexOf(valor.categoria) === -1) return false;
    if (PRIORIDADES.indexOf(valor.prioridad) === -1) return false;
    if (ESTADOS.indexOf(valor.estado) === -1) return false;
    return true;
  }

  UIFCE.data = {
    CATEGORIAS: CATEGORIAS,
    PRIORIDADES: PRIORIDADES,
    ESTADOS: ESTADOS,
    crearSolicitud: crearSolicitud,
    obtenerDatosIniciales: obtenerDatosIniciales,
    esSolicitudValida: esSolicitudValida,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
