# Implementation Plan: Gestor de Solicitudes UIFCE

## Overview

Se implementa una SPA en HTML/CSS/JavaScript ES6 nativo (sin frameworks, sin build), organizada en los módulos definidos en el diseño (`data.js`, `storage.js`, `business.js`, `query.js`, `render.js`, `app.js`). El plan sigue el orden de dependencias del diagrama de módulos: primero `data.js` (fuente de tipos/constantes/Datos_Iniciales), luego `storage.js`, `business.js` y `render.js` (que dependen de `data.js`), en paralelo `query.js` (sin dependencia de `data.js`), y finalmente el marcado/estilos y el controlador `app.js` que integra todo. Las pruebas usan **fast-check** (PBT) y **`node --test`** (unitarias/integración), sin paso de build. Cada una de las 18 Correctness Properties del diseño se implementa como una prueba de propiedad independiente, ubicada junto a la implementación que valida.

## Tasks

- [ ] 1. Configurar estructura del proyecto y herramientas de prueba
  - [ ] 1.1 Crear estructura de carpetas y esqueleto de `index.html`
    - Crear `index.html` con la estructura básica (`<head>`, contenedor `#app`, `<script type="module" src="./js/app.js">`)
    - Crear carpetas `js/`, `css/`, `tests/`, `tests/helpers/`
    - _Requirements: 9.1, 9.2, 9.4, 10.2_
  - [ ] 1.2 Configurar herramientas de prueba y mock de `localStorage`
    - Crear `package.json` con `"type": "module"`, dependencia de desarrollo `fast-check` y script `test` que ejecute `node --test`
    - Crear `tests/helpers/localStorageMock.js`: implementación en memoria con el mismo contrato (`getItem`/`setItem`/`removeItem`) para pruebas de `storage.js`
    - _Requirements: 9.2, 9.4_

- [ ] 2. Implementar modelo de datos (`js/data.js`)
  - [ ] 2.1 Implementar constantes y forma de la Solicitud
    - Definir `CATEGORIAS`, `PRIORIDADES`, `ESTADOS`
    - Implementar `crearSolicitud({...})` (asigna `id` único y `fechaCreacion` ISO 8601)
    - Implementar `esSolicitudValida(valor)` (predicado de forma y enumerados)
    - _Requirements: 1.4, 2.2, 2.3, 10.1, 10.3_
  - [ ] 2.2 Checkpoint intermedio de datos - Datos_Iniciales
    - Implementar `obtenerDatosIniciales()` devolviendo las 6 Solicitudes exactas del Anexo A con `id`/`fechaCreacion` frescos en cada llamada
    - _Requirements: 1.1, 1.3_
  - [ ]* 2.3 Escribir prueba de propiedad para identificación única y fecha de creación
    - **Property 2: Identificación única y fecha de creación en toda Solicitud creada o cargada**
    - **Validates: Requirements 1.4**
    - Archivo: `tests/data.property2.test.js`
  - [ ]* 2.4 Escribir prueba de propiedad para preservación exacta de Datos_Iniciales
    - **Property 3: Los Datos_Iniciales del Anexo A se preservan exactamente**
    - **Validates: Requirements 1.1, 1.3**
    - Archivo: `tests/data.property3.test.js`

- [ ] 3. Checkpoint - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implementar consulta/filtrado (`js/query.js`)
  - [ ] 4.1 Implementar criterios por defecto y `filtrarSolicitudes`
    - Definir `CRITERIOS_POR_DEFECTO`
    - Implementar `filtrarSolicitudes(solicitudes, criterios)` con filtro combinado por Estado, Categoría y texto libre (case-insensitive, recortado) sobre solicitante/correo/descripcion
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [ ]* 4.2 Escribir prueba de propiedad para coincidencias parciales de texto libre
    - **Property 11: La búsqueda de texto libre encuentra coincidencias parciales en los tres campos indicados**
    - **Validates: Requirements 5.3**
    - Archivo: `tests/query.property11.test.js`
  - [ ]* 4.3 Escribir prueba de propiedad para filtrado combinado como intersección
    - **Property 12: El filtrado combinado equivale a la intersección de los tres criterios individuales**
    - **Validates: Requirements 5.4, 5.8**
    - Archivo: `tests/query.property12.test.js`
  - [ ]* 4.4 Escribir prueba de propiedad para convergencia del restablecimiento de criterios
    - **Property 13: El restablecimiento de criterios de consulta converge siempre al estado canónico**
    - **Validates: Requirements 5.5**
    - Archivo: `tests/query.property13.test.js`

- [ ] 5. Implementar estructura de la interfaz (`index.html` y `css/styles.css`)
  - [ ] 5.1 Construir el marcado del Formulario_de_Registro, Panel_de_Consulta, listado e Indicadores
    - Añadir a `index.html` los campos del Formulario_de_Registro (solicitante, correo, categoría, descripción, prioridad), los controles del Panel_de_Consulta (filtro Estado, filtro Categoría, búsqueda de texto, acción de restablecer criterios), el contenedor del listado y el contenedor de Indicadores
    - _Requirements: 4.1, 5.1, 5.2, 5.3, 8.1, 10.2_
  - [ ] 5.2 Implementar estilos institucionales y responsivos
    - Crear `css/styles.css` con jerarquía visual, paleta de colores y tipografía consistentes, diferenciación visual de mensajes de error/éxito, y adaptación de la distribución para escritorio, tableta y móvil sin desplazamiento horizontal
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 6. Checkpoint - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implementar persistencia (`js/storage.js`)
  - [ ] 7.1 Implementar lectura/escritura en `localStorage` con manejo de datos corruptos
    - Definir `STORAGE_KEY`
    - Implementar `guardarSolicitudes(solicitudes)` preservando el orden del arreglo
    - Implementar `cargarSolicitudes()`: sin clave guardada usa y persiste Datos_Iniciales; con lista válida la devuelve tal cual; con datos corruptos (JSON inválido, no-arreglo, o elemento inválido según `esSolicitudValida`) devuelve Datos_Iniciales y un mensaje de error descriptivo
    - Implementar `restablecerDatosIniciales()` devolviendo y guardando un conjunto fresco de Datos_Iniciales
    - _Requirements: 1.1, 1.2, 2.5, 7.1, 7.2, 7.3, 7.5_
  - [ ]* 7.2 Escribir prueba de propiedad de round-trip de persistencia
    - **Property 1: Round-trip de persistencia**
    - **Validates: Requirements 1.2, 7.1, 7.2, 7.3, 7.4**
    - Archivo: `tests/storage.property1.test.js`
  - [ ]* 7.3 Escribir prueba de propiedad para datos corruptos
    - **Property 6: Datos corruptos en Almacenamiento_Local siempre producen Datos_Iniciales y error**
    - **Validates: Requirements 2.5**
    - Archivo: `tests/storage.property6.test.js`
  - [ ]* 7.4 Escribir prueba de propiedad para restablecimiento de datos
    - **Property 17: El restablecimiento de datos siempre produce exactamente los Datos_Iniciales**
    - **Validates: Requirements 7.7**
    - Archivo: `tests/storage.property17.test.js`
  - [ ]* 7.5 Escribir prueba unitaria de carga inicial exacta con `localStorage` vacío
    - Verificar que `cargarSolicitudes()` sobre un `localStorage` vacío devuelve las 6 Solicitudes exactas del Anexo A y las persiste
    - _Requirements: 1.1, 1.3_
    - Archivo: `tests/storage.unit.test.js`

- [ ] 8. Checkpoint - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implementar lógica de negocio - validación (`js/business.js`)
  - [ ] 9.1 Implementar validación del Formulario_de_Registro
    - Implementar `esCorreoValido(correo)` y `esDescripcionValida(descripcion)`
    - Implementar `validarFormularioSolicitud(datos)`: recorta espacios de solicitante/correo/descripcion y valida los cinco campos requeridos, devolviendo `{ ok, datos }` o `{ ok: false, errores }`
    - _Requirements: 4.2, 4.3, 4.4, 4.5_
  - [ ]* 9.2 Escribir prueba de propiedad de validación integral del formulario
    - **Property 8: Validación integral del Formulario_de_Registro**
    - **Validates: Requirements 4.2, 4.3, 4.4**
    - Archivo: `tests/business.property8.test.js`
  - [ ]* 9.3 Escribir prueba unitaria de casos límite de longitud de descripción
    - Verificar longitudes recortadas de 9, 10, 200 y 201 caracteres
    - _Requirements: 4.4_
    - Archivo: `tests/business.unit-descripcion.test.js`

- [ ] 10. Implementar lógica de negocio - máquina de estados (`js/business.js`)
  - [ ] 10.1 Implementar transición de Estado
    - Implementar `siguienteEstado(estadoActual)` siguiendo la secuencia `Pendiente` → `En proceso` → `Finalizada`
    - Implementar `cambiarEstado(solicitud, estadoDestino)`, exitoso únicamente si `estadoDestino === siguienteEstado(solicitud.estado)`, sin mutar la Solicitud recibida
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  - [ ]* 10.2 Escribir prueba de propiedad de la secuencia de siguiente Estado
    - **Property 15: La siguiente acción de cambio de Estado sigue exactamente la secuencia definida**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**
    - Archivo: `tests/business.property15.test.js`
  - [ ]* 10.3 Escribir prueba de propiedad de transición exclusiva al siguiente Estado
    - **Property 16: Sólo la transición al siguiente Estado de la secuencia tiene éxito**
    - **Validates: Requirements 6.5, 6.6**
    - Archivo: `tests/business.property16.test.js`
  - [ ]* 10.4 Escribir prueba de propiedad de registro válido consistente
    - **Property 9: Envío válido crea, recorta, persiste y limpia de forma consistente**
    - **Validates: Requirements 4.5, 4.6, 4.7**
    - Combina `validarFormularioSolicitud` (`business.js`), `crearSolicitud` (`data.js`) y `guardarSolicitudes`/`cargarSolicitudes` (`storage.js`)
    - Archivo: `tests/business.property9.test.js`
  - [ ]* 10.5 Escribir prueba de propiedad de ausencia de efectos secundarios en registro rechazado
    - **Property 10: Un registro rechazado no produce ningún efecto secundario**
    - **Validates: Requirements 3.7, 4.8**
    - Archivo: `tests/business.property10.test.js`

- [ ] 11. Checkpoint - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Implementar renderizado - Indicadores (`js/render.js`)
  - [ ] 12.1 Implementar cálculo y renderizado de Indicadores
    - Implementar `calcularIndicadores(solicitudes)` devolviendo `{ total, pendiente, enProceso, finalizada }`
    - Implementar `renderIndicadores(indicadores)`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [ ]* 12.2 Escribir prueba de propiedad de conteo real de Indicadores
    - **Property 7: Los Indicadores siempre reflejan el conteo real de la lista vigente**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**
    - Archivo: `tests/render.property7.test.js`

- [ ] 13. Implementar renderizado - estilos visuales de Prioridad y Estado (`js/render.js`)
  - [ ] 13.1 Implementar mapeo visual de Prioridad y Estado
    - Implementar `claseVisualPrioridad(prioridad)` y `claseVisualEstado(estado)` con mapeo total e inyectivo a clases/etiquetas CSS
    - _Requirements: 2.2, 2.3_
  - [ ]* 13.2 Escribir prueba de propiedad de mapeo total e inyectivo
    - **Property 5: Mapeo total e inyectivo de Prioridad y Estado a estilo visual**
    - **Validates: Requirements 2.2, 2.3**
    - Archivo: `tests/render.property5.test.js`

- [ ] 14. Implementar renderizado - listado de Solicitudes (`js/render.js`)
  - [ ] 14.1 Implementar renderizado del listado y mensajes de vacío
    - Implementar `renderListadoSolicitudes(solicitudes, { origen })` mostrando los seis campos de cada Solicitud
    - Implementar `renderMensajeVacio(origen)` distinguiendo "sin-datos" de "sin-resultados" (mensaje exacto "No se encontraron solicitudes" para este último)
    - _Requirements: 2.1, 2.4, 5.6, 5.7_
  - [ ]* 14.2 Escribir prueba de propiedad de visibilidad de los seis campos
    - **Property 4: Toda Solicitud se renderiza con sus seis campos visibles**
    - **Validates: Requirements 2.1**
    - Archivo: `tests/render.property4.test.js`
  - [ ]* 14.3 Escribir prueba de propiedad del mensaje de "sin resultados"
    - **Property 14: El mensaje "No se encontraron solicitudes" se muestra si y solo si el filtrado es vacío**
    - **Validates: Requirements 5.6, 5.7**
    - Archivo: `tests/render.property14.test.js`
  - [ ]* 14.4 Escribir prueba unitaria del mensaje de listado completo vacío
    - Verificar el mensaje mostrado cuando el listado completo no tiene ninguna Solicitud
    - _Requirements: 2.4_
    - Archivo: `tests/render.unit-empty.test.js`

- [ ] 15. Checkpoint - Ensure all tests pass, ask the user if questions arise.

- [ ] 16. Implementar controlador de la aplicación (`js/app.js`)
  - [ ] 16.1 Implementar inicialización de la aplicación
    - Al evento `DOMContentLoaded`, invocar `cargarSolicitudes()`, inicializar `estadoApp = { solicitudes, criterios: CRITERIOS_POR_DEFECTO }` y renderizar listado, Indicadores y Panel_de_Consulta; mostrar mensaje de error si `cargarSolicitudes()` reporta datos corruptos
    - _Requirements: 1.1, 1.2, 2.5_
  - [ ] 16.2 Conectar el envío del Formulario_de_Registro
    - En el `submit`, invocar `validarFormularioSolicitud`; si es válido, crear la Solicitud, agregarla al estado en memoria, guardar con `guardarSolicitudes`, limpiar el formulario y volver a renderizar listado/Indicadores/Panel_de_Consulta; si es inválido, mostrar los errores sin modificar el estado ni el Almacenamiento_Local
    - _Requirements: 3.5, 3.7, 4.5, 4.6, 4.7, 4.8, 7.1_
  - [ ] 16.3 Conectar los controles del Panel_de_Consulta
    - En `input`/`change` de los filtros de Estado, Categoría y texto libre, actualizar `criterios` en memoria, aplicar `filtrarSolicitudes` y volver a renderizar el listado; conectar la acción de restablecer criterios a `CRITERIOS_POR_DEFECTO`
    - _Requirements: 5.4, 5.5, 5.8_
  - [ ] 16.4 Conectar la acción de cambio de Estado
    - En el `click` de la acción de avance de Estado de una Solicitud, invocar `cambiarEstado`; si tiene éxito, actualizar el estado en memoria, guardar con `guardarSolicitudes` y volver a renderizar listado, Indicadores y resultados vigentes del Panel_de_Consulta
    - _Requirements: 3.6, 6.1, 6.2, 6.3, 6.4, 6.6, 7.2_
  - [ ] 16.5 Conectar la Acción_de_Restablecimiento con confirmación
    - Solicitar confirmación antes de invocar `restablecerDatosIniciales`; si se confirma, reemplazar el estado en memoria y el Almacenamiento_Local, y volver a renderizar listado, Indicadores y Panel_de_Consulta; si se cancela, no modificar nada
    - _Requirements: 7.5, 7.6, 7.7, 7.8_
  - [ ]* 16.6 Escribir prueba de propiedad de cancelación del restablecimiento
    - **Property 18: Cancelar el restablecimiento nunca modifica el Almacenamiento_Local**
    - **Validates: Requirements 7.8**
    - Archivo: `tests/app.property18.test.js`
  - [ ]* 16.7 Escribir pruebas de integración del controlador
    - Verificar que un `submit` válido del Formulario_de_Registro dispara `guardarSolicitudes` y un nuevo renderizado, y que un `click` en la acción de avance de Estado hace lo mismo para la Solicitud correspondiente
    - Verificar el flujo de confirmación de la Acción_de_Restablecimiento (se solicita confirmación antes de eliminar)
    - _Requirements: 6.1, 6.2, 4.6, 4.7, 7.6_
    - Archivo: `tests/app.integration.test.js`

- [ ] 17. Checkpoint final - Ensure all tests pass, ask the user if questions arise.

## Notes

- Las tareas marcadas con `*` son opcionales (pruebas) y no se implementan automáticamente.
- Cada tarea de propiedad usa fast-check con `numRuns: 100` o superior, etiquetada como `// Feature: gestor-solicitudes-uifce, Property {número}: {texto de la propiedad}`.
- Las pruebas de `storage.js` y de integración usan el mock en memoria de `localStorage` de `tests/helpers/localStorageMock.js`.
- Cada tarea referencia sub-cláusulas específicas de los Requisitos para trazabilidad.
- Los checkpoints validan que las pruebas existentes sigan pasando antes de continuar.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "4.1", "5.1", "5.2"] },
    { "id": 2, "tasks": ["2.2", "4.2", "4.3", "4.4"] },
    { "id": 3, "tasks": ["2.3", "2.4", "7.1", "9.1", "12.1"] },
    { "id": 4, "tasks": ["7.2", "7.3", "7.4", "7.5", "9.2", "9.3", "10.1", "12.2", "13.1"] },
    { "id": 5, "tasks": ["10.2", "10.3", "10.4", "10.5", "13.2", "14.1"] },
    { "id": 6, "tasks": ["14.2", "14.3", "14.4", "16.1"] },
    { "id": 7, "tasks": ["16.2"] },
    { "id": 8, "tasks": ["16.3"] },
    { "id": 9, "tasks": ["16.4"] },
    { "id": 10, "tasks": ["16.5"] },
    { "id": 11, "tasks": ["16.6", "16.7"] }
  ]
}
```
