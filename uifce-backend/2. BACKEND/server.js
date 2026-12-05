const http = require('http');
const url = require('url');

// Almacenamiento en memoria
const inscripciones = [];

// Valores para la validacion
const TIPOS_EVENTO_PERMITIDOS = ['charla', 'taller', 'seminario'];
const MODALIDADES_PERMITIDAS = ['presencial', 'virtual', 'híbrida'];

// Puerto del server
const PORT = 3000;

/**
 * Fecha y hora en zona horaria de Bogota
 * @returns {string} 
 */
function obtenerFechaBogota() {
    const ahora = new Date();
    // Opciones de formateo
    const opciones = {
        timeZone: 'America/Bogota',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };

    const partes = new Intl.DateTimeFormat('es-CO', opciones).formatToParts(ahora);
    const valores = {};
    partes.forEach(p => valores[p.type] = p.value);

    // Formato: YYYY-MM-DDTHH:mm:ss-05:00 (ISO 8601 con offset de Bogotá)
    return `${valores.year}-${valores.month}-${valores.day}T${valores.hour}:${valores.minute}:${valores.second}-05:00`;
}

/**
 * Valida el formato de un email usando regex
 * @param {string} email 
 * @returns {boolean} 
 */
function validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Valida los datos de inscripcion y retorna un array de errores
 * @param {Object} datos 
 * @returns {Array} 
 */
function validarInscripcion(datos) {
    const errores = [];

    // Validar nombre
    if (!datos.nombre || datos.nombre === undefined) {
        errores.push({
            campo: 'nombre',
            mensaje: 'El nombre es obligatorio'
        });
    } else if (typeof datos.nombre !== 'string') {
        errores.push({
            campo: 'nombre',
            mensaje: 'El nombre debe ser una cadena de texto'
        });
    } else if (datos.nombre.trim().length < 3) {
        errores.push({
            campo: 'nombre',
            mensaje: 'El nombre debe tener al menos 3 caracteres'
        });
    }

    // Validar email
    if (!datos.email || datos.email === undefined) {
        errores.push({
            campo: 'email',
            mensaje: 'El correo electrónico es obligatorio'
        });
    } else if (typeof datos.email !== 'string') {
        errores.push({
            campo: 'email',
            mensaje: 'El correo electrónico debe ser una cadena de texto'
        });
    } else if (!validarEmail(datos.email)) {
        errores.push({
            campo: 'email',
            mensaje: 'El correo electrónico no tiene un formato válido'
        });
    }

    // Validar tipoEvento
    if (!datos.tipoEvento || datos.tipoEvento === undefined) {
        errores.push({
            campo: 'tipoEvento',
            mensaje: 'El tipo de evento es obligatorio'
        });
    } else if (typeof datos.tipoEvento !== 'string') {
        errores.push({
            campo: 'tipoEvento',
            mensaje: 'El tipo de evento debe ser una cadena de texto'
        });
    } else if (!TIPOS_EVENTO_PERMITIDOS.includes(datos.tipoEvento.toLowerCase())) {
        errores.push({
            campo: 'tipoEvento',
            mensaje: `El tipo de evento debe ser uno de los siguientes valores: ${TIPOS_EVENTO_PERMITIDOS.join(', ')}`
        });
    }

    // Validar modalidad
    if (!datos.modalidad || datos.modalidad === undefined) {
        errores.push({
            campo: 'modalidad',
            mensaje: 'La modalidad es obligatoria'
        });
    } else if (typeof datos.modalidad !== 'string') {
        errores.push({
            campo: 'modalidad',
            mensaje: 'La modalidad debe ser una cadena de texto'
        });
    } else if (!MODALIDADES_PERMITIDAS.includes(datos.modalidad.toLowerCase())) {
        errores.push({
            campo: 'modalidad',
            mensaje: `La modalidad debe ser una de las siguientes: ${MODALIDADES_PERMITIDAS.join(', ')}`
        });
    }

    // Validar observaciones (opcional pero con limite de caracteres)
    if (datos.observaciones !== undefined && datos.observaciones !== null) {
        if (typeof datos.observaciones !== 'string') {
            errores.push({
                campo: 'observaciones',
                mensaje: 'Las observaciones deben ser una cadena de texto'
            });
        } else if (datos.observaciones.length > 80) {
            errores.push({
                campo: 'observaciones',
                mensaje: 'Las observaciones no pueden superar los 80 caracteres'
            });
        }
    }

    return errores;
}

/**
 * Parsea el body de una request
 * @param {http.IncomingMessage} req 
 * @returns {Promise<Object>} 
 */
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const parsed = body ? JSON.parse(body) : {};
                resolve(parsed);
            } catch (error) {
                reject(new Error('JSON inválido'));
            }
        });
        req.on('error', reject);
    });
}

/**
 * Envía una respuesta JSON
 * @param {http.ServerResponse} res 
 * @param {number} statusCode 
 * @param {Object} data 
 */
function enviarJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(data, null, 2));
}

/**
 * Maneja el endpoint POST /inscripcion
 * @param {http.IncomingMessage} req 
 * @param {http.ServerResponse} res 
 */
async function handlePostInscripcion(req, res) {
    try {
        const datos = await parseBody(req);
        const errores = validarInscripcion(datos);

        if (errores.length > 0) {
            enviarJSON(res, 400, { errores });
            return;
        }

        // Crear la inscripcion con los datos validados
        const inscripcion = {
            id: inscripciones.length + 1,
            nombre: datos.nombre.trim(),
            email: datos.email.trim().toLowerCase(),
            tipoEvento: datos.tipoEvento.toLowerCase(),
            modalidad: datos.modalidad.toLowerCase(),
            observaciones: datos.observaciones ? datos.observaciones.trim() : '',
            fechaRegistro: obtenerFechaBogota()
        };

        // Guardar en memoria
        inscripciones.push(inscripcion);

        // Responder con confirmación
        enviarJSON(res, 201, {
            mensaje: 'Inscripción registrada exitosamente',
            inscripcion: inscripcion
        });

    } catch (error) {
        if (error.message === 'JSON inválido') {
            enviarJSON(res, 400, {
                errores: [{
                    campo: 'body',
                    mensaje: 'El cuerpo de la solicitud debe ser un JSON válido'
                }]
            });
        } else {
            enviarJSON(res, 500, {
                error: 'Error interno del servidor'
            });
        }
    }
}

/**
 * Maneja el endpoint GET /inscripciones
 * @param {http.IncomingMessage} req 
 * @param {http.ServerResponse} res 
 */
function handleGetInscripciones(req, res) {
    enviarJSON(res, 200, {
        total: inscripciones.length,
        inscripciones: inscripciones
    });
}

/**
 * Crea y configura el servidor HTTP
 */
const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();

    // Manejo de CORS preflight
    if (method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    console.log(`${obtenerFechaBogota()} - ${method} ${pathname}`);

    // Rutas
    if (pathname === '/inscripcion' && method === 'POST') {
        await handlePostInscripcion(req, res);
    } else if (pathname === '/inscripciones' && method === 'GET') {
        handleGetInscripciones(req, res);
    } else {
        enviarJSON(res, 404, {
            error: 'Endpoint no encontrado',
            endpoints_disponibles: [
                { metodo: 'POST', ruta: '/inscripcion', descripcion: 'Registrar una nueva inscripción' },
                { metodo: 'GET', ruta: '/inscripciones', descripcion: 'Obtener todas las inscripciones' }
            ]
        });
    }
});

// Iniciar el server
server.listen(PORT, () => {
    console.log('═══════════════════════════════════════════════════════════');
    console.log('   API REST - Registro de Inscripciones a Eventos Académicos');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`   Servidor ejecutándose en: http://localhost:${PORT}`);
    console.log('');
    console.log('   Endpoints disponibles:');
    console.log(`   • POST http://localhost:${PORT}/inscripcion`);
    console.log(`   • GET  http://localhost:${PORT}/inscripciones`);
    console.log('═══════════════════════════════════════════════════════════');
});
