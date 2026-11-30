import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrayBoard, Board, CodePanel } from "@/components/viz/Board";
import { Quiz } from "@/components/viz/Quiz";
import {
  HEAD,
  OPS,
  SORT_OPS,
  randomNodes,
  run,
  runSort,
  type Kind,
  type SortKind,
  type Snapshot,
  type VNode,
} from "@/lib/ds/engine";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Punteros — Visualizador de Estructuras de Datos" },
      {
        name: "description",
        content:
          "Mirá paso a paso cómo se mueven nodos y punteros en listas enlazadas, pilas y colas, con el código Java iluminado.",
      },
      { property: "og:title", content: "Punteros — Visualizador de Estructuras de Datos" },
      {
        property: "og:description",
        content: "Repaso interactivo de listas, pilas y colas con animaciones paso a paso.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type ViewKind = Kind | "ordenacion";

const KINDS: { k: ViewKind; label: string; hint: string }[] = [
  { k: "lista", label: "Lista enlazada", hint: "simple" },
  { k: "pila", label: "Pila", hint: "LIFO" },
  { k: "cola", label: "Cola", hint: "FIFO" },
  { k: "ordenacion", label: "Ordenación", hint: "algoritmos" },
];

function idle(kind: Kind, nodes: VNode[]): Snapshot {
  const p: Record<string, number | null> = { [HEAD[kind]]: nodes[0]?.id ?? null };
  if (kind === "cola") p["fin"] = nodes.at(-1)?.id ?? null;
  return {
    nodes,
    floating: null,
    pointers: p,
    line: -1,
    msg: "Elegí una operación y dale a Play.",
    focus: null,
  };
}

function idleSort(nodes: VNode[]): Snapshot {
  return {
    nodes,
    slots: nodes,
    floating: null,
    pointers: {},
    line: -1,
    msg: "Elegí un método de ordenamiento y dale a Ejecutar.",
    focus: null,
  };
}

function Index() {
  const [mode, setMode] = useState<"explorar" | "quiz">("explorar");
  const [kind, setKind] = useState<ViewKind>("lista");
  const [nodes, setNodes] = useState<VNode[]>([]);
  const [opKey, setOpKey] = useState("agregarFinal");
  const [value, setValue] = useState(42);
  const [steps, setSteps] = useState<Snapshot[]>([]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);

  useEffect(() => {
    setNodes(randomNodes(3));
  }, []);
  const operations = kind === "ordenacion" ? SORT_OPS : OPS[kind];
  const op = operations.find((o) => o.key === opKey) ?? operations[0]!;
  const snap = steps[i] ?? (kind === "ordenacion" ? idleSort(nodes) : idle(kind, nodes));

  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setInterval(() => setI((x) => Math.min(x + 1, steps.length - 1)), speed);
    return () => clearInterval(t);
  }, [playing, i, steps.length, speed]);

  const start = () => {
    if (kind === "ordenacion") {
      const { steps: s, final } = runSort(op.key as SortKind, nodes);
      setSteps(s);
      setI(0);
      setPlaying(true);
      setNodes(final);
      return;
    }
    const { steps: s, final } = run(kind, op.key, nodes, value);
    setSteps(s);
    setI(0);
    setPlaying(true);
    setNodes(final);
  };
  const changeKind = (k: ViewKind) => {
    setKind(k);
    setOpKey(k === "ordenacion" ? SORT_OPS[0]!.key : OPS[k][0]!.key);
    setSteps([]);
    setI(0);
    setPlaying(false);
    setNodes(randomNodes(k === "ordenacion" ? 6 : 3));
  };
  const reset = () => {
    setSteps([]);
    setI(0);
    setPlaying(false);
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">
            Punteros<span className="text-pointer">.</span>
          </h1>
          <p className="text-muted-foreground">Mirá cómo se mueven los nodos, paso a paso.</p>
        </div>
        <div className="flex rounded-xl border bg-card p-1">
          {(["explorar", "quiz"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === m ? "bg-foreground text-background" : "text-muted-foreground"}`}
            >
              {m === "explorar" ? "Explorar" : "Ponerme a prueba"}
            </button>
          ))}
        </div>
      </header>

      {mode === "quiz" ? (
        <Quiz />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {KINDS.map((x) => (
              <button
                key={x.k}
                onClick={() => changeKind(x.k)}
                className={`rounded-xl border-2 px-4 py-2 text-left ${kind === x.k ? "border-foreground bg-accent" : "border-border bg-card"}`}
              >
                <div className="font-semibold">{x.label}</div>
                <div className="font-mono text-xs text-muted-foreground">{x.hint}</div>
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_1fr]">
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3">
                <select
                  value={op.key}
                  onChange={(e) => {
                    setOpKey(e.target.value);
                    reset();
                  }}
                  className="rounded-lg border bg-background px-3 py-2 font-mono text-sm"
                >
                  {operations.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {op.needsValue && (
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-20 rounded-lg border bg-background px-3 py-2 font-mono text-sm"
                  />
                )}
                <button
                  onClick={start}
                  disabled={playing}
                  className="ml-auto rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  Ejecutar
                </button>
              </div>
              <CodePanel code={op.code} line={snap.line} />
            </section>

            <section className="flex flex-col rounded-2xl border bg-card p-6 shadow-sm">
              <div className="flex-1">
                {kind === "ordenacion" ? <ArrayBoard snap={snap} /> : <Board snap={snap} />}
              </div>
              <div className="mt-6 rounded-lg bg-muted px-4 py-3 text-sm">
                <span className="font-mono text-xs text-muted-foreground">
                  {steps.length ? `paso ${i + 1}/${steps.length}` : "listo"}
                </span>
                <p className="font-medium">
                  {snap.msg}
                  {snap.result && (
                    <>
                      {" "}
                      → <b className="font-mono text-primary">{snap.result}</b>
                    </>
                  )}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setPlaying(false);
                    setI((x) => Math.max(0, x - 1));
                  }}
                  disabled={!steps.length || i === 0}
                  className="rounded-lg border bg-background px-3 py-2 text-sm disabled:opacity-40"
                >
                  ◀ Anterior
                </button>
                <button
                  onClick={() => {
                    if (i >= steps.length - 1) setI(0);
                    setPlaying((p) => !p);
                  }}
                  disabled={!steps.length}
                  className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background disabled:opacity-40"
                >
                  {playing ? "Pausa" : "Play"}
                </button>
                <button
                  onClick={() => {
                    setPlaying(false);
                    setI((x) => Math.min(steps.length - 1, x + 1));
                  }}
                  disabled={!steps.length || i >= steps.length - 1}
                  className="rounded-lg border bg-background px-3 py-2 text-sm disabled:opacity-40"
                >
                  Siguiente ▶
                </button>
                <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                  🐢
                  <input
                    type="range"
                    min={200}
                    max={2000}
                    step={100}
                    value={2200 - speed}
                    onChange={(e) => setSpeed(2200 - Number(e.target.value))}
                    className="accent-primary"
                  />
                  🐇
                </label>
                <button
                  onClick={() => {
                    reset();
                    setNodes(randomNodes(kind === "ordenacion" ? 6 : 3));
                  }}
                  className="rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  Nueva al azar
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
