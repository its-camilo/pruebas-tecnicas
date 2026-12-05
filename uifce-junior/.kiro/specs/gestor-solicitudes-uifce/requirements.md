# Requirements Document

## Introduction

Este documento especifica los requisitos de la **Parte B** de la prueba técnica para Estudiante Auxiliar Junior de Desarrollo de la Unidad de Informática de la Facultad de Ciencias Económicas (UIFCE), Universidad Nacional de Colombia: el **Gestor de Solicitudes UIFCE**.

El Gestor de Solicitudes UIFCE es una aplicación web de página única, contenida en un archivo `index.html` que debe poder abrirse directamente en el navegador sin servidor, sin paso de construcción (build) y sin dependencia obligatoria de conexión a internet. La aplicación se construye únicamente con HTML, CSS y JavaScript nativo (ES6+), sin frameworks ni librerías externas que requieran instalación, y persiste su información utilizando el almacenamiento local del navegador (`localStorage`).

La aplicación permite registrar, visualizar, filtrar/buscar y gestionar el ciclo de vida de solicitudes de soporte realizadas por miembros de la comunidad universitaria a la UIFCE.

Este documento cubre exclusivamente la Parte B de la prueba técnica. No incluye el diagrama entidad-relación de la Parte A ni el archivo de respuestas conceptuales (RESPUESTAS.txt).

## Glossary

- **Sistema**: La aplicación web Gestor de Solicitudes UIFCE en su totalidad (interfaz, lógica y almacenamiento).
- **Solicitud**: Registro que representa una petición de soporte, compuesto por ID, Solicitante, Correo, Categoría, Descripción, Prioridad, Estado y Fecha_de_Creación.
- **ID**: Identificador único e inmutable asignado a cada Solicitud por el Sistema.
- **Solicitante**: Nombre de la persona que presenta la Solicitud.
- **Correo**: Dirección de correo electrónico del Solicitante, que debe cumplir un formato válido de correo electrónico (estructura `usuario@dominio`).
- **Categoría**: Clasificación de la Solicitud. Valores permitidos: `Software`, `Hardware`, `Acceso`, `Otro`.
- **Descripción**: Texto que describe el motivo de la Solicitud, con una longitud permitida entre 10 y 200 caracteres una vez recortados los espacios al inicio y al final.
- **Prioridad**: Nivel de urgencia de la Solicitud. Valores permitidos: `Alta`, `Media`, `Baja`.
- **Estado**: Fase del ciclo de vida de la Solicitud. Valores permitidos, en orden de avance: `Pendiente`, `En proceso`, `Finalizada`.
- **Fecha_de_Creación**: Marca de tiempo asignada por el Sistema en el momento en que la Solicitud es creada, utilizada para conservar el orden histórico de las Solicitudes.
- **Datos_Iniciales**: Conjunto fijo de 6 Solicitudes predefinidas, detalladas en el Anexo A, que el Sistema utiliza para poblar el listado cuando no existe información previa en el Almacenamiento_Local.
- **Almacenamiento_Local**: Mecanismo de persistencia del navegador (`localStorage`) donde el Sistema guarda las Solicitudes y sus cambios de Estado.
- **Indicadores**: Conjunto de contadores visibles en la interfaz: total de Solicitudes, Solicitudes en Estado `Pendiente`, Solicitudes en Estado `En proceso` y Solicitudes en Estado `Finalizada`.
- **Formulario_de_Registro**: Componente de la interfaz mediante el cual el Usuario captura los datos de una nueva Solicitud (Solicitante, Correo, Categoría, Descripción, Prioridad).
- **Panel_de_Consulta**: Componente de la interfaz que agrupa el filtro por Estado, el filtro por Categoría y el campo de búsqueda de texto libre.
- **Usuario**: Persona que interactúa con el Sistema a través del navegador (registra Solicitudes, las consulta o cambia su Estado).
- **Acción_de_Restablecimiento**: Función de la interfaz que elimina las Solicitudes almacenadas en el Almacenamiento_Local y las reemplaza por los Datos_Iniciales.

## Requirements

### Requirement 1: Carga de datos iniciales

**User Story:** Como Usuario de la UIFCE, quiero que la aplicación inicie con solicitudes de ejemplo ya cargadas, para poder ver y probar el funcionamiento del Sistema desde el primer uso.

#### Acceptance Criteria

1. WHEN el Sistema se inicia y el Almacenamiento_Local no contiene Solicitudes guardadas, THE Sistema SHALL cargar las 6 Solicitudes de los Datos_Iniciales especificadas en el Anexo A.
2. WHEN el Sistema se inicia y el Almacenamiento_Local contiene Solicitudes guardadas, THE Sistema SHALL cargar las Solicitudes almacenadas y SHALL omitir la carga de los Datos_Iniciales.
3. THE Sistema SHALL asignar a cada Solicitud de los Datos_Iniciales los valores de Solicitante, Correo, Categoría, Descripción, Prioridad y Estado definidos en el Anexo A.
4. THE Sistema SHALL asignar a cada Solicitud un ID único y una Fecha_de_Creación en el momento en que la Solicitud es creada o cargada por primera vez.

### Requirement 2: Visualización de solicitudes

**User Story:** Como Usuario de la UIFCE, quiero ver todas las solicitudes registradas con su información principal, para conocer rápidamente qué solicitudes existen y en qué situación se encuentran.

#### Acceptance Criteria

1. THE Sistema SHALL mostrar, para cada Solicitud, el Solicitante, el Correo, la Categoría, la Descripción, la Prioridad y el Estado.
2. THE Sistema SHALL representar la Prioridad de cada Solicitud mediante una diferenciación visual (color o etiqueta) distinta para cada valor de Prioridad.
3. THE Sistema SHALL representar el Estado de cada Solicitud mediante una diferenciación visual (color o etiqueta) distinta para cada valor de Estado.
4. WHEN no existe ninguna Solicitud para mostrar en el listado completo, THE Sistema SHALL mostrar un mensaje que indique que no hay solicitudes registradas.
5. IF los datos almacenados en el Almacenamiento_Local no pueden interpretarse como una lista válida de Solicitudes, THEN THE Sistema SHALL mostrar un mensaje de error y SHALL mostrar los Datos_Iniciales en el listado.

### Requirement 3: Indicadores de solicitudes

**User Story:** Como Usuario de la UIFCE, quiero ver indicadores numéricos del estado general de las solicitudes, para evaluar de un vistazo la carga de trabajo pendiente.

#### Acceptance Criteria

1. THE Sistema SHALL mostrar el número total de Solicitudes existentes.
2. THE Sistema SHALL mostrar el número de Solicitudes en Estado `Pendiente`.
3. THE Sistema SHALL mostrar el número de Solicitudes en Estado `En proceso`.
4. THE Sistema SHALL mostrar el número de Solicitudes en Estado `Finalizada`.
5. WHEN se registra una nueva Solicitud, THE Sistema SHALL actualizar los Indicadores sin requerir que el Usuario recargue la página.
6. WHEN el Estado de una Solicitud cambia, THE Sistema SHALL actualizar los Indicadores sin requerir que el Usuario recargue la página.
7. IF el registro de una Solicitud es rechazado por un error de validación, THEN THE Sistema SHALL mantener los Indicadores reflejando el conteo real de las Solicitudes existentes, sin incrementar el total ni el conteo de Solicitudes `Pendiente`.

### Requirement 4: Registro de nuevas solicitudes

**User Story:** Como Usuario de la UIFCE, quiero registrar una nueva solicitud de soporte mediante un formulario, para que la UIFCE quede informada de mi necesidad.

#### Acceptance Criteria

1. THE Formulario_de_Registro SHALL solicitar al Usuario el Solicitante, el Correo, la Categoría, la Descripción y la Prioridad.
2. WHEN el Usuario envía el Formulario_de_Registro con el Solicitante, el Correo, la Categoría, la Descripción o la Prioridad vacíos, THE Sistema SHALL rechazar el registro y SHALL mostrar un mensaje que indique cuáles campos son obligatorios.
3. IF el Correo ingresado no cumple un formato válido de correo electrónico, THEN THE Sistema SHALL rechazar el registro y SHALL mostrar un mensaje que indique que el Correo no tiene un formato válido.
4. IF la Descripción, una vez recortados los espacios al inicio y al final, tiene menos de 10 caracteres o más de 200 caracteres, THEN THE Sistema SHALL rechazar el registro y SHALL mostrar un mensaje que indique el rango de longitud permitido para la Descripción.
5. WHEN el Usuario envía el Formulario_de_Registro, THE Sistema SHALL recortar los espacios en blanco al inicio y al final del Solicitante, el Correo y la Descripción antes de validar y de guardar la Solicitud.
6. WHEN el Formulario_de_Registro es enviado con el Solicitante, el Correo, la Categoría, la Descripción y la Prioridad válidos, THE Sistema SHALL crear una nueva Solicitud con Estado inicial `Pendiente`.
7. WHEN una nueva Solicitud es creada exitosamente, THE Sistema SHALL mostrarla de forma inmediata en el listado de Solicitudes y SHALL limpiar los campos del Formulario_de_Registro.
8. IF el registro de una Solicitud es rechazado por un error de validación, THEN THE Sistema SHALL conservar la Solicitud sin guardar en el Almacenamiento_Local.

### Requirement 5: Consulta combinada de solicitudes

**User Story:** Como Usuario de la UIFCE, quiero filtrar y buscar solicitudes por estado, categoría y texto libre de forma combinada, para encontrar rápidamente las solicitudes que me interesan.

#### Acceptance Criteria

1. THE Panel_de_Consulta SHALL ofrecer un filtro por Estado con las opciones `Todos`, `Pendiente`, `En proceso` y `Finalizada`.
2. THE Panel_de_Consulta SHALL ofrecer un filtro por Categoría con las opciones `Todas`, `Software`, `Hardware`, `Acceso` y `Otro`.
3. THE Panel_de_Consulta SHALL ofrecer un campo de búsqueda de texto libre que compare el texto ingresado contra el Solicitante, el Correo y la Descripción de cada Solicitud.
4. WHEN el filtro por Estado, el filtro por Categoría y el campo de búsqueda de texto libre tienen valores activos de forma simultánea, THE Sistema SHALL mostrar únicamente las Solicitudes que cumplen los tres criterios al mismo tiempo.
5. THE Panel_de_Consulta SHALL ofrecer una acción que restablezca el filtro por Estado a `Todos`, el filtro por Categoría a `Todas` y el campo de búsqueda de texto libre a vacío en una sola operación.
6. IF ningún resultado cumple los criterios de consulta activos, THEN THE Sistema SHALL mostrar el mensaje exacto "No se encontraron solicitudes".
7. WHEN al menos un resultado cumple los criterios de consulta activos, THE Sistema SHALL ocultar el mensaje "No se encontraron solicitudes" y SHALL mostrar las Solicitudes que cumplen dichos criterios.
8. WHEN el Usuario modifica el filtro por Estado, el filtro por Categoría o el campo de búsqueda de texto libre, THE Sistema SHALL actualizar el listado de resultados sin requerir que el Usuario recargue la página.

### Requirement 6: Cambio de estado de solicitudes

**User Story:** Como Usuario de la UIFCE, quiero avanzar el estado de una solicitud, para reflejar el progreso de su atención.

#### Acceptance Criteria

1. WHEN una Solicitud está en Estado `Pendiente`, THE Sistema SHALL ofrecer una acción para cambiar su Estado a `En proceso`.
2. WHEN una Solicitud está en Estado `En proceso`, THE Sistema SHALL ofrecer una acción para cambiar su Estado a `Finalizada`.
3. WHEN una Solicitud está en Estado `Finalizada`, THE Sistema SHALL no ofrecer ninguna acción de cambio de Estado para esa Solicitud.
4. THE Sistema SHALL mostrar, para cada Solicitud que no esté en Estado `Finalizada`, cuál es la siguiente acción de cambio de Estado disponible según su Estado actual.
5. IF se intenta cambiar el Estado de una Solicitud a un valor distinto del siguiente Estado en la secuencia `Pendiente` → `En proceso` → `Finalizada`, THEN THE Sistema SHALL rechazar el cambio de Estado.
6. WHEN el Estado de una Solicitud cambia, THE Sistema SHALL actualizar el listado de Solicitudes, los Indicadores y los resultados del Panel_de_Consulta vigentes sin requerir que el Usuario recargue la página.

### Requirement 7: Persistencia de datos

**User Story:** Como Usuario de la UIFCE, quiero que las solicitudes registradas y sus cambios de estado se conserven al recargar la página, para no perder la información capturada.

#### Acceptance Criteria

1. WHEN una nueva Solicitud es creada, THE Sistema SHALL guardar la Solicitud en el Almacenamiento_Local.
2. WHEN el Estado de una Solicitud cambia, THE Sistema SHALL guardar el nuevo Estado en el Almacenamiento_Local.
3. WHEN el Usuario recarga la página, THE Sistema SHALL mostrar las Solicitudes con la misma información que tenían antes de la recarga, incluyendo Solicitudes creadas y Estados modificados durante la sesión previa.
4. FOR ALL conjuntos de Solicitudes válidas, THE Sistema SHALL producir, al guardar dichas Solicitudes en el Almacenamiento_Local y luego leerlas nuevamente, un conjunto de Solicitudes equivalente en contenido y en orden al conjunto original.
5. THE Sistema SHALL ofrecer la Acción_de_Restablecimiento para reemplazar las Solicitudes almacenadas por los Datos_Iniciales.
6. WHEN el Usuario activa la Acción_de_Restablecimiento, THE Sistema SHALL solicitar una confirmación antes de eliminar las Solicitudes almacenadas en el Almacenamiento_Local.
7. WHEN el Usuario confirma la Acción_de_Restablecimiento, THE Sistema SHALL reemplazar las Solicitudes almacenadas en el Almacenamiento_Local por los Datos_Iniciales y SHALL actualizar el listado, los Indicadores y el Panel_de_Consulta sin requerir que el Usuario recargue la página.
8. IF el Usuario cancela la confirmación de la Acción_de_Restablecimiento, THEN THE Sistema SHALL conservar las Solicitudes almacenadas sin modificación.

### Requirement 8: Presentación visual e identidad institucional

**User Story:** Como Usuario de la UIFCE, quiero una interfaz clara y con identidad visual universitaria, para identificar fácilmente la información y sentir que la herramienta pertenece a la institución.

#### Acceptance Criteria

1. THE Sistema SHALL presentar una jerarquía visual que distinga títulos, el Formulario_de_Registro, el Panel_de_Consulta, el listado de Solicitudes y los Indicadores.
2. THE Sistema SHALL aplicar una paleta de colores y una tipografía consistentes en todos los componentes de la interfaz.
3. THE Sistema SHALL diferenciar visualmente los mensajes de error de los mensajes de éxito mediante colores o iconografía distintos.
4. WHERE el ancho de la ventana del navegador corresponde a una pantalla de escritorio, THE Sistema SHALL distribuir el Formulario_de_Registro, el Panel_de_Consulta, el listado de Solicitudes y los Indicadores de forma que sean legibles sin desplazamiento horizontal.
5. WHERE el ancho de la ventana del navegador corresponde a una pantalla de tableta o de teléfono móvil, THE Sistema SHALL adaptar la distribución del Formulario_de_Registro, el Panel_de_Consulta, el listado de Solicitudes y los Indicadores de forma que permanezcan legibles y utilizables sin desplazamiento horizontal.

### Requirement 9: Ejecución sin servidor

**User Story:** Como evaluador de la prueba técnica, quiero abrir la aplicación directamente desde el archivo `index.html`, para verificar su funcionamiento sin configurar infraestructura adicional.

#### Acceptance Criteria

1. THE Sistema SHALL funcionar correctamente cuando el archivo `index.html` es abierto directamente en el navegador desde el sistema de archivos local.
2. THE Sistema SHALL operar utilizando únicamente HTML, CSS y JavaScript nativo (ES6+), sin depender de frameworks ni de librerías externas que requieran instalación.
3. THE Sistema SHALL realizar todas sus funciones descritas en los Requisitos 1 a 8 sin requerir una conexión a internet.
4. THE Sistema SHALL operar sin depender de un servidor, de un backend ni de un paso de construcción (build) previo a su ejecución.

### Requirement 10: Organización modular del código

**User Story:** Como desarrollador que mantiene el Sistema, quiero que el código esté organizado por responsabilidades, para poder entenderlo, corregirlo y extenderlo con facilidad.

#### Acceptance Criteria

1. THE Sistema SHALL separar, en módulos o secciones diferenciadas del código, la definición de los datos y del modelo de Solicitud, la lógica de negocio relacionada con validación y cambios de Estado, y el renderizado de la interfaz de Usuario.
2. THE Sistema SHALL poder distribuirse como el archivo `index.html` junto con archivos `.css` y `.js` locales referenciados mediante rutas relativas, o de forma condensada dentro del propio `index.html`.
3. THE Sistema SHALL utilizar nombres de variables, funciones y módulos que describan su propósito.

## Anexo A: Datos Iniciales

La siguiente tabla define el contenido exacto de las 6 Solicitudes que componen los Datos_Iniciales, referenciados en el Requisito 1:

| # | Solicitante | Correo | Categoría | Descripción | Prioridad | Estado |
|---|---|---|---|---|---|---|
| 1 | Laura Gómez | lgomez@unal.edu.co | Software | No puede ingresar al aplicativo de Cursos Libres. | Alta | Pendiente |
| 2 | Carlos Ruiz | cruiz@unal.edu.co | Hardware | El equipo del salón no reconoce el teclado. | Media | En proceso |
| 3 | María Torres | mtorres@unal.edu.co | Acceso | Solicita recuperación de acceso a la App UIFCE. | Alta | Pendiente |
| 4 | Julián Pérez | jperez@unal.edu.co | Otro | Requiere orientación para publicar un documento. | Baja | Finalizada |
| 5 | Andrea Silva | asilva@unal.edu.co | Software | El formulario de inscripción no carga correctamente. | Media | Pendiente |
| 6 | Felipe Rojas | frojas@unal.edu.co | Hardware | El proyector pierde señal durante las clases. | Alta | En proceso |
