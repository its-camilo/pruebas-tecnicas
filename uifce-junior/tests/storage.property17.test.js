import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 17: Restablecimiento produce Datos_Iniciales
describe("Property 17: restablecer datos iniciales", () => {
  it("reemplaza cualquier contenido previo por las 6 del Anexo A", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      const { crearSolicitud } = UIFCE.data;
      const { guardarSolicitudes, restablecerDatosIniciales, STORAGE_KEY, cargarSolicitudes } =
        UIFCE.storage;

      guardarSolicitudes([
        crearSolicitud({
          solicitante: "X",
          correo: "x@y.co",
          categoria: "Otro",
          descripcion: "Descripción temporal válida",
          prioridad: "Baja",
          estado: "Pendiente",
        }),
      ]);

      const restauradas = restablecerDatosIniciales();
      assert.equal(restauradas.length, 6);

      const { solicitudes, error } = cargarSolicitudes();
      assert.equal(error, null);
      assert.equal(solicitudes.length, 6);
      assert.equal(solicitudes[0].solicitante, "Laura Gómez");
      assert.equal(solicitudes[5].solicitante, "Felipe Rojas");
      assert.ok(localStorage.getItem(STORAGE_KEY));
    } finally {
      restaurar();
    }
  });
});
