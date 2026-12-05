/**
 * Validación del Formulario_de_Registro y máquina de estados.
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});
  const data = UIFCE.data;

  function esCorreoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  }

  function esDescripcionValida(descripcion) {
    const longitud = descripcion.length;
    return longitud >= 10 && longitud <= 200;
  }

  function validarFormularioSolicitud(datos) {
    const solicitante = String(datos.solicitante || "").trim();
    const correo = String(datos.correo || "").trim();
    const categoria = String(datos.categoria || "").trim();
    const descripcion = String(datos.descripcion || "").trim();
    const prioridad = String(datos.prioridad || "").trim();
    const errores = [];

    if (solicitante === "") {
      errores.push("El campo Solicitante es obligatorio.");
    }
    if (correo === "") {
      errores.push("El campo Correo es obligatorio.");
    } else if (!esCorreoValido(correo)) {
      errores.push("El Correo no tiene un formato válido.");
    }
    if (categoria === "") {
      errores.push("El campo Categoría es obligatorio.");
    } else if (data.CATEGORIAS.indexOf(categoria) === -1) {
      errores.push("La Categoría seleccionada no es válida.");
    }
    if (descripcion === "") {
      errores.push("El campo Descripción es obligatorio.");
    } else if (!esDescripcionValida(descripcion)) {
      errores.push("La Descripción debe tener entre 10 y 200 caracteres.");
    }
    if (prioridad === "") {
      errores.push("El campo Prioridad es obligatorio.");
    } else if (data.PRIORIDADES.indexOf(prioridad) === -1) {
      errores.push("La Prioridad seleccionada no es válida.");
    }

    if (errores.length > 0) {
      return { ok: false, errores: errores };
    }

    return {
      ok: true,
      datos: {
        solicitante: solicitante,
        correo: correo,
        categoria: categoria,
        descripcion: descripcion,
        prioridad: prioridad,
      },
    };
  }

  function siguienteEstado(estadoActual) {
    const indice = data.ESTADOS.indexOf(estadoActual);
    if (indice === -1 || indice === data.ESTADOS.length - 1) return null;
    return data.ESTADOS[indice + 1];
  }

  function cambiarEstado(solicitud, estadoDestino) {
    const esperado = siguienteEstado(solicitud.estado);
    if (esperado === null || estadoDestino !== esperado) {
      return { ok: false };
    }
    return {
      ok: true,
      solicitud: Object.assign({}, solicitud, { estado: estadoDestino }),
    };
  }

  UIFCE.business = {
    esCorreoValido: esCorreoValido,
    esDescripcionValida: esDescripcionValida,
    validarFormularioSolicitud: validarFormularioSolicitud,
    siguienteEstado: siguienteEstado,
    cambiarEstado: cambiarEstado,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
