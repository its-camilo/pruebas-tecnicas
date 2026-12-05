import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 6: Datos corruptos producen Datos_Iniciales y error
describe("Property 6: datos corruptos", () => {
  it("valores no válidos en localStorage devuelven iniciales y error", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      const { STORAGE_KEY, cargarSolicitudes } = UIFCE.storage;

      const corruptos = fc.oneof(
        fc.constant("{no-json"),
        fc.constant("null"),
        fc.constant('{"a":1}'),
        fc.constant("[1,2,3]"),
        fc.constant('[{"id":1}]'),
        fc.jsonValue().map((v) => JSON.stringify(v)),
      );

      fc.assert(
        fc.property(corruptos, (crudo) => {
          // Solo nos interesan los que NO son listas válidas de solicitudes
          localStorage.setItem(STORAGE_KEY, typeof crudo === "string" ? crudo : JSON.stringify(crudo));
          let parseado;
          try {
            parseado = JSON.parse(localStorage.getItem(STORAGE_KEY));
          } catch {
            parseado = null;
          }
          // [] es lista válida (vacía); solo saltamos cuando el parseo es un arreglo de solicitudes
          const pareceValida =
            Array.isArray(parseado) &&
            parseado.every(UIFCE.data.esSolicitudValida);
          if (pareceValida) return;

          const { solicitudes, error } = cargarSolicitudes();
          assert.notEqual(error, null);
          assert.equal(solicitudes.length, 6);
          assert.equal(solicitudes[0].solicitante, "Laura Gómez");
        }),
        { numRuns: 60 },
      );
    } finally {
      restaurar();
    }
  });
});
