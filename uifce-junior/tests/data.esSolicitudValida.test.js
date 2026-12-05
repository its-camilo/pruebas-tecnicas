import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("data — esSolicitudValida", () => {
  it("acepta solicitudes bien formadas y rechaza incompletas", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const s = UIFCE.data.crearSolicitud({
        solicitante: "Ana",
        correo: "ana@unal.edu.co",
        categoria: "Software",
        descripcion: "Formulario no carga bien",
        prioridad: "Alta",
        estado: "Pendiente",
      });
      assert.equal(UIFCE.data.esSolicitudValida(s), true);
      assert.equal(UIFCE.data.esSolicitudValida(null), false);
      assert.equal(UIFCE.data.esSolicitudValida({ ...s, estado: "X" }), false);
      assert.equal(UIFCE.data.esSolicitudValida({ ...s, id: "" }), false);
    } finally {
      restaurar();
    }
  });
});
