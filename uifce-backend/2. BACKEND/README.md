# API REST - Registro de Inscripciones a Eventos Académicos

API REST simple para el registro de inscritos a eventos académicos, implementada con Node.js usando únicamente módulos nativos.

## Requisitos

- **Node.js** versión 18.x o superior (probado con Node.js v22.14.0)

Para verificar tu versión de Node.js:
```bash
node --version
```

## Instalación y Ejecución

No se requiere instalación de dependencias. Para ejecutar el servidor:

```bash
node server.js
```

El servidor se iniciará en `http://localhost:3000`

**Nota importante:** Para probar la API, necesitas abrir **dos ventanas de terminal** dentro de la ruta actual del servidor:
- **Ventana 1:** Para ejecutar el servidor (`node server.js`)
- **Ventana 2:** Para hacer las peticiones HTTP (curl, PowerShell, etc.)

---

## Solución de Problemas: Puerto 3000 en uso

Si al ejecutar el servidor obtienes el error `EADDRINUSE: address already in use :::3000`, significa que el puerto 3000 ya está siendo utilizado. Debes cerrar el proceso que lo ocupa:

### Opción 1: Usando PowerShell

```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force
```

### Opción 2: Usando CMD (Símbolo del sistema)

Primero, busca el PID (ID del proceso):

```cmd
netstat -ano | findstr :3000
```

Verás una línea que termina en un número (el PID). Luego, mata ese proceso:

```cmd
taskkill /PID <numero_pid> /F
```

Reemplaza `<numero_pid>` por el número que obtuviste en el paso anterior.

---

## Endpoints

### 1. POST /inscripcion

Registra una nueva inscripción a un evento académico.

**URL:** `http://localhost:3000/inscripcion`

**Método:** `POST`

**Headers:**
- `Content-Type: application/json`

**Body (JSON):**
```json
{
    "nombre": "string",
    "email": "string",
    "tipoEvento": "string",
    "modalidad": "string",
    "observaciones": "string"
}
```

#### Validaciones

| Campo | Obligatorio | Validación |
|-------|-------------|------------|
| `nombre` | ✅ Sí | Mínimo 3 caracteres |
| `email` | ✅ Sí | Formato de correo válido |
| `tipoEvento` | ✅ Sí | Valores: `charla`, `taller`, `seminario` |
| `modalidad` | ✅ Sí | Valores: `presencial`, `virtual`, `híbrida` |
| `observaciones` | ❌ No | Máximo 80 caracteres |

#### Respuesta Exitosa (HTTP 201)

```json
{
    "mensaje": "Inscripción registrada exitosamente",
    "inscripcion": {
        "id": 1,
        "nombre": "Juan Pérez",
        "email": "juan.perez@email.com",
        "tipoEvento": "taller",
        "modalidad": "presencial",
        "observaciones": "Primera vez que asisto",
        "fechaRegistro": "2026-01-26T23:19:35.000Z"
    }
}
```

#### Respuesta con Errores (HTTP 400)

```json
{
    "errores": [
        {
            "campo": "email",
            "mensaje": "El correo electrónico no tiene un formato válido"
        },
        {
            "campo": "observaciones",
            "mensaje": "Las observaciones no pueden superar los 80 caracteres"
        }
    ]
}
```

---

### 2. GET /inscripciones

Obtiene todas las inscripciones almacenadas.

**URL:** `http://localhost:3000/inscripciones`

**Método:** `GET`

#### Respuesta (HTTP 200)

```json
{
    "total": 2,
    "inscripciones": [
        {
            "id": 1,
            "nombre": "Juan Pérez",
            "email": "juan.perez@email.com",
            "tipoEvento": "taller",
            "modalidad": "presencial",
            "observaciones": "Primera vez",
            "fechaRegistro": "2026-01-26T23:19:35.000Z"
        },
        {
            "id": 2,
            "nombre": "María García",
            "email": "maria.garcia@email.com",
            "tipoEvento": "seminario",
            "modalidad": "virtual",
            "observaciones": "",
            "fechaRegistro": "2026-01-26T23:20:00.000Z"
        }
    ]
}
```

---

## Ejemplos de Prueba con CMD (Windows)

Los siguientes comandos están listos para copiar y pegar directamente en el Símbolo del sistema (CMD) de Windows.

### Registrar una inscripción válida:

```cmd
curl -X POST http://localhost:3000/inscripcion -H "Content-Type: application/json" -d "{\"nombre\": \"Juan Perez\", \"email\": \"juan.perez@email.com\", \"tipoEvento\": \"taller\", \"modalidad\": \"presencial\", \"observaciones\": \"Interesado en programacion\"}"
```

### Registrar con datos inválidos (para ver errores):

```cmd
curl -X POST http://localhost:3000/inscripcion -H "Content-Type: application/json" -d "{\"nombre\": \"AB\", \"email\": \"correo-invalido\", \"tipoEvento\": \"conferencia\", \"modalidad\": \"online\"}"
```

### Ver cabeceras HTTP (código de estado)

Agregando el parámetro `-i` al comando curl, se pueden ver las cabeceras HTTP de la respuesta, incluyendo el código de estado (201 para éxito, 400 para errores de validación).

**Inscripción válida con cabeceras (debería mostrar HTTP 201):**

```cmd
curl -i -X POST http://localhost:3000/inscripcion -H "Content-Type: application/json" -d "{\"nombre\": \"Ana Lopez\", \"email\": \"ana.lopez@email.com\", \"tipoEvento\": \"charla\", \"modalidad\": \"virtual\"}"
```

**Inscripción inválida con cabeceras (debería mostrar HTTP 400):**

```cmd
curl -i -X POST http://localhost:3000/inscripcion -H "Content-Type: application/json" -d "{\"nombre\": \"AB\", \"email\": \"correo-invalido\", \"tipoEvento\": \"conferencia\", \"modalidad\": \"online\"}"
```

### Obtener todas las inscripciones:

```cmd
curl http://localhost:3000/inscripciones
```

---

## Ejemplos de Prueba con Curl (Linux/Mac)

### Registrar una inscripción válida:

```bash
curl -X POST http://localhost:3000/inscripcion \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan.perez@email.com",
    "tipoEvento": "taller",
    "modalidad": "presencial",
    "observaciones": "Interesado en programación"
  }'
```

### Registrar con datos inválidos (para ver errores):

```bash
curl -X POST http://localhost:3000/inscripcion \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "AB",
    "email": "correo-invalido",
    "tipoEvento": "conferencia",
    "modalidad": "online"
  }'
```

### Obtener todas las inscripciones:

```bash
curl http://localhost:3000/inscripciones
```

---

## Ejemplos de Prueba con PowerShell

### Registrar una inscripción válida:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/inscripcion" -Method POST -ContentType "application/json" -Body '{
    "nombre": "Juan Pérez",
    "email": "juan.perez@email.com",
    "tipoEvento": "taller",
    "modalidad": "presencial",
    "observaciones": "Interesado en programación"
}'
```

### Registrar con datos inválidos (para ver errores):

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/inscripcion" -Method POST -ContentType "application/json" -Body '{
    "nombre": "AB",
    "email": "correo-invalido",
    "tipoEvento": "conferencia",
    "modalidad": "online"
}'
```

### Obtener todas las inscripciones:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/inscripciones" -Method GET
```

### Ver código de estado HTTP

En PowerShell, para ver el código de estado HTTP (201, 400, etc.) se debe usar `Invoke-WebRequest` en lugar de `Invoke-RestMethod`. Este comando devuelve un objeto con la propiedad `StatusCode`.

**Nota:** Si la petición falla (400), PowerShell mostrará un error en rojo con el mensaje "Error en el servidor remoto: (400) Solicitud incorrecta".

**Inscripción válida con código de estado (debería mostrar 201):**

```powershell
$respuesta = Invoke-WebRequest -Uri "http://localhost:3000/inscripcion" -Method POST -ContentType "application/json" -Body '{"nombre": "Ana Lopez", "email": "ana.lopez@email.com", "tipoEvento": "charla", "modalidad": "virtual"}'
$respuesta.StatusCode
$respuesta.Content
```

**Inscripción inválida con código de estado (debería mostrar error 400):**

Se usa `try/catch` porque PowerShell lanza una excepción cuando el servidor responde con un código de error (400), y de esta forma se puede capturar y mostrar el mensaje de error correctamente:

```powershell
try {
    $respuesta = Invoke-WebRequest -Uri "http://localhost:3000/inscripcion" -Method POST -ContentType "application/json" -Body '{"nombre": "AB", "email": "correo-invalido", "tipoEvento": "conferencia", "modalidad": "online"}'
    $respuesta.StatusCode
    $respuesta.Content
} catch {
    $codigoError = $_.Exception.Response.StatusCode.value__
    $streamReader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
    $contenidoError = $streamReader.ReadToEnd()
    Write-Host "Codigo de estado: $codigoError"
    Write-Host "Respuesta: $contenidoError"
}
```

---

## Estructura del Proyecto

```
2. BACKEND/
├── server.js      # Servidor principal con toda la lógica
└── README.md      # Este archivo
```

## Tecnologías Utilizadas

- **Node.js** (v18.x+)
- Módulos nativos únicamente:
  - `http` - Para crear el servidor HTTP
  - `url` - Para parsear URLs

## Notas

- Los datos se almacenan en memoria, por lo que se perderán al reiniciar el servidor.
- **CORS:** Incluye cabeceras para permitir peticiones desde navegadores, algo que no se pidió pero es indispensable en una API real.
- **Asincronía:** Usa Promises y async/await para el manejo del cuerpo de la petición, lo cual es la mejor práctica en Node.js moderno.
- **Normalización:** Convierte emails, modalidades y tipos a minúsculas para mantener la consistencia en el almacenamiento.
- **Zona Horaria:** Se implementó el manejo de hora GMT-5 (Bogotá) específicamente.
- **Extras y Documentación:** Incluye validaciones robustas y ejemplos para múltiples terminales.

## Autor

Camilo Alejandro Lagos Malaver
