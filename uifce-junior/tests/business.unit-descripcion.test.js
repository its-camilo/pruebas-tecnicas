import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("business — longitud de descripción", () => {
  it("rechaza 9 y 201; acepta 10 y 200 tras recortar espacios", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const base = {
        solicitante: "Ana López",
        correo: "alopez@unal.edu.co",
        categoria: "Software",
        prioridad: "Media",
      };

      const r9 = UIFCE.business.validarFormularioSolicitud({
        ...base,
        descripcion: "123456789",
      });
      assert.equal(r9.ok, false);

      const r10 = UIFCE.business.validarFormularioSolicitud({
        ...base,
        descripcion: "1234567890",
      });
      assert.equal(r10.ok, true);

      const r200 = UIFCE.business.validarFormularioSolicitud({
        ...base,
        descripcion: "a".repeat(200),
      });
      assert.equal(r200.ok, true);

      const r201 = UIFCE.business.validarFormularioSolicitud({
        ...base,
        descripcion: "a".repeat(201),
      });
      assert.equal(r201.ok, false);

      const conEspacios = UIFCE.business.validarFormularioSolicitud({
        ...base,
        descripcion: "  " + "a".repeat(10) + "  ",
      });
      assert.equal(conEspacios.ok, true);
      assert.equal(conEspacios.datos.descripcion.length, 10);
    } finally {
      restaurar();
    }
  });
});
