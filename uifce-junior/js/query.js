/**
 * Filtrado y ordenamiento del Panel_de_Consulta.
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});

  const CRITERIOS_POR_DEFECTO = {
    estado: "Todos",
    categoria: "Todas",
    texto: "",
  };

  /** Orden de visualización: Alta → Media → Baja */
  const ORDEN_PRIORIDAD = { Alta: 0, Media: 1, Baja: 2 };

  function filtrarSolicitudes(solicitudes, criterios) {
    const texto = String(criterios.texto || "")
      .trim()
      .toLowerCase();

    return solicitudes.filter(function (solicitud) {
      const cumpleEstado =
        criterios.estado === "Todos" || solicitud.estado === criterios.estado;
      const cumpleCategoria =
        criterios.categoria === "Todas" ||
        solicitud.categoria === criterios.categoria;
      const cumpleTexto =
        texto === "" ||
        solicitud.solicitante.toLowerCase().indexOf(texto) !== -1 ||
        solicitud.correo.toLowerCase().indexOf(texto) !== -1 ||
        solicitud.descripcion.toLowerCase().indexOf(texto) !== -1;

      return cumpleEstado && cumpleCategoria && cumpleTexto;
    });
  }

  /**
   * Ordena por prioridad (Alta, Media, Baja) y, dentro de la misma,
   * por orden de creación (fechaCreacion ascendente; índice original como desempate).
   * No muta el arreglo recibido.
   * @param {object[]} solicitudes
   * @returns {object[]}
   */
  function ordenarSolicitudes(solicitudes) {
    return solicitudes
      .map(function (solicitud, indice) {
        return { solicitud: solicitud, indice: indice };
      })
      .sort(function (a, b) {
        const pa = ORDEN_PRIORIDAD[a.solicitud.prioridad];
        const pb = ORDEN_PRIORIDAD[b.solicitud.prioridad];
        const rankA = typeof pa === "number" ? pa : 99;
        const rankB = typeof pb === "number" ? pb : 99;
        if (rankA !== rankB) return rankA - rankB;

        const fechaA = Date.parse(a.solicitud.fechaCreacion);
        const fechaB = Date.parse(b.solicitud.fechaCreacion);
        const tA = Number.isNaN(fechaA) ? 0 : fechaA;
        const tB = Number.isNaN(fechaB) ? 0 : fechaB;
        if (tA !== tB) return tA - tB;

        return a.indice - b.indice;
      })
      .map(function (item) {
        return item.solicitud;
      });
  }

  UIFCE.query = {
    CRITERIOS_POR_DEFECTO: CRITERIOS_POR_DEFECTO,
    ORDEN_PRIORIDAD: ORDEN_PRIORIDAD,
    filtrarSolicitudes: filtrarSolicitudes,
    ordenarSolicitudes: ordenarSolicitudes,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
