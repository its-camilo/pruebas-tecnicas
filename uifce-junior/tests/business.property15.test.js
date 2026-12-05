import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 15: La siguiente acción de cambio de Estado sigue exactamente la secuencia definida
describe("Property 15: secuencia de siguiente Estado", () => {
  it("sigue Pendiente → En proceso → Finalizada", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { siguienteEstado } = UIFCE.business;
      assert.equal(siguienteEstado("Pendiente"), "En proceso");
      assert.equal(siguienteEstado("En proceso"), "Finalizada");
      assert.equal(siguienteEstado("Finalizada"), null);
      assert.equal(siguienteEstado("Inventado"), null);
    } finally {
      restaurar();
    }
  });
});
