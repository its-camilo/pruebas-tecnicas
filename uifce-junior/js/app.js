/**
 * Controlador: orquesta DOM, estado en memoria y módulos de dominio.
 */
(function (global) {
  const UIFCE = global.UIFCE;
  const data = UIFCE.data;
  const storage = UIFCE.storage;
  const business = UIFCE.business;
  const query = UIFCE.query;
  const render = UIFCE.render;

  const estadoApp = {
    solicitudes: [],
    criterios: Object.assign({}, query.CRITERIOS_POR_DEFECTO),
  };

  function $(selector) {
    return document.querySelector(selector);
  }

  const TOAST_DURACION_MS = 4200;

  function mostrarAlerta(mensaje, tipo) {
    if (!mensaje) return;

    const stack = $("#toast-stack");
    if (!stack) return;

    const claseTipo = tipo === "error" || tipo === "exito" ? tipo : "info";
    const toast = document.createElement("div");
    toast.className = "toast toast-" + claseTipo;
    toast.setAttribute("role", claseTipo === "error" ? "alert" : "status");

    const texto = document.createElement("p");
    texto.className = "toast-mensaje";
    texto.textContent = mensaje;

    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "toast-cerrar";
    cerrar.setAttribute("aria-label", "Cerrar aviso");
    cerrar.textContent = "×";

    toast.appendChild(texto);
    toast.appendChild(cerrar);
    stack.appendChild(toast);

    // Forzar reflow para animar la entrada
    void toast.offsetWidth;
    toast.classList.add("toast-visible");

    let cerrado = false;
    function cerrarToast() {
      if (cerrado) return;
      cerrado = true;
      toast.classList.remove("toast-visible");
      toast.classList.add("toast-saliendo");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 280);
    }

    cerrar.addEventListener("click", cerrarToast);
    window.setTimeout(cerrarToast, TOAST_DURACION_MS);
  }

  function origenListado() {
    const def = query.CRITERIOS_POR_DEFECTO;
    const hayFiltro =
      estadoApp.criterios.estado !== def.estado ||
      estadoApp.criterios.categoria !== def.categoria ||
      String(estadoApp.criterios.texto || "").trim() !== "";

    if (estadoApp.solicitudes.length === 0 && !hayFiltro) return "sin-datos";
    return "sin-resultados";
  }

  function sincronizarControlesConsulta() {
    const estado = $("#filtro-estado");
    const categoria = $("#filtro-categoria");
    const texto = $("#filtro-texto");
    if (estado) estado.value = estadoApp.criterios.estado;
    if (categoria) categoria.value = estadoApp.criterios.categoria;
    if (texto) texto.value = estadoApp.criterios.texto;
  }

  function renderizar() {
    const indicadores = render.calcularIndicadores(estadoApp.solicitudes);
    const filtradas = query.filtrarSolicitudes(
      estadoApp.solicitudes,
      estadoApp.criterios,
    );
    const ordenadas = query.ordenarSolicitudes(filtradas);

    const nodoIndicadores = $("#indicadores");
    const nodoListado = $("#listado-solicitudes");
    if (nodoIndicadores) {
      nodoIndicadores.innerHTML = render.renderIndicadores(indicadores);
    }
    if (nodoListado) {
      nodoListado.innerHTML = render.renderListadoSolicitudes(ordenadas, {
        origen: origenListado(),
      });
    }

    sincronizarControlesConsulta();
  }

  function leerCriteriosDesdeFormulario() {
    estadoApp.criterios = {
      estado: ($("#filtro-estado") && $("#filtro-estado").value) || "Todos",
      categoria:
        ($("#filtro-categoria") && $("#filtro-categoria").value) || "Todas",
      texto: ($("#filtro-texto") && $("#filtro-texto").value) || "",
    };
  }

  function persistirYRenderizar() {
    const resultado = storage.guardarSolicitudes(estadoApp.solicitudes);
    if (!resultado.ok) {
      mostrarAlerta(
        "No se pudo guardar en el almacenamiento local: " + resultado.error,
        "error",
      );
    }
    renderizar();
  }

  function limpiarFormularioRegistro() {
    const form = $("#formulario-registro");
    if (form) form.reset();
    const errores = $("#errores-formulario");
    if (errores) {
      errores.hidden = true;
      errores.innerHTML = "";
    }
  }

  function mostrarErroresFormulario(errores) {
    const caja = $("#errores-formulario");
    if (!caja) return;
    caja.hidden = false;
    caja.innerHTML =
      "<ul>" +
      errores.map(function (e) {
        return "<li>" + e + "</li>";
      }).join("") +
      "</ul>";
  }

  function onSubmitRegistro(event) {
    event.preventDefault();
    const form = event.currentTarget;

    const datos = {
      solicitante: form.solicitante.value,
      correo: form.correo.value,
      categoria: form.categoria.value,
      descripcion: form.descripcion.value,
      prioridad: form.prioridad.value,
    };

    const validacion = business.validarFormularioSolicitud(datos);
    if (!validacion.ok) {
      mostrarErroresFormulario(validacion.errores);
      mostrarAlerta("Revisa los campos del formulario.", "error");
      return;
    }

    const nueva = data.crearSolicitud(
      Object.assign({}, validacion.datos, { estado: "Pendiente" }),
    );
    estadoApp.solicitudes = estadoApp.solicitudes.concat([nueva]);
    limpiarFormularioRegistro();
    mostrarAlerta("Solicitud registrada.", "exito");
    persistirYRenderizar();
  }

  function onCambioConsulta() {
    leerCriteriosDesdeFormulario();
    renderizar();
  }

  function onRestablecerCriterios(event) {
    event.preventDefault();
    estadoApp.criterios = Object.assign({}, query.CRITERIOS_POR_DEFECTO);
    renderizar();
  }

  function onClickListado(event) {
    const boton = event.target.closest(".btn-avanzar");
    if (!boton) return;

    const id = boton.getAttribute("data-id");
    const destino = boton.getAttribute("data-destino");
    if (!id || !destino) return;

    let indice = -1;
    for (let i = 0; i < estadoApp.solicitudes.length; i += 1) {
      if (estadoApp.solicitudes[i].id === id) {
        indice = i;
        break;
      }
    }
    if (indice === -1) return;

    const resultado = business.cambiarEstado(
      estadoApp.solicitudes[indice],
      destino,
    );
    if (!resultado.ok) {
      mostrarAlerta("Ese cambio de estado no está permitido.", "error");
      return;
    }

    estadoApp.solicitudes = estadoApp.solicitudes.map(function (s, i) {
      return i === indice ? resultado.solicitud : s;
    });
    mostrarAlerta("Estado actualizado a " + destino + ".", "exito");
    persistirYRenderizar();
  }

  function onRestablecerDatos(event) {
    event.preventDefault();
    const confirmar = window.confirm(
      "¿Restablecer los datos iniciales? Se eliminarán las solicitudes actuales.",
    );
    if (!confirmar) return;

    estadoApp.solicitudes = storage.restablecerDatosIniciales();
    estadoApp.criterios = Object.assign({}, query.CRITERIOS_POR_DEFECTO);
    limpiarFormularioRegistro();
    mostrarAlerta("Datos iniciales restablecidos.", "exito");
    renderizar();
  }

  function registrarDesdeChatbot(datos) {
    const validacion = business.validarFormularioSolicitud({
      solicitante: datos.solicitante,
      correo: datos.correo,
      categoria: datos.categoria,
      descripcion: datos.descripcion,
      prioridad: datos.prioridad,
    });

    if (!validacion.ok) {
      return { ok: false, errores: validacion.errores };
    }

    const nueva = data.crearSolicitud(
      Object.assign({}, validacion.datos, { estado: "Pendiente" }),
    );
    estadoApp.solicitudes = estadoApp.solicitudes.concat([nueva]);
    persistirYRenderizar();
    mostrarAlerta("Solicitud registrada desde Uifcito.", "exito");
    return { ok: true, solicitud: nueva };
  }

  function inicializar() {
    const carga = storage.cargarSolicitudes();
    estadoApp.solicitudes = carga.solicitudes;
    estadoApp.criterios = Object.assign({}, query.CRITERIOS_POR_DEFECTO);

    if (carga.error) {
      mostrarAlerta(carga.error, "error");
    }

    const form = $("#formulario-registro");
    if (form) form.addEventListener("submit", onSubmitRegistro);

    const filtroEstado = $("#filtro-estado");
    const filtroCategoria = $("#filtro-categoria");
    const filtroTexto = $("#filtro-texto");
    const btnCriterios = $("#btn-restablecer-criterios");
    const listado = $("#listado-solicitudes");
    const btnDatos = $("#btn-restablecer-datos");

    if (filtroEstado) filtroEstado.addEventListener("change", onCambioConsulta);
    if (filtroCategoria)
      filtroCategoria.addEventListener("change", onCambioConsulta);
    if (filtroTexto) filtroTexto.addEventListener("input", onCambioConsulta);
    if (btnCriterios)
      btnCriterios.addEventListener("click", onRestablecerCriterios);
    if (listado) listado.addEventListener("click", onClickListado);
    if (btnDatos) btnDatos.addEventListener("click", onRestablecerDatos);

    UIFCE.app = {
      registrarDesdeChatbot: registrarDesdeChatbot,
    };

    if (UIFCE.chatbot && typeof UIFCE.chatbot.inicializar === "function") {
      UIFCE.chatbot.inicializar();
    }

    renderizar();
  }

  document.addEventListener("DOMContentLoaded", inicializar);
})(typeof globalThis !== "undefined" ? globalThis : window);
