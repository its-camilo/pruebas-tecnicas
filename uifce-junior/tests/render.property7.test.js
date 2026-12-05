import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 7: Los Indicadores siempre reflejan el conteo real de la lista vigente
describe("Property 7: indicadores", () => {
  it("total y sumas por estado coinciden con la lista", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { ESTADOS, CATEGORIAS, PRIORIDADES, crearSolicitud } = UIFCE.data;
      const { calcularIndicadores } = UIFCE.render;

      const arb = fc.array(
        fc
          .record({
            solicitante: fc.constant("Persona"),
            correo: fc.constant("p@unal.edu.co"),
            categoria: fc.constantFrom(...CATEGORIAS),
            descripcion: fc.constant("Descripción de prueba válida"),
            prioridad: fc.constantFrom(...PRIORIDADES),
            estado: fc.constantFrom(...ESTADOS),
          })
          .map((d) => crearSolicitud(d)),
        { maxLength: 30 },
      );

      fc.assert(
        fc.property(arb, (lista) => {
          const ind = calcularIndicadores(lista);
          assert.equal(ind.total, lista.length);
          assert.equal(ind.pendiente + ind.enProceso + ind.finalizada, ind.total);
          assert.equal(
            ind.pendiente,
            lista.filter((s) => s.estado === "Pendiente").length,
          );
          assert.equal(
            ind.enProceso,
            lista.filter((s) => s.estado === "En proceso").length,
          );
          assert.equal(
            ind.finalizada,
            lista.filter((s) => s.estado === "Finalizada").length,
          );
        }),
        { numRuns: 100 },
      );
    } finally {
      restaurar();
    }
  });
});
