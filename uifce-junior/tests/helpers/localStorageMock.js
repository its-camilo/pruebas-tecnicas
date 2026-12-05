/**
 * Mock en memoria con el mismo contrato que localStorage.
 */
export function crearLocalStorageMock() {
  /** @type {Map<string, string>} */
  const mapa = new Map();

  return {
    getItem(clave) {
      return mapa.has(clave) ? mapa.get(clave) : null;
    },
    setItem(clave, valor) {
      mapa.set(String(clave), String(valor));
    },
    removeItem(clave) {
      mapa.delete(clave);
    },
    clear() {
      mapa.clear();
    },
    key(indice) {
      return [...mapa.keys()][indice] ?? null;
    },
    get length() {
      return mapa.size;
    },
  };
}

/**
 * Instala el mock en globalThis.localStorage y devuelve restauración.
 * @returns {() => void}
 */
export function instalarLocalStorageMock() {
  const previo = globalThis.localStorage;
  const mock = crearLocalStorageMock();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: mock,
  });
  return () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      writable: true,
      value: previo,
    });
  };
}
