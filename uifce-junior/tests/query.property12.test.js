import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 12: El filtrado combinado equivale a la intersección de los tres criterios individuales
describe("Property 12: filtrado combinado", () => {
  it("equivale a la intersección de los tres criterios", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, ESTADOS, crearSolicitud } = UIFCE.data;
      const { filtrarSolicitudes } = UIFCE.query;

      const arbSolicitud = fc.record({
        solicitante: fc.string({ minLength: 1, maxLength: 40 }),
        correo: fc
          .tuple(fc.stringMatching(/^[a-z]{2,8}$/), fc.stringMatching(/^[a-z]{2,8}$/))
          .map(([u, d]) => `${u}@${d}.edu.co`),
        categoria: fc.constantFrom(...CATEGORIAS),
        descripcion: fc.string({ minLength: 10, maxLength: 80 }),
        prioridad: fc.constantFrom(...PRIORIDADES),
        estado: fc.constantFrom(...ESTADOS),
      }).map((d) => crearSolicitud(d));

      const arbCriterios = fc.record({
        estado: fc.constantFrom("Todos", ...ESTADOS),
        categoria: fc.constantFrom("Todas", ...CATEGORIAS),
        texto: fc.string({ maxLength: 20 }),
      });

      fc.assert(
        fc.property(fc.array(arbSolicitud, { maxLength: 12 }), arbCriterios, (lista, criterios) => {
          const resultado = filtrarSolicitudes(lista, criterios);
          const texto = criterios.texto.trim().toLowerCase();

          const referencia = lista.filter((s) => {
            const e = criterios.estado === "Todos" || s.estado === criterios.estado;
            const c =
              criterios.categoria === "Todas" || s.categoria === criterios.categoria;
            const t =
              texto === "" ||
              s.solicitante.toLowerCase().includes(texto) ||
              s.correo.toLowerCase().includes(texto) ||
              s.descripcion.toLowerCase().includes(texto);
            return e && c && t;
          });

          assert.deepEqual(resultado, referencia);
        }),
        { numRuns: 100 },
      );
    } finally {
      restaurar();
    }
  });
});
