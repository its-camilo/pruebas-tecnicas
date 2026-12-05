import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 5: Mapeo total e inyectivo Prioridad/Estado
describe("Property 5: clases visuales inyectivas", () => {
  it("prioridades y estados distintos mapean a clases distintas", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { PRIORIDADES, ESTADOS } = UIFCE.data;
      const { claseVisualPrioridad, claseVisualEstado } = UIFCE.render;

      for (let i = 0; i < PRIORIDADES.length; i += 1) {
        for (let j = i + 1; j < PRIORIDADES.length; j += 1) {
          assert.notEqual(
            claseVisualPrioridad(PRIORIDADES[i]),
            claseVisualPrioridad(PRIORIDADES[j]),
          );
        }
      }
      for (let i = 0; i < ESTADOS.length; i += 1) {
        for (let j = i + 1; j < ESTADOS.length; j += 1) {
          assert.notEqual(
            claseVisualEstado(ESTADOS[i]),
            claseVisualEstado(ESTADOS[j]),
          );
        }
      }
    } finally {
      restaurar();
    }
  });
});
