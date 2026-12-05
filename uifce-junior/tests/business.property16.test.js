import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 16: Sólo la transición al siguiente Estado tiene éxito
describe("Property 16: transición exclusiva al siguiente estado", () => {
  it("cambia solo si destino === siguienteEstado", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { ESTADOS, crearSolicitud } = UIFCE.data;
      const { siguienteEstado, cambiarEstado } = UIFCE.business;

      const arb = fc.record({
        estado: fc.constantFrom(...ESTADOS, "Inventado"),
        destino: fc.constantFrom(...ESTADOS, "Inventado", "Pendiente"),
      });

      fc.assert(
        fc.property(arb, ({ estado, destino }) => {
          const s = crearSolicitud({
            solicitante: "A",
            correo: "a@b.co",
            categoria: "Software",
            descripcion: "Descripción válida aquí",
            prioridad: "Media",
            estado,
          });
          // forzar estado (crearSolicitud puede default Pendiente)
          s.estado = estado;
          const esperado = siguienteEstado(estado);
          const r = cambiarEstado(s, destino);
          if (destino === esperado && esperado !== null) {
            assert.equal(r.ok, true);
            assert.equal(r.solicitud.estado, destino);
            assert.equal(s.estado, estado); // inmutable original
          } else {
            assert.equal(r.ok, false);
          }
        }),
        { numRuns: 100 },
      );
    } finally {
      restaurar();
    }
  });
});
