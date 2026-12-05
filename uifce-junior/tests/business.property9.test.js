import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 9: Envío válido crea, recorta y persiste
describe("Property 9: registro válido consistente", () => {
  it("acepta, recorta, crea Pendiente y persiste", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, crearSolicitud } = UIFCE.data;
      const { validarFormularioSolicitud } = UIFCE.business;
      const { guardarSolicitudes, cargarSolicitudes, STORAGE_KEY } = UIFCE.storage;

      const arb = fc.record({
        solicitante: fc
          .string({ minLength: 1, maxLength: 20 })
          .filter((s) => s.trim().length > 0)
          .map((s) => `  ${s.trim()}  `),
        correoUser: fc.stringMatching(/^[a-z]{3,8}$/),
        categoria: fc.constantFrom(...CATEGORIAS),
        descripcionCore: fc.string({ minLength: 10, maxLength: 40 }),
        prioridad: fc.constantFrom(...PRIORIDADES),
      });

      fc.assert(
        fc.property(arb, (raw) => {
          localStorage.removeItem(STORAGE_KEY);
          const datos = {
            solicitante: raw.solicitante,
            correo: `  ${raw.correoUser}@unal.edu.co  `,
            categoria: raw.categoria,
            descripcion: `  ${raw.descripcionCore}  `,
            prioridad: raw.prioridad,
          };
          const v = validarFormularioSolicitud(datos);
          assert.equal(v.ok, true);
          assert.equal(v.datos.solicitante, raw.solicitante.trim());
          assert.equal(v.datos.correo, `${raw.correoUser}@unal.edu.co`);
          assert.equal(v.datos.descripcion, raw.descripcionCore.trim());

          const nueva = crearSolicitud({ ...v.datos, estado: "Pendiente" });
          assert.equal(nueva.estado, "Pendiente");
          guardarSolicitudes([nueva]);
          const { solicitudes } = cargarSolicitudes();
          assert.equal(solicitudes.length, 1);
          assert.equal(solicitudes[0].id, nueva.id);
        }),
        { numRuns: 60 },
      );
    } finally {
      restaurar();
    }
  });
});
