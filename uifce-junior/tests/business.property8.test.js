import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 8: Validación integral del Formulario_de_Registro
describe("Property 8: validación del formulario", () => {
  it("rechaza sii al menos un campo es inválido", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES } = UIFCE.data;
      const { validarFormularioSolicitud } = UIFCE.business;

      const arb = fc.record({
        solicitante: fc.string({ maxLength: 40 }),
        correo: fc.string({ maxLength: 40 }),
        categoria: fc.oneof(fc.constantFrom(...CATEGORIAS), fc.constant(""), fc.constant("X")),
        descripcion: fc.string({ maxLength: 220 }),
        prioridad: fc.oneof(fc.constantFrom(...PRIORIDADES), fc.constant(""), fc.constant("X")),
      });

      fc.assert(
        fc.property(arb, (datos) => {
          const r = validarFormularioSolicitud(datos);
          const s = String(datos.solicitante || "").trim();
          const c = String(datos.correo || "").trim();
          const cat = String(datos.categoria || "").trim();
          const d = String(datos.descripcion || "").trim();
          const p = String(datos.prioridad || "").trim();

          const invalido =
            s === "" ||
            c === "" ||
            !UIFCE.business.esCorreoValido(c) ||
            cat === "" ||
            !CATEGORIAS.includes(cat) ||
            d === "" ||
            !UIFCE.business.esDescripcionValida(d) ||
            p === "" ||
            !PRIORIDADES.includes(p);

          assert.equal(r.ok, !invalido);
          if (!r.ok) assert.ok(r.errores.length >= 1);
        }),
        { numRuns: 100 },
      );
    } finally {
      restaurar();
    }
  });
});
