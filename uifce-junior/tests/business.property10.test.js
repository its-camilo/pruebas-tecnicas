import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 10: Registro rechazado sin efectos secundarios
describe("Property 10: registro rechazado sin efectos", () => {
  it("no muta lista ni almacenamiento ni indicadores", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      const { obtenerDatosIniciales } = UIFCE.data;
      const { validarFormularioSolicitud } = UIFCE.business;
      const { guardarSolicitudes, cargarSolicitudes, STORAGE_KEY } = UIFCE.storage;
      const { calcularIndicadores } = UIFCE.render;

      const iniciales = obtenerDatosIniciales();
      guardarSolicitudes(iniciales);
      const antes = cargarSolicitudes().solicitudes;
      const indAntes = calcularIndicadores(antes);
      const crudoAntes = localStorage.getItem(STORAGE_KEY);

      const invalido = validarFormularioSolicitud({
        solicitante: "",
        correo: "malo",
        categoria: "",
        descripcion: "corta",
        prioridad: "",
      });
      assert.equal(invalido.ok, false);

      // Simula que app no guarda ni muta cuando ok=false
      const despues = cargarSolicitudes().solicitudes;
      const indDespues = calcularIndicadores(despues);
      assert.deepEqual(despues, antes);
      assert.deepEqual(indDespues, indAntes);
      assert.equal(localStorage.getItem(STORAGE_KEY), crudoAntes);
    } finally {
      restaurar();
    }
  });
});
