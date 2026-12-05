import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 13: restablecimiento de criterios
describe("Property 13: criterios por defecto", () => {
  it("CRITERIOS_POR_DEFECTO siempre es Todos/Todas/vacío", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CRITERIOS_POR_DEFECTO, filtrarSolicitudes } = UIFCE.query;
      const { ESTADOS, CATEGORIAS, crearSolicitud } = UIFCE.data;

      assert.equal(CRITERIOS_POR_DEFECTO.estado, "Todos");
      assert.equal(CRITERIOS_POR_DEFECTO.categoria, "Todas");
      assert.equal(CRITERIOS_POR_DEFECTO.texto, "");

      const arbPrevios = fc.record({
        estado: fc.constantFrom("Todos", ...ESTADOS),
        categoria: fc.constantFrom("Todas", ...CATEGORIAS),
        texto: fc.string({ maxLength: 20 }),
      });

      fc.assert(
        fc.property(arbPrevios, (previos) => {
          const restaurados = {
            estado: CRITERIOS_POR_DEFECTO.estado,
            categoria: CRITERIOS_POR_DEFECTO.categoria,
            texto: CRITERIOS_POR_DEFECTO.texto,
          };
          assert.equal(restaurados.estado, "Todos");
          assert.equal(restaurados.categoria, "Todas");
          assert.equal(restaurados.texto, "");

          const s = crearSolicitud({
            solicitante: "A",
            correo: "a@b.co",
            categoria: "Software",
            descripcion: "Descripción válida xx",
            prioridad: "Alta",
            estado: "Pendiente",
          });
          const res = filtrarSolicitudes([s], restaurados);
          assert.equal(res.length, 1);
          void previos;
        }),
        { numRuns: 40 },
      );
    } finally {
      restaurar();
    }
  });
});
