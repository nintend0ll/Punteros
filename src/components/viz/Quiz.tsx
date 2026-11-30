import { useMemo, useState } from "react";
import { Board, CodePanel } from "./Board";
import { randomNodes, type VNode } from "@/lib/ds/engine";

type Q = { nodes: VNode[]; code: string[]; answer: number };
function makeQuiz(): Q {
  const nodes = randomNodes(4 + Math.floor(Math.random() * 3));
  if (Math.random() < 0.5) {
    const k = Math.floor(Math.random() * (nodes.length - 1)) + 1;
    return {
      nodes,
      answer: nodes[k]!.id,
      code: [
        "Nodo actual = inicio;",
        `for (int i = 0; i < ${k}; i++) {`,
        "  actual = actual.getSig();",
        "}",
      ],
    };
  }
  const lim = nodes[Math.floor(Math.random() * nodes.length)]!.val;
  let i = 0;
  while (i < nodes.length - 1 && nodes[i]!.val !== lim && !(nodes[i]!.val > lim)) i++;
  return {
    nodes,
    answer: nodes[i]!.id,
    code: [
      "Nodo actual = inicio;",
      "while (actual.getSig() != null",
      `       && actual.getDato() <= ${lim}`,
      `       && actual.getDato() != ${lim}) {`,
      "  actual = actual.getSig();",
      "}",
    ],
  };
}

export function Quiz() {
  const [seed, setSeed] = useState(0);
  const q = useMemo(makeQuiz, [seed]);
  const [pick, setPick] = useState<number | null>(null);
  const marks: Record<number, "ok" | "bad"> = {};
  if (pick !== null) {
    marks[q.answer] = "ok";
    if (pick !== q.answer) marks[pick] = "bad";
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Lee el fragmento y hacé clic en el nodo donde queda parado{" "}
          <b className="text-pointer">actual</b>.
        </p>
        <CodePanel code={q.code} line={-1} />
      </div>
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <Board
          snap={{
            nodes: q.nodes,
            floating: null,
            pointers: { inicio: q.nodes[0]!.id },
            line: -1,
            msg: "",
            focus: null,
          }}
          marks={marks}
          onNodeClick={pick === null ? setPick : undefined}
        />
        <div className="mt-6 flex items-center justify-between">
          <p className="font-medium">
            {pick === null
              ? "Elegí un nodo…"
              : pick === q.answer
                ? "¡Correcto! 🎉"
                : "Casi: el correcto está en verde."}
          </p>
          <button
            onClick={() => {
              setPick(null);
              setSeed((s) => s + 1);
            }}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Otro desafío
          </button>
        </div>
      </div>
    </div>
  );
}
