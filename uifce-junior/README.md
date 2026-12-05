# Gestor de Solicitudes UIFCE

Aplicación web de la **Parte B** de la prueba técnica Junior Desarrollo (UIFCE 2026-2).

## Cómo abrir

Abre `index.html` con doble clic en el navegador. No requiere servidor, build ni internet.

## Funciones

- Carga de 6 solicitudes iniciales (Anexo A) en `localStorage`
- Registro con validación (correo, descripción 10–200, campos obligatorios)
- Indicadores: total, pendiente, en proceso, finalizada
- Consulta combinada por estado, categoría y texto
- Avance de estado: Pendiente → En proceso → Finalizada
- Orden por prioridad (Alta → Media → Baja) y fecha de creación
- Chatbot **Uifcito** (local) para armar y guardar una solicitud
- Restablecer datos iniciales (con confirmación)

## Estructura

```
index.html
css/styles.css
js/data.js | query.js | business.js | storage.js | render.js | chatbot.js | app.js
tests/
```

## Pruebas

```bash
npm install
npm test
```
