import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("render — listado vacío", () => {
  it("muestra mensaje de sin datos cuando el listado completo está vacío", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const html = UIFCE.render.renderListadoSolicitudes([], {
        origen: "sin-datos",
      });
      assert.match(html, /No hay solicitudes registradas/);

      const sinResultados = UIFCE.render.renderListadoSolicitudes([], {
        origen: "sin-resultados",
      });
      assert.match(sinResultados, /No se encontraron solicitudes/);
    } finally {
      restaurar();
    }
  });
});
