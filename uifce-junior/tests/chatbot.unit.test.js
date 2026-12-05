import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cargarUifce } from "./helpers/loadUifce.js";

describe("Uifcito — flujo local", () => {
  it("valida nombre, correo y problema; rechaza fuera de tema", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const bot = UIFCE.chatbot;

      assert.equal(bot.validarPaso("nombre", "Camilo").ok, true);
      assert.equal(bot.validarPaso("nombre", "").ok, false);
      assert.equal(bot.validarPaso("nombre", "cuál es el clima?").ok, false);
      assert.equal(bot.validarPaso("nombre", "hola").ok, false);

      assert.equal(bot.validarPaso("correo", "clagos@unal.edu.co").ok, true);
      assert.equal(bot.validarPaso("correo", "malo").ok, false);

      assert.equal(
        bot.validarPaso("problema", "el pc no se enciende").ok,
        true,
      );
      assert.equal(bot.validarPaso("problema", "corto").ok, false);
    } finally {
      restaurar();
    }
  });

  it("avanza nombre → correo → problema → resumen y reinicia estado", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      const bot = UIFCE.chatbot;
      bot.establecerPaso("nombre", {
        nombre: "",
        correo: "",
        problema: "",
        categoria: "Software",
        prioridad: "Media",
      });

      bot.avanzarConValor("Camilo");
      assert.equal(bot.obtenerEstado().paso, "correo");
      assert.equal(bot.obtenerEstado().datos.nombre, "Camilo");

      bot.avanzarConValor("clagos@unal.edu.co");
      assert.equal(bot.obtenerEstado().paso, "problema");

      bot.avanzarConValor("el pc no se enciende");
      const fin = bot.obtenerEstado();
      assert.equal(fin.paso, "resumen");
      assert.equal(fin.datos.problema, "el pc no se enciende");
      assert.ok(["Software", "Hardware", "Acceso", "Otro"].includes(fin.datos.categoria));

      bot.reiniciar();
      const limpio = bot.obtenerEstado();
      assert.equal(limpio.paso, "nombre");
      assert.equal(limpio.datos.nombre, "");
      assert.equal(limpio.datos.correo, "");
      assert.equal(limpio.datos.problema, "");
    } finally {
      restaurar();
    }
  });

  it("infiere categoría Hardware y prioridad Alta para fallos críticos de equipo", () => {
    const { UIFCE, restaurar } = cargarUifce();
    try {
      assert.equal(
        UIFCE.chatbot.inferirCategoria("el pc no se enciende"),
        "Hardware",
      );
      assert.equal(
        UIFCE.chatbot.inferirPrioridad("el pc no se enciende"),
        "Alta",
      );
    } finally {
      restaurar();
    }
  });
});
