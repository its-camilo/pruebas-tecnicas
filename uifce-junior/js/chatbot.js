/**
 * Uifcito — chatbot emergente local para registrar solicitudes de soporte.
 * Sin APIs externas: funciona abriendo index.html (file://).
 */
(function (global) {
  const UIFCE = (global.UIFCE = global.UIFCE || {});

  const estado = {
    abierto: false,
    ocupado: false,
    paso: "nombre",
    datos: {
      nombre: "",
      correo: "",
      problema: "",
      categoria: "Software",
      prioridad: "Media",
    },
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function escapar(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inferirCategoria(texto) {
    const t = texto.toLowerCase();
    if (/teclado|mouse|monitor|proyector|impresora|equipo|hardware|cable|pc|computador/.test(t))
      return "Hardware";
    if (/acceso|contraseñ|password|login|ingresar|cuenta|permiso/.test(t))
      return "Acceso";
    if (/software|aplicativo|sistema|formulario|navegador|excel|app|plataforma/.test(t))
      return "Software";
    return "Otro";
  }

  function inferirPrioridad(texto) {
    const t = texto.toLowerCase();
    if (
      /urgente|crítico|critico|no puedo|bloquea|caído|caido|inmediato|no enciende|no se enciende|se apaga/.test(
        t,
      )
    )
      return "Alta";
    if (/cuando pueda|duda|orientación|orientacion|consulta leve/.test(t))
      return "Baja";
    return "Media";
  }

  function pareceFueraDeTema(paso, texto) {
    const t = String(texto || "").trim().toLowerCase();
    if (!t) return true;

    const fuera = [
      "clima",
      "chiste",
      "política",
      "politica",
      "fútbol",
      "futbol",
      "receta",
      "quién eres",
      "quien eres",
      "hola gpt",
      "openai",
      "escribe un poema",
      "código en python",
      "codigo en python",
      "traduce",
      "cuéntame un",
      "cuentame un",
    ];
    for (let i = 0; i < fuera.length; i += 1) {
      if (t.indexOf(fuera[i]) !== -1) return true;
    }

    if (paso === "nombre") {
      if (/[¿?]/.test(t)) return true;
      if (/^(hola|buenas|hey)\b/.test(t) && t.split(/\s+/).length <= 2) {
        return true;
      }
      const palabras = t.split(/\s+/).filter(Boolean);
      if (palabras.length > 6) return true;
      if (/\d{4,}/.test(t)) return true;
    }

    if (paso === "correo") {
      if (/[¿?]/.test(t) && t.indexOf("@") === -1) return true;
    }

    if (paso === "problema") {
      if (
        /^(qué|que|quién|quien|cuál|cual|por qué|porque)\b/.test(t) &&
        t.length < 20
      ) {
        return true;
      }
    }

    return false;
  }

  function validarPasoLocal(paso, texto) {
    const valor = String(texto || "").trim();
    if (!valor) {
      return { ok: false, error: "Necesito una respuesta para continuar." };
    }

    if (pareceFueraDeTema(paso, valor)) {
      return {
        ok: false,
        error:
          "Solo puedo ayudarte a registrar una solicitud de soporte UIFCE. " +
          (paso === "nombre"
            ? "Dime tu nombre, por favor."
            : paso === "correo"
              ? "Necesito tu correo (ejemplo: usuario@unal.edu.co)."
              : "Descríbeme el problema técnico (10 a 200 caracteres)."),
      };
    }

    if (paso === "nombre") {
      if (valor.length < 2) {
        return { ok: false, error: "El nombre debe tener al menos 2 caracteres." };
      }
      if (/@|https?:|www\./i.test(valor)) {
        return {
          ok: false,
          error: "Ahora necesito tu nombre, no un correo ni un enlace.",
        };
      }
      return { ok: true, valor: valor };
    }

    if (paso === "correo") {
      if (!UIFCE.business.esCorreoValido(valor)) {
        return {
          ok: false,
          error:
            "Ese correo no tiene un formato válido (ejemplo: usuario@unal.edu.co).",
        };
      }
      return { ok: true, valor: valor };
    }

    if (paso === "problema") {
      if (!UIFCE.business.esDescripcionValida(valor)) {
        return {
          ok: false,
          error: "La descripción debe tener entre 10 y 200 caracteres.",
        };
      }
      return { ok: true, valor: valor };
    }

    return { ok: false, error: "No puedo procesar eso en este momento." };
  }

  function mensajePaso(paso) {
    if (paso === "nombre") {
      return "¡Hola! Soy Uifcito. ¿Cómo te llamas?";
    }
    if (paso === "correo") {
      return (
        "Gracias, " +
        estado.datos.nombre +
        ". ¿Cuál es tu correo institucional o de contacto?"
      );
    }
    if (paso === "problema") {
      return "Perfecto. Cuéntame el problema de soporte (entre 10 y 200 caracteres).";
    }
    return "Revisa la tarjeta con tus datos y guarda la solicitud si todo está bien.";
  }

  function crearUi() {
    if ($("#uifcito-root")) return;

    const root = document.createElement("div");
    root.id = "uifcito-root";
    root.innerHTML =
      '<button type="button" id="uifcito-fab" class="uifcito-fab" aria-label="Abrir chat Uifcito" aria-expanded="false">' +
      '<span class="uifcito-fab-icon" aria-hidden="true"></span>' +
      "<span class=\"uifcito-fab-label\">Uifcito</span>" +
      "</button>" +
      '<section id="uifcito-panel" class="uifcito-panel" hidden aria-label="Chat Uifcito">' +
      '<header class="uifcito-header">' +
      "<div>" +
      '<p class="uifcito-kicker">Asistente UIFCE</p>' +
      "<h2>Uifcito</h2>" +
      "</div>" +
      '<button type="button" id="uifcito-cerrar" class="uifcito-cerrar" aria-label="Cerrar chat">×</button>' +
      "</header>" +
      '<div id="uifcito-mensajes" class="uifcito-mensajes" role="log" aria-live="polite"></div>' +
      '<div id="uifcito-tarjeta" class="uifcito-tarjeta" hidden></div>' +
      '<form id="uifcito-form" class="uifcito-form">' +
      '<label class="visually-hidden" for="uifcito-input">Mensaje</label>' +
      '<input id="uifcito-input" type="text" autocomplete="off" maxlength="200" placeholder="Escribe tu respuesta…" />' +
      '<button type="submit" class="uifcito-enviar">Enviar</button>' +
      "</form>" +
      "</section>";

    document.body.appendChild(root);

    $("#uifcito-fab").addEventListener("click", alternarPanel);
    $("#uifcito-cerrar").addEventListener("click", cerrarPanel);
    $("#uifcito-form").addEventListener("submit", onEnviar);
  }

  function alternarPanel() {
    if (estado.abierto) cerrarPanel();
    else abrirPanel();
  }

  function abrirPanel() {
    estado.abierto = true;
    const panel = $("#uifcito-panel");
    const fab = $("#uifcito-fab");
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    fab.classList.add("uifcito-fab-abierto");

    const mensajes = $("#uifcito-mensajes");
    if (mensajes && mensajes.childElementCount === 0) {
      agregarMensaje("bot", mensajePaso("nombre"));
    }

    const input = $("#uifcito-input");
    if (input) input.focus();
  }

  function cerrarPanel() {
    estado.abierto = false;
    const panel = $("#uifcito-panel");
    const fab = $("#uifcito-fab");
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    fab.classList.remove("uifcito-fab-abierto");
  }

  function agregarMensaje(rol, texto) {
    const caja = $("#uifcito-mensajes");
    if (!caja) return;
    const burbuja = document.createElement("div");
    burbuja.className =
      "uifcito-msg " + (rol === "user" ? "uifcito-msg-user" : "uifcito-msg-bot");
    burbuja.textContent = texto;
    caja.appendChild(burbuja);
    caja.scrollTop = caja.scrollHeight;
  }

  function setOcupado(valor) {
    estado.ocupado = valor;
    const input = $("#uifcito-input");
    const btn = $(".uifcito-enviar");
    if (input) input.disabled = valor || estado.paso === "resumen";
    if (btn) btn.disabled = valor || estado.paso === "resumen";
  }

  function renderTarjeta() {
    const nodo = $("#uifcito-tarjeta");
    const panel = $("#uifcito-panel");
    if (!nodo) return;

    const d = estado.datos;
    if (panel) panel.classList.add("uifcito-panel-con-tarjeta");
    nodo.hidden = false;
    nodo.innerHTML =
      '<p class="uifcito-tarjeta-titulo">Solicitud lista para guardar</p>' +
      '<dl class="uifcito-tarjeta-datos">' +
      "<div><dt>Solicitante</dt><dd>" +
      escapar(d.nombre) +
      "</dd></div>" +
      "<div><dt>Correo</dt><dd>" +
      escapar(d.correo) +
      "</dd></div>" +
      "<div><dt>Descripción</dt><dd>" +
      escapar(d.problema) +
      "</dd></div>" +
      "</dl>" +
      '<div class="uifcito-tarjeta-campos">' +
      "<label>Categoría<select id=\"uifcito-categoria\">" +
      UIFCE.data.CATEGORIAS.map(function (c) {
        return (
          "<option value=\"" +
          c +
          "\"" +
          (c === d.categoria ? " selected" : "") +
          ">" +
          c +
          "</option>"
        );
      }).join("") +
      "</select></label>" +
      "<label>Prioridad<select id=\"uifcito-prioridad\">" +
      UIFCE.data.PRIORIDADES.map(function (p) {
        return (
          "<option value=\"" +
          p +
          "\"" +
          (p === d.prioridad ? " selected" : "") +
          ">" +
          p +
          "</option>"
        );
      }).join("") +
      "</select></label>" +
      "</div>" +
      '<div class="uifcito-tarjeta-acciones">' +
      '<button type="button" id="uifcito-guardar" class="btn btn-primario">Guardar solicitud</button>' +
      '<button type="button" id="uifcito-reiniciar" class="btn btn-secundario">Nueva conversación</button>' +
      "</div>";

    $("#uifcito-guardar").addEventListener("click", guardarSolicitud);
    $("#uifcito-reiniciar").addEventListener("click", reiniciarConversacion);
    $("#uifcito-categoria").addEventListener("change", function (e) {
      estado.datos.categoria = e.target.value;
    });
    $("#uifcito-prioridad").addEventListener("change", function (e) {
      estado.datos.prioridad = e.target.value;
    });
  }

  function ocultarTarjeta() {
    const nodo = $("#uifcito-tarjeta");
    const panel = $("#uifcito-panel");
    if (panel) panel.classList.remove("uifcito-panel-con-tarjeta");
    if (!nodo) return;
    nodo.hidden = true;
    nodo.innerHTML = "";
  }

  function reiniciarConversacion() {
    estado.paso = "nombre";
    estado.datos = {
      nombre: "",
      correo: "",
      problema: "",
      categoria: "Software",
      prioridad: "Media",
    };
    const mensajes = $("#uifcito-mensajes");
    if (mensajes) mensajes.innerHTML = "";
    ocultarTarjeta();
    setOcupado(false);
    agregarMensaje("bot", mensajePaso("nombre"));
    const input = $("#uifcito-input");
    if (input) {
      input.value = "";
      input.focus();
    }
  }

  function guardarSolicitud() {
    if (!UIFCE.app || typeof UIFCE.app.registrarDesdeChatbot !== "function") {
      agregarMensaje("bot", "No pude conectar con el gestor para guardar.");
      return;
    }

    const cat = $("#uifcito-categoria");
    const pri = $("#uifcito-prioridad");
    if (cat) estado.datos.categoria = cat.value;
    if (pri) estado.datos.prioridad = pri.value;

    const resultado = UIFCE.app.registrarDesdeChatbot({
      solicitante: estado.datos.nombre,
      correo: estado.datos.correo,
      descripcion: estado.datos.problema,
      categoria: estado.datos.categoria,
      prioridad: estado.datos.prioridad,
    });

    if (!resultado.ok) {
      agregarMensaje(
        "bot",
        "No pude guardar la solicitud: " + (resultado.errores || []).join(" "),
      );
      return;
    }

    // Reinicio total del chat tras guardar con éxito
    reiniciarConversacion();
  }

  function avanzarConValor(valor) {
    if (estado.paso === "nombre") {
      estado.datos.nombre = valor;
      estado.paso = "correo";
      return mensajePaso("correo");
    }
    if (estado.paso === "correo") {
      estado.datos.correo = valor;
      estado.paso = "problema";
      return mensajePaso("problema");
    }
    if (estado.paso === "problema") {
      estado.datos.problema = valor;
      estado.datos.categoria = inferirCategoria(valor);
      estado.datos.prioridad = inferirPrioridad(valor);
      estado.paso = "resumen";
      return "Excelente. Armé una tarjeta con tus datos. Puedes ajustar categoría/prioridad y guardar.";
    }
    return "Ya tenemos los datos. Usa la tarjeta para guardar.";
  }

  function onEnviar(event) {
    event.preventDefault();
    if (estado.ocupado || estado.paso === "resumen") return;

    const input = $("#uifcito-input");
    const texto = input ? String(input.value || "").trim() : "";
    if (!texto) return;
    if (input) input.value = "";

    agregarMensaje("user", texto);
    setOcupado(true);

    const local = validarPasoLocal(estado.paso, texto);
    if (!local.ok) {
      agregarMensaje(
        "bot",
        local.error ||
          "Solo puedo ayudarte a registrar una solicitud de soporte.",
      );
      setOcupado(false);
      if (input) input.focus();
      return;
    }

    const reply = avanzarConValor(local.valor);
    agregarMensaje("bot", reply);

    if (estado.paso === "resumen") {
      renderTarjeta();
      const inputEl = $("#uifcito-input");
      if (inputEl) inputEl.disabled = true;
      const btn = $(".uifcito-enviar");
      if (btn) btn.disabled = true;
      estado.ocupado = false;
    } else {
      setOcupado(false);
      if (input) input.focus();
    }
  }

  function inicializarChatbot() {
    crearUi();
  }

  UIFCE.chatbot = {
    inicializar: inicializarChatbot,
    reiniciar: reiniciarConversacion,
    // API de prueba / inspección (sin DOM)
    validarPaso: validarPasoLocal,
    inferirCategoria: inferirCategoria,
    inferirPrioridad: inferirPrioridad,
    obtenerEstado: function () {
      return {
        paso: estado.paso,
        datos: Object.assign({}, estado.datos),
        abierto: estado.abierto,
        ocupado: estado.ocupado,
      };
    },
    establecerPaso: function (paso, datosParciales) {
      estado.paso = paso;
      if (datosParciales) {
        Object.assign(estado.datos, datosParciales);
      }
    },
    avanzarConValor: avanzarConValor,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
