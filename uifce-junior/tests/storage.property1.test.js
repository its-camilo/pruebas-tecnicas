import assert from "node:assert/strict";
import { describe, it } from "node:test";
import fc from "fast-check";
import { cargarUifce } from "./helpers/loadUifce.js";

// Feature: gestor-solicitudes-uifce, Property 1: Round-trip de persistencia
describe("Property 1: round-trip de persistencia", () => {
  it("guardar y cargar produce lista equivalente en contenido y orden", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      const { CATEGORIAS, PRIORIDADES, ESTADOS, crearSolicitud, esSolicitudValida } =
        UIFCE.data;
      const { guardarSolicitudes, cargarSolicitudes, STORAGE_KEY } = UIFCE.storage;

      const arb = fc.array(
        fc
          .record({
            solicitante: fc.string({ minLength: 1, maxLength: 40 }),
            correo: fc.constant("u@unal.edu.co"),
            categoria: fc.constantFrom(...CATEGORIAS),
            descripcion: fc.string({ minLength: 10, maxLength: 80 }),
            prioridad: fc.constantFrom(...PRIORIDADES),
            estado: fc.constantFrom(...ESTADOS),
          })
          .map((d) => crearSolicitud(d))
          .filter((s) => esSolicitudValida(s)),
        { maxLength: 12 },
      );

      fc.assert(
        fc.property(arb, (lista) => {
          localStorage.removeItem(STORAGE_KEY);
          const guardado = guardarSolicitudes(lista);
          assert.equal(guardado.ok, true);
          const { solicitudes, error } = cargarSolicitudes();
          assert.equal(error, null);
          assert.equal(solicitudes.length, lista.length);
          for (let i = 0; i < lista.length; i += 1) {
            assert.equal(solicitudes[i].id, lista[i].id);
            assert.equal(solicitudes[i].solicitante, lista[i].solicitante);
            assert.equal(solicitudes[i].correo, lista[i].correo);
            assert.equal(solicitudes[i].categoria, lista[i].categoria);
            assert.equal(solicitudes[i].descripcion, lista[i].descripcion);
            assert.equal(solicitudes[i].prioridad, lista[i].prioridad);
            assert.equal(solicitudes[i].estado, lista[i].estado);
            assert.equal(solicitudes[i].fechaCreacion, lista[i].fechaCreacion);
          }
        }),
        { numRuns: 80 },
      );
    } finally {
      restaurar();
    }
  });
});
