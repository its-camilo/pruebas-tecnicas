import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 2: Identificación única y fecha de creación
describe("Property 2: id único y fechaCreacion", () => {
  it("cada solicitud creada tiene id no vacío, único y fecha válida", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, ESTADOS, crearSolicitud } = UIFCE.data;

      const arbDatos = fc.array(
        fc.record({
          solicitante: fc.string({ minLength: 1, maxLength: 30 }),
          correo: fc.constant("a@b.co"),
          categoria: fc.constantFrom(...CATEGORIAS),
          descripcion: fc.string({ minLength: 10, maxLength: 40 }),
          prioridad: fc.constantFrom(...PRIORIDADES),
          estado: fc.constantFrom(...ESTADOS),
        }),
        { minLength: 1, maxLength: 20 },
      );

      fc.assert(
        fc.property(arbDatos, (lote) => {
          const creadas = lote.map((d) => crearSolicitud(d));
          const ids = creadas.map((s) => s.id);
          assert.equal(new Set(ids).size, ids.length);
          for (const s of creadas) {
            assert.ok(typeof s.id === "string" && s.id.trim() !== "");
            assert.ok(!Number.isNaN(Date.parse(s.fechaCreacion)));
          }
        }),
        { numRuns: 80 },
      );
    } finally {
      restaurar();
    }
  });
});
