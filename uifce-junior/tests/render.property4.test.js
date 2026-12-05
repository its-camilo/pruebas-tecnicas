import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Feature: gestor-solicitudes-uifce, Property 4: Toda Solicitud se renderiza con sus seis campos visibles
describe("Property 4: seis campos visibles", () => {
  it("el HTML incluye solicitante, correo, categoria, descripcion, prioridad y estado", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, ESTADOS, crearSolicitud } = UIFCE.data;
      const { renderListadoSolicitudes } = UIFCE.render;

      const arb = fc
        .record({
          solicitante: fc
            .string({ minLength: 1, maxLength: 25 })
            .filter((s) => s.trim().length > 0),
          correo: fc.constant("persona@unal.edu.co"),
          categoria: fc.constantFrom(...CATEGORIAS),
          descripcion: fc
            .string({ minLength: 10, maxLength: 50 })
            .filter((s) => s.trim().length >= 10),
          prioridad: fc.constantFrom(...PRIORIDADES),
          estado: fc.constantFrom(...ESTADOS),
        })
        .map((d) => crearSolicitud(d));

      fc.assert(
        fc.property(arb, (s) => {
          const html = renderListadoSolicitudes([s], { origen: "listado" });
          assert.ok(html.includes(escaparHtml(s.solicitante)));
          assert.ok(html.includes(escaparHtml(s.correo)));
          assert.ok(html.includes(escaparHtml(s.categoria)));
          assert.ok(html.includes(escaparHtml(s.descripcion)));
          assert.ok(html.includes(escaparHtml(s.prioridad)));
          assert.ok(html.includes(escaparHtml(s.estado)));
        }),
        { numRuns: 60 },
      );
    } finally {
      restaurar();
    }
  });
});
