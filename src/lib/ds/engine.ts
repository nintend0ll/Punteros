export type Kind = "lista" | "pila" | "cola";
export interface VNode {
  id: number;
  val: number;
}
export interface Snapshot {
  nodes: VNode[]; // en orden de enlace
  slots?: (VNode | null)[]; // posiciones del arreglo durante una ordenación
  floating: VNode | null; // nodo creado aún no enlazado
  pointers: Record<string, number | null>; // nombre -> id de nodo (null = null)
  line: number; // línea de código iluminada (0-based)
  msg: string;
  focus: number | null;
  result?: string;
}
export interface Op {
  key: string;
  label: string;
  needsValue: boolean;
  code: string[];
}

export type SortKind = "insertionSort" | "selectionSort" | "bubbleSort";

export const SORT_OPS: { key: SortKind; label: string; needsValue: false; code: string[] }[] = [
  {
    key: "insertionSort",
    label: "Insertion sort",
    needsValue: false,
    code: [
      "public static void insertionSort(int[] arr) {",
      "  for (int i = 1; i < arr.length; i++) {",
      "    int clave = arr[i];",
      "    int j = i - 1;",
      "    while (j >= 0 && arr[j] > clave) {",
      "      arr[j + 1] = arr[j];",
      "      j = j - 1;",
      "    }",
      "    arr[j + 1] = clave;",
      "  }",
      "}",
    ],
  },
  {
    key: "selectionSort",
    label: "Selection sort",
    needsValue: false,
    code: [
      "public static void selectionSort(int[] arr) {",
      "  for (int i = 0; i < arr.length - 1; i++) {",
      "    int minIndex = i;",
      "    for (int j = i + 1; j < arr.length; j++) {",
      "      if (arr[j] < arr[minIndex]) {",
      "        minIndex = j;",
      "      }",
      "    }",
      "    if (minIndex != i) {",
      "      int temp = arr[i];",
      "      arr[i] = arr[minIndex];",
      "      arr[minIndex] = temp;",
      "    }",
      "  }",
      "}",
    ],
  },
  {
    key: "bubbleSort",
    label: "Bubble sort",
    needsValue: false,
    code: [
      "public void bubbleSort(int[] arr) {",
      "  for (int i = 0; i < arr.length - 1; i++) {",
      "    for (int j = 0; j < arr.length - 1 - i; j++) {",
      "      if (arr[j] > arr[j + 1]) {",
      "        int temp = arr[j];",
      "        arr[j] = arr[j + 1];",
      "        arr[j + 1] = temp;",
      "      }",
      "    }",
      "  }",
      "}",
    ],
  },
];

let nextId = 1;
export const newId = () => nextId++;

const clone = (n: VNode[]) => n.map((x) => ({ ...x }));

class Recorder {
  steps: Snapshot[] = [];
  constructor(
    public nodes: VNode[],
    public headName: string,
  ) {}
  snap(line: number, msg: string, extra: Partial<Snapshot> = {}) {
    this.steps.push({
      nodes: clone(this.nodes),
      floating: null,
      pointers: { [this.headName]: this.nodes[0]?.id ?? null },
      line,
      msg,
      focus: null,
      ...extra,
    });
  }
}

export const OPS: Record<Kind, Op[]> = {
  lista: [
    {
      key: "agregarInicio",
      label: "agregarInicio(x)",
      needsValue: true,
      code: [
        "public void agregarInicio(int x) {",
        "  Nodo nuevo = new Nodo(x);",
        "  nuevo.setSig(inicio);",
        "  inicio = nuevo;",
        "}",
      ],
    },
    {
      key: "agregarFinal",
      label: "agregarFinal(x)",
      needsValue: true,
      code: [
        "public void agregarFinal(int x) {",
        "  Nodo nuevo = new Nodo(x);",
        "  if (inicio == null) { inicio = nuevo; return; }",
        "  Nodo actual = inicio;",
        "  while (actual.getSig() != null) {",
        "    actual = actual.getSig();",
        "  }",
        "  actual.setSig(nuevo);",
        "}",
      ],
    },
    {
      key: "buscar",
      label: "buscar(x)",
      needsValue: true,
      code: [
        "public boolean buscar(int x) {",
        "  Nodo actual = inicio;",
        "  while (actual != null) {",
        "    if (actual.getDato() == x) return true;",
        "    actual = actual.getSig();",
        "  }",
        "  return false;",
        "}",
      ],
    },
    {
      key: "eliminar",
      label: "eliminar(x)",
      needsValue: true,
      code: [
        "public void eliminar(int x) {",
        "  if (inicio == null) return;",
        "  if (inicio.getDato() == x) { inicio = inicio.getSig(); return; }",
        "  Nodo actual = inicio;",
        "  while (actual.getSig() != null && actual.getSig().getDato() != x) {",
        "    actual = actual.getSig();",
        "  }",
        "  if (actual.getSig() != null) actual.setSig(actual.getSig().getSig());",
        "}",
      ],
    },
  ],
  pila: [
    {
      key: "push",
      label: "apilar(x)",
      needsValue: true,
      code: [
        "public void apilar(int x) {",
        "  Nodo nuevo = new Nodo(x);",
        "  nuevo.setSig(tope);",
        "  tope = nuevo;",
        "}",
      ],
    },
    {
      key: "pop",
      label: "desapilar()",
      needsValue: false,
      code: [
        "public int desapilar() {",
        "  if (tope == null) throw new PilaVacia();",
        "  int dato = tope.getDato();",
        "  tope = tope.getSig();",
        "  return dato;",
        "}",
      ],
    },
  ],
  cola: [
    {
      key: "enqueue",
      label: "encolar(x)",
      needsValue: true,
      code: [
        "public void encolar(int x) {",
        "  Nodo nuevo = new Nodo(x);",
        "  if (fin == null) { frente = fin = nuevo; return; }",
        "  fin.setSig(nuevo);",
        "  fin = nuevo;",
        "}",
      ],
    },
    {
      key: "dequeue",
      label: "desencolar()",
      needsValue: false,
      code: [
        "public int desencolar() {",
        "  if (frente == null) throw new ColaVacia();",
        "  int dato = frente.getDato();",
        "  frente = frente.getSig();",
        "  if (frente == null) fin = null;",
        "  return dato;",
        "}",
      ],
    },
  ],
};

export const HEAD: Record<Kind, string> = { lista: "inicio", pila: "tope", cola: "frente" };

/** Ejecuta la operación real y graba la "película" de pasos. Devuelve pasos y estado final. */
export function run(
  kind: Kind,
  op: string,
  start: VNode[],
  x: number,
): { steps: Snapshot[]; final: VNode[] } {
  const r = new Recorder(clone(start), HEAD[kind]);
  const tail = () => (kind === "cola" ? { fin: r.nodes.at(-1)?.id ?? null } : {});
  const P = (o: Record<string, number | null> = {}) => ({
    [HEAD[kind]]: r.nodes[0]?.id ?? null,
    ...tail(),
    ...o,
  });

  if (op === "agregarInicio" || op === "push") {
    const n = { id: newId(), val: x };
    r.snap(1, `Se crea un nodo nuevo con dato ${x}`, {
      floating: n,
      pointers: P({ nuevo: n.id }),
      focus: n.id,
    });
    r.snap(2, `nuevo.sig apunta a ${HEAD[kind]}`, {
      floating: n,
      pointers: P({ nuevo: n.id }),
      focus: n.id,
    });
    r.nodes.unshift(n);
    r.snap(3, `${HEAD[kind]} ahora apunta al nuevo nodo`, {
      pointers: P({ nuevo: n.id }),
      focus: n.id,
    });
  } else if (op === "agregarFinal" || op === "enqueue") {
    const n = { id: newId(), val: x };
    r.snap(1, `Se crea un nodo nuevo con dato ${x}`, {
      floating: n,
      pointers: P({ nuevo: n.id }),
      focus: n.id,
    });
    if (!r.nodes.length) {
      r.nodes.push(n);
      r.snap(2, "Estructura vacía: el nuevo nodo es el primero", {
        pointers: P({ nuevo: n.id }),
        focus: n.id,
      });
    } else if (kind === "cola") {
      r.snap(3, "fin.setSig(nuevo)", {
        floating: n,
        pointers: P({ nuevo: n.id }),
        focus: r.nodes.at(-1)!.id,
      });
      r.nodes.push(n);
      r.snap(4, "fin avanza al nuevo nodo", { pointers: P({ nuevo: n.id }), focus: n.id });
    } else {
      let i = 0;
      r.snap(3, "actual comienza en inicio", {
        floating: n,
        pointers: P({ nuevo: n.id, actual: r.nodes[0]!.id }),
        focus: r.nodes[0]!.id,
      });
      while (i < r.nodes.length - 1) {
        r.snap(4, `¿actual.getSig() != null? Sí`, {
          floating: n,
          pointers: P({ nuevo: n.id, actual: r.nodes[i]!.id }),
          focus: r.nodes[i]!.id,
        });
        i++;
        r.snap(5, `actual avanza al nodo ${r.nodes[i]!.val}`, {
          floating: n,
          pointers: P({ nuevo: n.id, actual: r.nodes[i]!.id }),
          focus: r.nodes[i]!.id,
        });
      }
      r.snap(4, "actual.getSig() es null: fin del recorrido", {
        floating: n,
        pointers: P({ nuevo: n.id, actual: r.nodes[i]!.id }),
        focus: r.nodes[i]!.id,
      });
      const last = r.nodes[i]!.id;
      r.nodes.push(n);
      r.snap(7, "actual.setSig(nuevo): queda enlazado al final", {
        pointers: P({ nuevo: n.id, actual: last }),
        focus: n.id,
      });
    }
  } else if (op === "buscar") {
    let i = 0;
    r.snap(1, "actual comienza en inicio", {
      pointers: P({ actual: r.nodes[0]?.id ?? null }),
      focus: r.nodes[0]?.id ?? null,
    });
    let found = false;
    while (i < r.nodes.length) {
      const c = r.nodes[i]!;
      r.snap(3, `¿${c.val} == ${x}? ${c.val === x ? "¡Sí!" : "No"}`, {
        pointers: P({ actual: c.id }),
        focus: c.id,
      });
      if (c.val === x) {
        found = true;
        r.snap(3, "Devuelve true", { pointers: P({ actual: c.id }), focus: c.id, result: "true" });
        break;
      }
      i++;
      r.snap(4, "actual = actual.getSig()", {
        pointers: P({ actual: r.nodes[i]?.id ?? null }),
        focus: r.nodes[i]?.id ?? null,
      });
    }
    if (!found)
      r.snap(6, "Se llegó a null: devuelve false", {
        pointers: P({ actual: null }),
        result: "false",
      });
  } else if (op === "eliminar") {
    if (!r.nodes.length) r.snap(1, "Lista vacía: no hay nada que eliminar");
    else if (r.nodes[0]!.val === x) {
      r.snap(2, `inicio contiene ${x}`, { focus: r.nodes[0]!.id });
      r.nodes.shift();
      r.snap(2, "inicio salta al siguiente nodo", {});
    } else {
      let i = 0;
      r.snap(3, "actual comienza en inicio", {
        pointers: P({ actual: r.nodes[0]!.id }),
        focus: r.nodes[0]!.id,
      });
      while (i < r.nodes.length - 1 && r.nodes[i + 1]!.val !== x) {
        r.snap(4, `El siguiente (${r.nodes[i + 1]!.val}) no es ${x}`, {
          pointers: P({ actual: r.nodes[i]!.id }),
          focus: r.nodes[i + 1]!.id,
        });
        i++;
        r.snap(5, "actual avanza", {
          pointers: P({ actual: r.nodes[i]!.id }),
          focus: r.nodes[i]!.id,
        });
      }
      if (i < r.nodes.length - 1) {
        r.snap(4, `El siguiente es ${x}: se detiene`, {
          pointers: P({ actual: r.nodes[i]!.id }),
          focus: r.nodes[i + 1]!.id,
        });
        const keep = r.nodes[i]!.id;
        r.nodes.splice(i + 1, 1);
        r.snap(7, "actual.setSig(actual.getSig().getSig()): el nodo queda desenlazado", {
          pointers: P({ actual: keep }),
          focus: keep,
        });
      } else r.snap(7, `${x} no está en la lista`, { pointers: P({ actual: r.nodes[i]!.id }) });
    }
  } else if (op === "pop" || op === "dequeue") {
    if (!r.nodes.length) r.snap(1, "Vacía: se lanza excepción", { result: "excepción" });
    else {
      const d = r.nodes[0]!;
      r.snap(2, `dato = ${d.val}`, { pointers: P(), focus: d.id });
      r.nodes.shift();
      r.snap(3, `${HEAD[kind]} avanza al siguiente`, { pointers: P() });
      if (kind === "cola" && !r.nodes.length)
        r.snap(4, "La cola quedó vacía: fin = null", { pointers: P() });
      r.snap(kind === "cola" ? 5 : 4, `Devuelve ${d.val}`, {
        pointers: P(),
        result: String(d.val),
      });
    }
  }
  return { steps: r.steps, final: r.nodes };
}

export function runSort(
  algorithm: SortKind,
  start: VNode[],
): { steps: Snapshot[]; final: VNode[] } {
  const slots: (VNode | null)[] = clone(start);
  const steps: Snapshot[] = [];
  const record = (line: number, msg: string, focus: number | null = null) => {
    const snapshotSlots = slots.map((node) => (node ? { ...node } : null));
    steps.push({
      nodes: snapshotSlots.filter((node): node is VNode => node !== null),
      slots: snapshotSlots,
      floating: null,
      pointers: {},
      line,
      msg,
      focus,
    });
  };
  const swap = (a: number, b: number) => {
    const temp = slots[a]!;
    slots[a] = slots[b]!;
    slots[b] = temp;
  };

  if (algorithm === "insertionSort") {
    for (let i = 1; i < slots.length; i++) {
      record(1, `i = ${i}: comienza una nueva iteración`);
      const key = slots[i]!;
      slots[i] = null;
      record(2, `Se guarda ${key.val} en clave y queda un espacio en el arreglo`, key.id);
      let j = i - 1;
      record(3, `j comienza en ${j}`);
      while (j >= 0) {
        const current = slots[j]!;
        record(
          4,
          `${current.val} > ${key.val}: ${current.val > key.val ? "sí, se desplaza" : "no"}`,
          current.id,
        );
        if (current.val <= key.val) break;
        slots[j + 1] = current;
        slots[j] = null;
        record(5, `arr[${j + 1}] recibe ${current.val}`, current.id);
        j--;
        record(6, `j retrocede a ${j}`);
      }
      if (j < 0) record(4, "j < 0: termina la comparación");
      slots[j + 1] = key;
      record(8, `clave (${key.val}) se inserta en la posición ${j + 1}`, key.id);
    }
  } else if (algorithm === "selectionSort") {
    for (let i = 0; i < slots.length - 1; i++) {
      record(1, `i = ${i}: se busca el menor elemento desde esta posición`);
      let minIndex = i;
      record(2, `El mínimo provisional es ${slots[minIndex]!.val}`, slots[minIndex]!.id);
      for (let j = i + 1; j < slots.length; j++) {
        record(3, `j = ${j}: se compara con el mínimo provisional`);
        const current = slots[j]!;
        const min = slots[minIndex]!;
        record(
          4,
          `${current.val} < ${min.val}: ${current.val < min.val ? "sí" : "no"}`,
          current.id,
        );
        if (current.val < min.val) {
          minIndex = j;
          record(5, `El nuevo mínimo es ${current.val}`, current.id);
        }
      }
      if (minIndex !== i) {
        record(8, `Se intercambia la posición ${i} con la posición ${minIndex}`);
        record(9, `temp guarda ${slots[i]!.val}`, slots[i]!.id);
        swap(i, minIndex);
        record(10, `arr[${i}] recibe ${slots[i]!.val}`, slots[i]!.id);
        record(11, `arr[${minIndex}] recibe ${slots[minIndex]!.val}`, slots[minIndex]!.id);
      }
    }
  } else {
    for (let i = 0; i < slots.length - 1; i++) {
      record(1, `i = ${i}: comienza una pasada`);
      for (let j = 0; j < slots.length - 1 - i; j++) {
        record(2, `j = ${j}: se comparan posiciones contiguas`);
        const left = slots[j]!;
        const right = slots[j + 1]!;
        record(
          3,
          `${left.val} > ${right.val}: ${left.val > right.val ? "sí, se intercambian" : "no"}`,
          left.id,
        );
        if (left.val > right.val) {
          record(4, `temp guarda ${left.val}`, left.id);
          swap(j, j + 1);
          record(5, `arr[${j}] recibe ${slots[j]!.val}`, slots[j]!.id);
          record(6, `arr[${j + 1}] recibe ${slots[j + 1]!.val}`, slots[j + 1]!.id);
        }
      }
    }
  }

  if (!steps.length) record(0, "El arreglo ya está ordenado.");
  else
    record(
      algorithm === "insertionSort" ? 9 : algorithm === "selectionSort" ? 13 : 9,
      "Ordenamiento completo.",
    );
  return {
    steps,
    final: slots.filter((node): node is VNode => node !== null),
  };
}

export function randomNodes(n: number): VNode[] {
  return Array.from({ length: n }, () => ({
    id: newId(),
    val: Math.floor(Math.random() * 90) + 10,
  }));
}
