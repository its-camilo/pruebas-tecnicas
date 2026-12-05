import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 14: mensaje sin resultados iff filtrado vacío
describe("Property 14: mensaje sin resultados", () => {
  it("muestra 'No se encontraron solicitudes' solo si el filtro queda vacío", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, ESTADOS, crearSolicitud } = UIFCE.data;
      const { filtrarSolicitudes } = UIFCE.query;
      const { renderListadoSolicitudes } = UIFCE.render;

      const arbLista = fc.array(
        fc
          .record({
            solicitante: fc.constant("Ana"),
            correo: fc.constant("a@unal.edu.co"),
            categoria: fc.constantFrom(...CATEGORIAS),
            descripcion: fc.constant("Descripción de prueba válida"),
            prioridad: fc.constantFrom(...PRIORIDADES),
            estado: fc.constantFrom(...ESTADOS),
          })
          .map((d) => crearSolicitud(d)),
        { maxLength: 8 },
      );

      const arbCrit = fc.record({
        estado: fc.constantFrom("Todos", ...ESTADOS),
        categoria: fc.constantFrom("Todas", ...CATEGORIAS),
        texto: fc.constantFrom("", "Ana", "xyznoexiste"),
      });

      fc.assert(
        fc.property(arbLista, arbCrit, (lista, crit) => {
          const filtradas = filtrarSolicitudes(lista, crit);
          const html = renderListadoSolicitudes(filtradas, {
            origen: "sin-resultados",
          });
          const tieneMsg = html.includes("No se encontraron solicitudes");
          assert.equal(tieneMsg, filtradas.length === 0);
        }),
        { numRuns: 80 },
      );
    } finally {
      restaurar();
    }
  });
});
