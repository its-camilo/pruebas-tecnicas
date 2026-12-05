import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 11: búsqueda parcial en tres campos
describe("Property 11: búsqueda de texto libre", () => {
  it("encuentra subcadenas de solicitante, correo o descripción", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { crearSolicitud } = UIFCE.data;
      const { filtrarSolicitudes } = UIFCE.query;

      const arb = fc
        .record({
          solicitante: fc.string({ minLength: 3, maxLength: 20 }).filter((s) => s.trim().length >= 3),
          correoLocal: fc.stringMatching(/^[a-z]{4,8}$/),
          descripcion: fc.string({ minLength: 10, maxLength: 40 }),
          campo: fc.constantFrom("solicitante", "correo", "descripcion"),
        });

      fc.assert(
        fc.property(arb, (raw) => {
          const correo = `${raw.correoLocal}@unal.edu.co`;
          const s = crearSolicitud({
            solicitante: raw.solicitante.trim(),
            correo,
            categoria: "Software",
            descripcion: raw.descripcion,
            prioridad: "Media",
            estado: "Pendiente",
          });

          let texto;
          if (raw.campo === "solicitante") texto = s.solicitante.slice(0, 2);
          else if (raw.campo === "correo") texto = raw.correoLocal.slice(0, 3);
          else texto = s.descripcion.slice(0, 4);

          if (!texto.trim()) return;

          const res = filtrarSolicitudes([s], {
            estado: "Todos",
            categoria: "Todas",
            texto,
          });
          assert.equal(res.length, 1);
          assert.equal(res[0].id, s.id);
        }),
        { numRuns: 80 },
      );
    } finally {
      restaurar();
    }
  });
});
