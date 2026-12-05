import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("storage — carga inicial", () => {
  it("con localStorage vacío carga las 6 solicitudes del Anexo A y las persiste", () => {
    const { UIFCE, localStorage, restaurar } = cargarUifce();
    try {
      assert.equal(localStorage.getItem(UIFCE.storage.STORAGE_KEY), null);

      const { solicitudes, error } = UIFCE.storage.cargarSolicitudes();

      assert.equal(error, null);
      assert.equal(solicitudes.length, 6);

      const esperados = [
        ["Laura Gómez", "lgomez@unal.edu.co", "Software", "Alta", "Pendiente"],
        ["Carlos Ruiz", "cruiz@unal.edu.co", "Hardware", "Media", "En proceso"],
        ["María Torres", "mtorres@unal.edu.co", "Acceso", "Alta", "Pendiente"],
        ["Julián Pérez", "jperez@unal.edu.co", "Otro", "Baja", "Finalizada"],
        ["Andrea Silva", "asilva@unal.edu.co", "Software", "Media", "Pendiente"],
        ["Felipe Rojas", "frojas@unal.edu.co", "Hardware", "Alta", "En proceso"],
      ];

      esperados.forEach((fila, i) => {
        const s = solicitudes[i];
        assert.equal(s.solicitante, fila[0]);
        assert.equal(s.correo, fila[1]);
        assert.equal(s.categoria, fila[2]);
        assert.equal(s.prioridad, fila[3]);
        assert.equal(s.estado, fila[4]);
        assert.ok(s.id);
        assert.ok(s.fechaCreacion);
      });

      const guardado = JSON.parse(
        localStorage.getItem(UIFCE.storage.STORAGE_KEY),
      );
      assert.equal(guardado.length, 6);
    } finally {
      restaurar();
    }
  });
});
