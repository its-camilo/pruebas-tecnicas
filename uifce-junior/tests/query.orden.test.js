import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("query — orden por prioridad y creación", () => {
  it("muestra Alta, luego Media, luego Baja; y dentro de cada una por fechaCreacion", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const { crearSolicitud } = UIFCE.data;
      const { ordenarSolicitudes } = UIFCE.query;

      const bajaVieja = crearSolicitud({
        solicitante: "Baja Vieja",
        correo: "b1@unal.edu.co",
        categoria: "Otro",
        descripcion: "Descripción válida baja vieja",
        prioridad: "Baja",
        estado: "Pendiente",
      });
      bajaVieja.fechaCreacion = "2024-01-01T00:00:00.000Z";

      const altaNueva = crearSolicitud({
        solicitante: "Alta Nueva",
        correo: "a2@unal.edu.co",
        categoria: "Software",
        descripcion: "Descripción válida alta nueva",
        prioridad: "Alta",
        estado: "Pendiente",
      });
      altaNueva.fechaCreacion = "2024-03-01T00:00:00.000Z";

      const media = crearSolicitud({
        solicitante: "Media",
        correo: "m@unal.edu.co",
        categoria: "Hardware",
        descripcion: "Descripción válida media aquí",
        prioridad: "Media",
        estado: "En proceso",
      });
      media.fechaCreacion = "2024-02-01T00:00:00.000Z";

      const altaVieja = crearSolicitud({
        solicitante: "Alta Vieja",
        correo: "a1@unal.edu.co",
        categoria: "Acceso",
        descripcion: "Descripción válida alta vieja",
        prioridad: "Alta",
        estado: "Pendiente",
      });
      altaVieja.fechaCreacion = "2024-01-15T00:00:00.000Z";

      const bajaNueva = crearSolicitud({
        solicitante: "Baja Nueva",
        correo: "b2@unal.edu.co",
        categoria: "Otro",
        descripcion: "Descripción válida baja nueva",
        prioridad: "Baja",
        estado: "Finalizada",
      });
      bajaNueva.fechaCreacion = "2024-04-01T00:00:00.000Z";

      const ordenadas = ordenarSolicitudes([
        bajaVieja,
        altaNueva,
        media,
        altaVieja,
        bajaNueva,
      ]);

      assert.deepEqual(
        ordenadas.map((s) => s.solicitante),
        ["Alta Vieja", "Alta Nueva", "Media", "Baja Vieja", "Baja Nueva"],
      );
    } finally {
      restaurar();
    }
  });
});
