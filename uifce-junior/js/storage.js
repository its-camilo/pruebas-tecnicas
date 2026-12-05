/**
 * Persistencia en localStorage con manejo de datos corruptos.
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});
  const data = UIFCE.data;
  const STORAGE_KEY = "uifce.solicitudes";

  function obtenerStorage() {
    if (typeof global.localStorage !== "undefined") {
      return global.localStorage;
    }
    throw new Error("localStorage no está disponible en este entorno.");
  }

  function guardarSolicitudes(solicitudes) {
    try {
      obtenerStorage().setItem(STORAGE_KEY, JSON.stringify(solicitudes));
      return { ok: true };
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo guardar en el almacenamiento local.";
      return { ok: false, error: mensaje };
    }
  }

  function cargarSolicitudes() {
    const storage = obtenerStorage();
    const crudo = storage.getItem(STORAGE_KEY);

    if (crudo === null) {
      const iniciales = data.obtenerDatosIniciales();
      guardarSolicitudes(iniciales);
      return { solicitudes: iniciales, error: null };
    }

    try {
      const parseado = JSON.parse(crudo);
      if (
        !Array.isArray(parseado) ||
        !parseado.every(data.esSolicitudValida)
      ) {
        const iniciales = data.obtenerDatosIniciales();
        return {
          solicitudes: iniciales,
          error:
            "Los datos almacenados no son una lista válida de solicitudes. Se muestran los datos iniciales.",
        };
      }
      return { solicitudes: parseado, error: null };
    } catch (e) {
      const iniciales = data.obtenerDatosIniciales();
      return {
        solicitudes: iniciales,
        error:
          "No se pudieron interpretar los datos almacenados. Se muestran los datos iniciales.",
      };
    }
  }

  function restablecerDatosIniciales() {
    const iniciales = data.obtenerDatosIniciales();
    guardarSolicitudes(iniciales);
    return iniciales;
  }

  UIFCE.storage = {
    STORAGE_KEY: STORAGE_KEY,
    guardarSolicitudes: guardarSolicitudes,
    cargarSolicitudes: cargarSolicitudes,
    restablecerDatosIniciales: restablecerDatosIniciales,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
