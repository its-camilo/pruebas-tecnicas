/**
 * Funciones de renderizado: datos → HTML.
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});
  const business = UIFCE.business;

  const CLASES_PRIORIDAD = {
    Alta: "prioridad-alta",
    Media: "prioridad-media",
    Baja: "prioridad-baja",
  };

  const CLASES_ESTADO = {
    Pendiente: "estado-pendiente",
    "En proceso": "estado-en-proceso",
    Finalizada: "estado-finalizada",
  };

  function calcularIndicadores(solicitudes) {
    let pendiente = 0;
    let enProceso = 0;
    let finalizada = 0;

    for (let i = 0; i < solicitudes.length; i += 1) {
      const estado = solicitudes[i].estado;
      if (estado === "Pendiente") pendiente += 1;
      else if (estado === "En proceso") enProceso += 1;
      else if (estado === "Finalizada") finalizada += 1;
    }

    return {
      total: solicitudes.length,
      pendiente: pendiente,
      enProceso: enProceso,
      finalizada: finalizada,
    };
  }

  function claseVisualPrioridad(prioridad) {
    return CLASES_PRIORIDAD[prioridad] || "prioridad-desconocida";
  }

  function claseVisualEstado(estado) {
    return CLASES_ESTADO[estado] || "estado-desconocido";
  }

  function renderMensajeVacio(origen) {
    if (origen === "sin-resultados") {
      return '<p class="mensaje-vacio" role="status">No se encontraron solicitudes</p>';
    }
    return '<p class="mensaje-vacio" role="status">No hay solicitudes registradas.</p>';
  }

  function renderIndicadores(indicadores) {
    return (
      '<ul class="indicadores-lista" aria-label="Indicadores de solicitudes">' +
      '<li class="indicador">' +
      '<span class="indicador-valor" data-indicador="total">' +
      indicadores.total +
      "</span>" +
      '<span class="indicador-etiqueta">Total</span>' +
      "</li>" +
      '<li class="indicador indicador-pendiente">' +
      '<span class="indicador-valor" data-indicador="pendiente">' +
      indicadores.pendiente +
      "</span>" +
      '<span class="indicador-etiqueta">Pendiente</span>' +
      "</li>" +
      '<li class="indicador indicador-en-proceso">' +
      '<span class="indicador-valor" data-indicador="enProceso">' +
      indicadores.enProceso +
      "</span>" +
      '<span class="indicador-etiqueta">En proceso</span>' +
      "</li>" +
      '<li class="indicador indicador-finalizada">' +
      '<span class="indicador-valor" data-indicador="finalizada">' +
      indicadores.finalizada +
      "</span>" +
      '<span class="indicador-etiqueta">Finalizada</span>' +
      "</li>" +
      "</ul>"
    );
  }

  function escaparHtml(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Formatea fechaCreacion (ISO) a fecha y hora de Colombia (America/Bogota).
   * @param {string} fechaIso
   * @returns {string}
   */
  function formatearFechaColombia(fechaIso) {
    const fecha = new Date(fechaIso);
    if (Number.isNaN(fecha.getTime())) return "Fecha no disponible";

    try {
      return new Intl.DateTimeFormat("es-CO", {
        timeZone: "America/Bogota",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(fecha);
    } catch (e) {
      // Respaldo si Intl/timeZone no está disponible
      return fecha.toLocaleString("es-CO");
    }
  }

  function renderTarjetaSolicitud(solicitud) {
    const siguiente = business.siguienteEstado(solicitud.estado);
    const fechaColombia = formatearFechaColombia(solicitud.fechaCreacion);
    const accion = siguiente
      ? '<button type="button" class="btn-avanzar" data-id="' +
        escaparHtml(solicitud.id) +
        '" data-destino="' +
        escaparHtml(siguiente) +
        '">Pasar a ' +
        escaparHtml(siguiente) +
        "</button>"
      : "";

    return (
      '<article class="ticket" data-id="' +
      escaparHtml(solicitud.id) +
      '">' +
      '<div class="ticket-rail ' +
      claseVisualPrioridad(solicitud.prioridad) +
      '" aria-hidden="true"></div>' +
      '<div class="ticket-cuerpo">' +
      '<header class="ticket-cabecera">' +
      '<div class="ticket-identidad">' +
      '<h3 class="ticket-solicitante">' +
      escaparHtml(solicitud.solicitante) +
      "</h3>" +
      '<a class="ticket-correo" href="mailto:' +
      escaparHtml(solicitud.correo) +
      '">' +
      escaparHtml(solicitud.correo) +
      "</a>" +
      '<p class="ticket-fecha" title="Hora de Colombia (America/Bogota)">' +
      "<time datetime=\"" +
      escaparHtml(solicitud.fechaCreacion) +
      '\">Creada: ' +
      escaparHtml(fechaColombia) +
      "</time>" +
      "</p>" +
      "</div>" +
      '<span class="sello ' +
      claseVisualEstado(solicitud.estado) +
      '" aria-label="Estado ' +
      escaparHtml(solicitud.estado) +
      '">' +
      escaparHtml(solicitud.estado) +
      "</span>" +
      "</header>" +
      '<p class="ticket-descripcion">' +
      escaparHtml(solicitud.descripcion) +
      "</p>" +
      '<footer class="ticket-meta">' +
      '<span class="meta-chip">' +
      escaparHtml(solicitud.categoria) +
      "</span>" +
      '<span class="meta-chip ' +
      claseVisualPrioridad(solicitud.prioridad) +
      '">Prioridad ' +
      escaparHtml(solicitud.prioridad) +
      "</span>" +
      accion +
      "</footer>" +
      "</div>" +
      "</article>"
    );
  }

  function renderListadoSolicitudes(solicitudes, opciones) {
    const origen = opciones && opciones.origen;
    if (solicitudes.length === 0) {
      const tipoVacio =
        origen === "sin-resultados" ? "sin-resultados" : "sin-datos";
      return renderMensajeVacio(tipoVacio);
    }

    return (
      '<div class="listado-tickets" role="list">' +
      solicitudes.map(renderTarjetaSolicitud).join("") +
      "</div>"
    );
  }

  UIFCE.render = {
    calcularIndicadores: calcularIndicadores,
    claseVisualPrioridad: claseVisualPrioridad,
    claseVisualEstado: claseVisualEstado,
    renderMensajeVacio: renderMensajeVacio,
    renderIndicadores: renderIndicadores,
    renderListadoSolicitudes: renderListadoSolicitudes,
    formatearFechaColombia: formatearFechaColombia,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
