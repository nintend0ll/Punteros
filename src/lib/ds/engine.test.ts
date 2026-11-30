import { describe, it, expect } from "vitest";
import { run } from "./engine";
const L = [
  { id: 901, val: 1 },
  { id: 902, val: 2 },
  { id: 903, val: 3 },
];
describe("motor", () => {
  it("agregarFinal agrega al final", () => {
    expect(run("lista", "agregarFinal", L, 9).final.map((n) => n.val)).toEqual([1, 2, 3, 9]);
  });
  it("eliminar quita el nodo", () => {
    expect(run("lista", "eliminar", L, 2).final.map((n) => n.val)).toEqual([1, 3]);
  });
  it("desapilar devuelve el tope (LIFO)", () => {
    expect(run("pila", "pop", L, 0).steps.at(-1)!.result).toBe("1");
  });
  it("buscar ausente devuelve false", () => {
    expect(run("lista", "buscar", L, 7).steps.at(-1)!.result).toBe("false");
  });
});
