import { describe, it, expect } from "vitest";
import { run, runSort, type SortKind } from "./engine";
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
  it.each([
    ["insertionSort", [3, 1, 2]],
    ["selectionSort", [3, 1, 2]],
    ["bubbleSort", [3, 1, 2]],
  ] as [SortKind, number[]][])("%s ordena y conserva los nodos", (algorithm, values) => {
    const input = values.map((val, id) => ({ id: id + 1, val }));
    const { steps, final } = runSort(algorithm, input);

    expect(final.map((node) => node.val)).toEqual([1, 2, 3]);
    expect(final.map((node) => node.id).sort()).toEqual([1, 2, 3]);
    expect(steps.at(-1)?.msg).toBe("Ordenamiento completo.");
  });
  it("insertionSort conserva el espacio mientras desplaza valores", () => {
    const { steps } = runSort("insertionSort", [
      { id: 1, val: 3 },
      { id: 2, val: 1 },
    ]);

    expect(steps.some((step) => step.slots?.includes(null))).toBe(true);
    expect(steps.at(-1)?.slots?.map((node) => node?.val)).toEqual([1, 3]);
  });
});
