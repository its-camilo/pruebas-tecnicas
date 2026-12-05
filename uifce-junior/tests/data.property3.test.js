import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 3: Los Datos_Iniciales del Anexo A se preservan exactamente
describe("Property 3: Datos_Iniciales", () => {
  it("preserva los 6 registros del Anexo A en cada invocación", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const a = UIFCE.data.obtenerDatosIniciales();
      const b = UIFCE.data.obtenerDatosIniciales();

      assert.equal(a.length, 6);
      assert.equal(b.length, 6);

      for (let i = 0; i < 6; i += 1) {
        assert.equal(a[i].solicitante, b[i].solicitante);
        assert.equal(a[i].correo, b[i].correo);
        assert.equal(a[i].categoria, b[i].categoria);
        assert.equal(a[i].descripcion, b[i].descripcion);
        assert.equal(a[i].prioridad, b[i].prioridad);
        assert.equal(a[i].estado, b[i].estado);
        assert.notEqual(a[i].id, b[i].id);
      }
    } finally {
      restaurar();
    }
  });
});
