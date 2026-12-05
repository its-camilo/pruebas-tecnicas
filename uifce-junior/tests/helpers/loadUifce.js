/**
 * Carga los módulos IIFE del navegador en Node para pruebas.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { crearLocalStorageMock } from "./localStorageMock.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");

const ORDEN = [
  "js/data.js",
  "js/query.js",
  "js/business.js",
  "js/storage.js",
  "js/render.js",
  "js/chatbot.js",
];

function crearDocumentStub() {
  return {
    body: { appendChild() {} },
    createElement() {
      return {
        classList: {
          add() {},
          remove() {},
          contains() {
            return false;
          },
          toggle() {},
        },
        style: {},
        children: [],
        listeners: {},
        hidden: false,
        value: "",
        disabled: false,
        textContent: "",
        innerHTML: "",
        childElementCount: 0,
        scrollTop: 0,
        scrollHeight: 0,
        setAttribute() {},
        getAttribute() {
          return null;
        },
        addEventListener() {},
        appendChild() {},
        focus() {},
      };
    },
    querySelector() {
      return null;
    },
  };
}

/**
 * @returns {{ UIFCE: object, localStorage: object, restaurar: () => void }}
 */
export function cargarUifce() {
  const mock = crearLocalStorageMock();
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Error,
    RegExp,
    localStorage: mock,
    document: crearDocumentStub(),
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;

  const context = vm.createContext(sandbox);

  for (const relativo of ORDEN) {
    const codigo = fs.readFileSync(path.join(root, relativo), "utf8");
    vm.runInContext(codigo, context, { filename: relativo });
  }

  return {
    UIFCE: sandbox.UIFCE,
    localStorage: mock,
    restaurar() {
      mock.clear();
    },
  };
}
