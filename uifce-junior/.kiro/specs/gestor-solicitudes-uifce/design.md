# Documento de Diseño

## Overview

El Gestor de Solicitudes UIFCE es una aplicación web de página única (`index.html`) construida exclusivamente con HTML, CSS y JavaScript nativo (ES6+), sin frameworks, sin librerías externas y sin paso de construcción. La aplicación se ejecuta abriendo el archivo directamente en el navegador desde el sistema de archivos local, y persiste toda su información en `localStorage`.

El diseño organiza el código en módulos ES6 (archivos `.js` separados referenciados mediante `<script type="module">` con rutas relativas) con responsabilidades claramente diferenciadas:

- **Modelo de datos** (`data.js`): definición de la forma de una Solicitud y los Datos_Iniciales del Anexo A.
- **Persistencia** (`storage.js`): lectura/escritura en `localStorage`, con manejo de datos corruptos.
- **Lógica de negocio** (`business.js`): validación de formulario y máquina de estados de transición.
- **Consulta/filtrado** (`query.js`): filtrado combinado por Estado, Categoría y texto libre.
- **Renderizado** (`render.js`): funciones puras que transforman datos en fragmentos de DOM/HTML.
- **Controlador de aplicación** (`app.js`): orquesta eventos del DOM, conecta los módulos anteriores y mantiene el estado en memoria.

Esta separación responde directamente al Requisito 10 (organización modular) y facilita que cada módulo de lógica pura (`business.js`, `query.js`, `storage.js`, `render.js`) sea testeable de forma aislada con pruebas basadas en propiedades, sin depender del DOM real salvo en `render.js` (donde se prueban las funciones generadoras de marcado, no la interacción con el navegador).

## Architecture

### Diagrama de módulos

```mermaid
graph TD
    HTML[index.html] --> APP[app.js<br/>Controlador]
    APP --> DATA[data.js<br/>Modelo y Datos_Iniciales]
    APP --> STORAGE[storage.js<br/>Persistencia]
    APP --> BUSINESS[business.js<br/>Validación y Estados]
    APP --> QUERY[query.js<br/>Filtrado combinado]
    APP --> RENDER[render.js<br/>Renderizado DOM]
    STORAGE --> DATA
    BUSINESS --> DATA
    RENDER --> DATA
    STORAGE -.-> LS[(localStorage)]
```

- `data.js`, `business.js`, `query.js`, `storage.js` y `render.js` no acceden directamente al DOM más allá de recibir/entregar estructuras de datos o fragmentos de marcado; `render.js` genera nodos/HTML que `app.js` inserta en el documento.
- `app.js` es el único módulo que escucha eventos del DOM (`submit`, `click`, `input`, `change`, `DOMContentLoaded`) y el único que escribe en el árbol del documento.
- Todos los módulos son importados mediante `import`/`export` de ES6; no existe un paso de bundling.

### Flujo de arranque

```mermaid
sequenceDiagram
    participant Browser
    participant App as app.js
    participant Storage as storage.js
    participant Data as data.js
    participant Render as render.js

    Browser->>App: DOMContentLoaded
    App->>Storage: cargarSolicitudes()
    Storage->>Storage: leer localStorage
    alt No hay datos guardados
        Storage->>Data: obtenerDatosIniciales()
        Storage->>Storage: guardarSolicitudes(datosIniciales)
        Storage-->>App: { solicitudes: datosIniciales, error: null }
    else Datos guardados válidos
        Storage-->>App: { solicitudes: guardadas, error: null }
    else Datos guardados corruptos
        Storage->>Data: obtenerDatosIniciales()
        Storage-->>App: { solicitudes: datosIniciales, error: "..." }
    end
    App->>Render: render completo (listado, indicadores, panel de consulta)
    Render-->>App: fragmentos DOM
    App->>Browser: actualizar #app
```

### Flujo de cambio de estado

```mermaid
stateDiagram-v2
    [*] --> Pendiente
    Pendiente --> EnProceso: avanzarEstado()
    EnProceso --> Finalizada: avanzarEstado()
    Finalizada --> [*]
    Pendiente --> Pendiente: transición inválida (rechazada)
    EnProceso --> EnProceso: transición inválida (rechazada)
```

## Components and Interfaces

### `data.js`

Responsable únicamente de la forma de los datos y de los Datos_Iniciales fijos. No contiene lógica de validación ni de persistencia.

```js
// Categorías, prioridades y estados permitidos (fuente única de verdad)
export const CATEGORIAS = ["Software", "Hardware", "Acceso", "Otro"];
export const PRIORIDADES = ["Alta", "Media", "Baja"];
// Orden de la secuencia de Estado: el índice define el avance permitido
export const ESTADOS = ["Pendiente", "En proceso", "Finalizada"];

/**
 * @typedef {Object} Solicitud
 * @property {string} id            - Identificador único e inmutable.
 * @property {string} solicitante
 * @property {string} correo
 * @property {string} categoria     - Uno de CATEGORIAS.
 * @property {string} descripcion
 * @property {string} prioridad     - Uno de PRIORIDADES.
 * @property {string} estado        - Uno de ESTADOS.
 * @property {string} fechaCreacion - ISO 8601.
 */

// Fábrica: construye una Solicitud nueva asignando id y fechaCreacion.
export function crearSolicitud({ solicitante, correo, categoria, descripcion, prioridad, estado }) { /* ... */ }

// Devuelve una copia fresca de las 6 Solicitudes del Anexo A,
// cada una con id y fechaCreacion nuevos generados en el momento de la llamada.
export function obtenerDatosIniciales() { /* ... */ }

// Predicado de forma: verifica que un valor tenga todos los campos
// de Solicitud con tipos primitivos correctos y valores dentro de
// los enumerados permitidos (categoria, prioridad, estado).
export function esSolicitudValida(valor) { /* ... */ }
```

### `storage.js`

Responsable exclusivo de leer y escribir en `localStorage`, y de decidir cuándo recurrir a los Datos_Iniciales.

```js
export const STORAGE_KEY = "uifce.solicitudes";

/**
 * Serializa la lista de Solicitudes a JSON y la guarda en localStorage,
 * preservando el orden del arreglo recibido.
 * @param {Solicitud[]} solicitudes
 */
export function guardarSolicitudes(solicitudes) { /* ... */ }

/**
 * Lee y parsea la lista guardada.
 * @returns {{ solicitudes: Solicitud[], error: string|null }}
 * - Si no existe la clave: devuelve Datos_Iniciales (los guarda) y error null.
 * - Si existe y es una lista válida de Solicitudes: la devuelve tal cual, error null.
 * - Si existe pero no es interpretable como lista válida de Solicitudes
 *   (JSON inválido, no es arreglo, o algún elemento no cumple esSolicitudValida):
 *   devuelve Datos_Iniciales y un mensaje de error descriptivo.
 */
export function cargarSolicitudes() { /* ... */ }

/**
 * Reemplaza el contenido almacenado por un conjunto fresco de Datos_Iniciales
 * (nuevos id/fechaCreacion) y lo guarda.
 * @returns {Solicitud[]}
 */
export function restablecerDatosIniciales() { /* ... */ }
```

### `business.js`

Responsable de la validación del Formulario_de_Registro y de la máquina de estados de transición. No conoce el DOM.

```js
/**
 * Recorta espacios de solicitante, correo y descripcion, y valida los
 * cinco campos requeridos.
 * @param {{solicitante:string, correo:string, categoria:string, descripcion:string, prioridad:string}} datos
 * @returns {{ ok: true, datos: {solicitante:string, correo:string, categoria:string, descripcion:string, prioridad:string} }
 *          | { ok: false, errores: string[] }}
 */
export function validarFormularioSolicitud(datos) { /* ... */ }

// true si el string cumple estructura usuario@dominio.
export function esCorreoValido(correo) { /* ... */ }

// true si la longitud recortada está en [10, 200].
export function esDescripcionValida(descripcion) { /* ... */ }

/**
 * Devuelve el siguiente estado en la secuencia Pendiente -> En proceso ->
 * Finalizada, o null si el estado recibido es "Finalizada" o no es un
 * estado reconocido.
 * @param {string} estadoActual
 * @returns {string|null}
 */
export function siguienteEstado(estadoActual) { /* ... */ }

/**
 * Intenta transicionar una Solicitud al estadoDestino solicitado.
 * Sólo tiene éxito si estadoDestino === siguienteEstado(solicitud.estado).
 * No muta la Solicitud recibida; devuelve una nueva.
 * @param {Solicitud} solicitud
 * @param {string} estadoDestino
 * @returns {{ ok: true, solicitud: Solicitud } | { ok: false }}
 */
export function cambiarEstado(solicitud, estadoDestino) { /* ... */ }
```

### `query.js`

Responsable del filtrado combinado del Panel_de_Consulta.

```js
/**
 * @typedef {Object} CriteriosConsulta
 * @property {string} estado    - "Todos" | uno de ESTADOS
 * @property {string} categoria - "Todas" | uno de CATEGORIAS
 * @property {string} texto     - texto de búsqueda libre (puede ser "")
 */

// Criterios canónicos usados por la Acción de restablecimiento del Panel_de_Consulta.
export const CRITERIOS_POR_DEFECTO = { estado: "Todos", categoria: "Todas", texto: "" };

/**
 * Devuelve únicamente las Solicitudes que cumplen simultáneamente:
 * - estado === criterios.estado, o todas si criterios.estado === "Todos"
 * - categoria === criterios.categoria, o todas si criterios.categoria === "Todas"
 * - criterios.texto (case-insensitive, recortado) aparece como subcadena en
 *   solicitante, correo o descripcion, o todas si criterios.texto === ""
 * @param {Solicitud[]} solicitudes
 * @param {CriteriosConsulta} criterios
 * @returns {Solicitud[]}
 */
export function filtrarSolicitudes(solicitudes, criterios) { /* ... */ }
```

### `render.js`

Funciones puras: reciben datos y devuelven cadenas HTML o nodos DOM; no leen ni escriben `localStorage` ni escuchan eventos.

```js
// Cuenta total y por Estado. Se reutiliza tanto tras registrar como tras
// cambiar Estado, sin necesitar lógica adicional para "actualizar Indicadores".
export function calcularIndicadores(solicitudes) {
  // => { total, pendiente, enProceso, finalizada }
}

// Renderiza el listado de tarjetas/filas de Solicitud. Si la lista está
// vacía, delega en renderMensajeVacio(origen) según el contexto
// ("sin-datos" | "sin-resultados").
export function renderListadoSolicitudes(solicitudes, { origen }) { /* ... */ }

// Clase/etiqueta CSS distinta por cada valor de Prioridad (mapeo total e inyectivo).
export function claseVisualPrioridad(prioridad) { /* ... */ }

// Clase/etiqueta CSS distinta por cada valor de Estado (mapeo total e inyectivo).
export function claseVisualEstado(estado) { /* ... */ }

// Texto exacto "No se encontraron solicitudes" u otro mensaje de "sin datos".
export function renderMensajeVacio(origen) { /* ... */ }

export function renderIndicadores(indicadores) { /* ... */ }
```

### `app.js`

Controlador de la aplicación: mantiene `estadoApp = { solicitudes, criterios }` en memoria, conecta eventos del DOM con los módulos anteriores, y es responsable de volver a renderizar tras cada mutación (creación, cambio de Estado, cambio de filtros, restablecimiento). No contiene reglas de negocio ni de persistencia propias; delega en `business.js`, `storage.js` y `query.js`.

## Data Models

### Entidad Solicitud

| Campo | Tipo | Reglas |
|---|---|---|
| `id` | `string` | Único, inmutable, asignado por el Sistema al crear/cargar por primera vez. |
| `solicitante` | `string` | No vacío tras recortar espacios. |
| `correo` | `string` | No vacío tras recortar espacios; formato `usuario@dominio`. |
| `categoria` | `string` | Uno de `CATEGORIAS`. |
| `descripcion` | `string` | Longitud entre 10 y 200 caracteres tras recortar espacios. |
| `prioridad` | `string` | Uno de `PRIORIDADES`. |
| `estado` | `string` | Uno de `ESTADOS`; sólo avanza en la secuencia `Pendiente` → `En proceso` → `Finalizada`. |
| `fechaCreacion` | `string` (ISO 8601) | Asignada por el Sistema; usada para conservar el orden histórico. |

### Representación en `localStorage`

```json
{
  "uifce.solicitudes": [
    {
      "id": "s-1700000000000-a1b2c3",
      "solicitante": "Laura Gómez",
      "correo": "lgomez@unal.edu.co",
      "categoria": "Software",
      "descripcion": "No puede ingresar al aplicativo de Cursos Libres.",
      "prioridad": "Alta",
      "estado": "Pendiente",
      "fechaCreacion": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

El arreglo se serializa/deserializa con `JSON.stringify`/`JSON.parse`, preservando el orden de inserción (Requisito 7.4). El orden histórico del listado se determina por la posición en este arreglo (que corresponde al orden de creación), no por `fechaCreacion` en sí, evitando ambigüedad cuando dos Solicitudes se crean en el mismo instante.

### Estado en memoria de la aplicación (`app.js`)

```js
{
  solicitudes: Solicitud[],       // fuente de verdad en memoria, sincronizada con localStorage
  criterios: CriteriosConsulta,   // filtro por Estado, Categoría y texto vigentes
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Tras el prework de las 45 sub-cláusulas de aceptación, se consolidaron varias propiedades solapadas (p. ej. las de "actualizar Indicadores sin recargar" se cubren reutilizando `calcularIndicadores` sobre la lista tras cada mutación válida, en vez de escribir una propiedad separada por cada disparador). El resultado es el siguiente conjunto de propiedades no redundantes:

### Property 1: Round-trip de persistencia

*For any* lista válida de Solicitudes, guardarla en el Almacenamiento_Local y luego leerla nuevamente produce una lista equivalente en contenido y en el mismo orden que la lista original.

**Validates: Requirements 1.2, 7.1, 7.2, 7.3, 7.4**

### Property 2: Identificación única y fecha de creación en toda Solicitud creada o cargada

*For any* conjunto de datos de Solicitud válidos para creación (incluyendo los Datos_Iniciales), cada Solicitud resultante tiene un `id` no vacío, distinto del `id` de cualquier otra Solicitud del conjunto, y una `fechaCreacion` con formato de fecha válido.

**Validates: Requirements 1.4**

### Property 3: Los Datos_Iniciales del Anexo A se preservan exactamente

*For any* invocación de `obtenerDatosIniciales()`, el conjunto devuelto contiene exactamente las 6 Solicitudes del Anexo A con los valores de Solicitante, Correo, Categoría, Descripción, Prioridad y Estado especificados (sólo `id` y `fechaCreacion` varían entre invocaciones).

**Validates: Requirements 1.1, 1.3**

### Property 4: Toda Solicitud se renderiza con sus seis campos visibles

*For any* Solicitud válida, el marcado generado por `renderListadoSolicitudes` para esa Solicitud contiene el Solicitante, el Correo, la Categoría, la Descripción, la Prioridad y el Estado.

**Validates: Requirements 2.1**

### Property 5: Mapeo total e inyectivo de Prioridad y Estado a estilo visual

*For any* dos valores distintos de `PRIORIDADES`, `claseVisualPrioridad` devuelve clases/etiquetas distintas; *for any* dos valores distintos de `ESTADOS`, `claseVisualEstado` devuelve clases/etiquetas distintas.

**Validates: Requirements 2.2, 2.3**

### Property 6: Datos corruptos en Almacenamiento_Local siempre producen Datos_Iniciales y error

*For any* valor almacenado bajo `STORAGE_KEY` que no sea interpretable como una lista válida de Solicitudes (JSON inválido, no-arreglo, o arreglo con al menos un elemento que no cumpla `esSolicitudValida`), `cargarSolicitudes()` devuelve los Datos_Iniciales y un mensaje de error no nulo.

**Validates: Requirements 2.5**

### Property 7: Los Indicadores siempre reflejan el conteo real de la lista vigente

*For any* lista de Solicitudes, `calcularIndicadores(solicitudes).total` es igual a la longitud de la lista, y `pendiente` + `enProceso` + `finalizada` es igual al total, donde cada contador es igual a la cantidad de Solicitudes cuyo `estado` corresponde a ese valor.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**

### Property 8: Validación integral del Formulario_de_Registro

*For any* combinación de valores de entrada (solicitante, correo, categoría, descripción, prioridad), incluyendo cadenas vacías o compuestas solo de espacios, correos sin formato válido, y descripciones cuya longitud recortada sea menor a 10 o mayor a 200 caracteres: `validarFormularioSolicitud` rechaza la entrada devolviendo al menos un mensaje de error que identifica el campo problemático, si y solo si al menos uno de los campos es inválido según las reglas anteriores.

**Validates: Requirements 4.2, 4.3, 4.4**

### Property 9: Envío válido crea, recorta, persiste y limpia de forma consistente

*For any* combinación de valores de entrada que cumplen todas las reglas de validación (incluyendo casos con espacios al inicio/fin en solicitante, correo y descripción): `validarFormularioSolicitud` acepta la entrada; la Solicitud creada a partir de ella tiene Estado `Pendiente` y los campos de texto recortados (sin espacios al inicio ni al final); y tras agregarla a la lista vigente y guardarla, la lista persistida en el Almacenamiento_Local contiene esa Solicitud.

**Validates: Requirements 4.5, 4.6, 4.7**

### Property 10: Un registro rechazado no produce ningún efecto secundario

*For any* combinación de valores de entrada inválida según `validarFormularioSolicitud`, y *for any* estado previo de la lista de Solicitudes y del Almacenamiento_Local: tras el intento de registro, la lista en memoria, el contenido del Almacenamiento_Local y los Indicadores calculados permanecen idénticos a como estaban antes del intento.

**Validates: Requirements 3.7, 4.8**

### Property 11: La búsqueda de texto libre encuentra coincidencias parciales en los tres campos indicados

*For any* Solicitud y *for any* subcadena no vacía extraída de su solicitante, correo o descripción, filtrar la lista que contiene esa Solicitud usando esa subcadena como texto de búsqueda (con `estado` = "Todos" y `categoria` = "Todas") incluye a esa Solicitud en el resultado.

**Validates: Requirements 5.3**

### Property 12: El filtrado combinado equivale a la intersección de los tres criterios individuales

*For any* lista de Solicitudes y *for any* combinación de criterios (Estado, Categoría, texto), el resultado de `filtrarSolicitudes` es exactamente el subconjunto de Solicitudes que cumple simultáneamente el criterio de Estado, el criterio de Categoría y el criterio de texto, evaluados de forma independiente mediante un predicado de referencia.

**Validates: Requirements 5.4, 5.8**

### Property 13: El restablecimiento de criterios de consulta converge siempre al estado canónico

*For any* combinación previa de criterios del Panel_de_Consulta (cualquier Estado, cualquier Categoría, cualquier texto), aplicar la acción de restablecimiento de criterios produce exactamente `CRITERIOS_POR_DEFECTO` (`Todos`, `Todas`, `""`).

**Validates: Requirements 5.5**

### Property 14: El mensaje "No se encontraron solicitudes" se muestra si y solo si el filtrado es vacío

*For any* lista de Solicitudes y *for any* combinación de criterios de consulta, el resultado de renderizado muestra el mensaje exacto "No se encontraron solicitudes" si y solo si `filtrarSolicitudes(solicitudes, criterios)` es una lista vacía; en caso contrario, muestra las Solicitudes filtradas y oculta dicho mensaje.

**Validates: Requirements 5.6, 5.7**

### Property 15: La siguiente acción de cambio de Estado sigue exactamente la secuencia definida

*For any* Solicitud con Estado `Pendiente`, `siguienteEstado` devuelve `En proceso`; *for any* Solicitud con Estado `En proceso`, devuelve `Finalizada`; *for any* Solicitud con Estado `Finalizada`, devuelve `null` (ninguna acción disponible).

**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

### Property 16: Sólo la transición al siguiente Estado de la secuencia tiene éxito

*For any* Solicitud y *for any* Estado destino (incluyendo estados no válidos, el mismo estado actual, saltos hacia adelante, o retrocesos en la secuencia): `cambiarEstado(solicitud, estadoDestino)` tiene éxito si y solo si `estadoDestino === siguienteEstado(solicitud.estado)`; cuando no tiene éxito, el Estado de la Solicitud devuelta (o de la original, si no se devuelve una nueva) permanece sin cambios, y `calcularIndicadores` sobre la lista resultante coincide con el de la lista previa a la transición.

**Validates: Requirements 6.5, 6.6**

### Property 17: El restablecimiento de datos siempre produce exactamente los Datos_Iniciales

*For any* contenido previo del Almacenamiento_Local (válido, vacío o corrupto), tras confirmar la Acción_de_Restablecimiento, el Almacenamiento_Local contiene exactamente las 6 Solicitudes del Anexo A (con `id` y `fechaCreacion` frescos), independientemente del contenido previo.

**Validates: Requirements 7.7**

### Property 18: Cancelar el restablecimiento nunca modifica el Almacenamiento_Local

*For any* contenido previo del Almacenamiento_Local (válido, vacío o corrupto), si el Usuario cancela la confirmación de la Acción_de_Restablecimiento, el contenido del Almacenamiento_Local después del intento es idéntico, campo por campo, al contenido previo.

**Validates: Requirements 7.8**

## Error Handling

| Escenario | Módulo responsable | Manejo |
|---|---|---|
| `localStorage` no contiene la clave `uifce.solicitudes` | `storage.js` | Se generan los Datos_Iniciales (Anexo A), se guardan y se devuelven sin marcar error. |
| El valor guardado no es JSON parseable | `storage.js` | `JSON.parse` se envuelve en `try/catch`; se captura la excepción, se recurre a Datos_Iniciales y se devuelve un mensaje de error descriptivo. |
| El valor parseado no es un arreglo, o algún elemento no cumple `esSolicitudValida` | `storage.js` | Se recurre a Datos_Iniciales y se devuelve un mensaje de error descriptivo, sin lanzar excepciones hacia `app.js`. |
| `localStorage.setItem` lanza excepción (p. ej. cuota excedida o almacenamiento deshabilitado) | `storage.js` | Se captura la excepción; `app.js` mantiene el estado en memoria y muestra un mensaje de error de persistencia, sin interrumpir la sesión en curso. |
| Envío del Formulario_de_Registro con campos vacíos, correo inválido o descripción fuera de rango | `business.js` | `validarFormularioSolicitud` devuelve `{ ok: false, errores }`; `app.js` muestra los mensajes sin modificar la lista de Solicitudes ni el Almacenamiento_Local. |
| Intento de cambio de Estado que no corresponde al siguiente en la secuencia | `business.js` | `cambiarEstado` devuelve `{ ok: false }`; `app.js` no muta la Solicitud ni vuelve a guardar, y puede mostrar un mensaje informativo. |
| Filtro/búsqueda sin resultados | `query.js` / `render.js` | `filtrarSolicitudes` devuelve una lista vacía; `render.js` interpreta la lista vacía en contexto de filtrado activo como "sin-resultados" y muestra el mensaje exacto "No se encontraron solicitudes" (distinto del mensaje de "sin-datos" cuando el listado completo está vacío, Requisito 2.4). |
| Cancelación de la confirmación de la Acción_de_Restablecimiento | `app.js` | No se invoca `restablecerDatosIniciales`; el Almacenamiento_Local y el estado en memoria quedan sin modificación. |

## Testing Strategy

**Enfoque dual**: pruebas unitarias para ejemplos concretos, casos de borde y flujos de interacción específicos; pruebas basadas en propiedades (PBT) para las reglas universales identificadas en la sección de Correctness Properties. Se utilizará **fast-check** (biblioteca de PBT para JavaScript, sin dependencias de build) importada como módulo ES6 en los archivos de prueba, ejecutada con un runner ligero (por ejemplo Node.js con `node --test` o `mocha`, sin necesidad de un paso de build para el propio código de la aplicación). Cada prueba de propiedad se configura con un mínimo de 100 ejecuciones (`numRuns: 100` o superior) y se etiqueta referenciando la propiedad correspondiente del diseño.

Formato de etiquetado exigido en cada prueba de propiedad:
`// Feature: gestor-solicitudes-uifce, Property {número}: {texto de la propiedad}`

### Pruebas unitarias (ejemplos y casos concretos)

- Carga inicial exacta de las 6 Solicitudes del Anexo A cuando `localStorage` está vacío (Requirements 1.1, 1.3).
- Mensaje mostrado cuando el listado completo no tiene ninguna Solicitud (Requirement 2.4).
- Flujo de confirmación de la Acción_de_Restablecimiento: se solicita confirmación antes de eliminar (Requirement 7.6).
- Casos de borde exactos de longitud de Descripción: 9, 10, 200 y 201 caracteres tras recortar espacios (Requirement 4.4), como complemento dirigido a la Property 8.
- Integración de `app.js`: verificar que un `submit` del Formulario_de_Registro con datos válidos termina disparando `guardarSolicitudes` y una nueva llamada de renderizado, y que un `click` en la acción de avance de Estado hace lo mismo para la Solicitud correspondiente.

### Pruebas basadas en propiedades

Cada una de las 18 propiedades de la sección Correctness Properties se implementa como una única prueba de propiedad con fast-check:

| Property | Módulo bajo prueba | Generadores clave |
|---|---|---|
| 1 | `storage.js` | Arreglos de Solicitudes válidas (arbitrarios compuestos a partir de los enumerados de `data.js`) |
| 2 | `data.js` | Conjuntos de datos válidos de creación, incluyendo listas de tamaño variable |
| 3 | `data.js` | N/A (invocación repetida, se verifica invariancia de contenido) |
| 4 | `render.js` | Solicitudes arbitrarias válidas |
| 5 | `render.js` | Pares de valores distintos de `PRIORIDADES` / `ESTADOS` |
| 6 | `storage.js` | Valores corruptos arbitrarios: JSON malformado, no-arreglos, arreglos con elementos con campos faltantes o tipos incorrectos |
| 7 | `render.js` | Arreglos arbitrarios de Solicitudes con `estado` arbitrario |
| 8 | `business.js` | Combinaciones arbitrarias de campos válidos/inválidos, incluyendo cadenas de sólo espacios y correos malformados |
| 9 | `business.js`, `data.js`, `storage.js` | Combinaciones arbitrarias de campos válidos con espacios variables al inicio/fin |
| 10 | `business.js`, `storage.js` | Combinaciones arbitrarias inválidas + estado previo arbitrario de lista/almacenamiento |
| 11 | `query.js` | Solicitudes arbitrarias + subcadenas extraídas de sus propios campos de texto |
| 12 | `query.js` | Listas arbitrarias de Solicitudes + combinaciones arbitrarias de criterios |
| 13 | `query.js` | Combinaciones arbitrarias de criterios previos |
| 14 | `query.js`, `render.js` | Listas arbitrarias de Solicitudes + combinaciones arbitrarias de criterios |
| 15 | `business.js` | Los 3 valores de `ESTADOS` |
| 16 | `business.js` | Pares arbitrarios (estadoActual, estadoDestino) incluyendo valores fuera de `ESTADOS` |
| 17 | `storage.js` | Contenido previo arbitrario (válido, vacío o corrupto) |
| 18 | `storage.js` | Contenido previo arbitrario (válido, vacío o corrupto) |

Los módulos `storage.js` bajo prueba con PBT usarán un mock en memoria de la API de `localStorage` (mismo contrato: `getItem`/`setItem`/`removeItem`) para evitar dependencias del entorno del navegador y mantener las 100+ iteraciones de bajo costo.
