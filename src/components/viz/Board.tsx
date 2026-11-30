import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import type { Snapshot, VNode } from "@/lib/ds/engine";

const Arrow = () => (
  <svg width="44" height="20" viewBox="0 0 44 20" className="shrink-0 text-foreground">
    <path d="M2 10 H36" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M34 4 L42 10 L34 16 Z" fill="currentColor" />
  </svg>
);
function Box({
  n,
  focus,
  labels,
  onClick,
  mark,
  terminal,
}: {
  n: VNode;
  focus: boolean;
  labels: string[];
  onClick?: (() => void) | undefined;
  mark?: "ok" | "bad" | undefined;
  terminal?: boolean;
}) {
  return (
    <motion.div
      layout
      layoutId={`n${n.id}`}
      initial={{ opacity: 0, y: -30, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.6 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="relative flex flex-col items-center pt-9"
    >
      <div className="absolute top-0 left-1/2 flex -translate-x-1/2 gap-1">
        {labels.map((l) => (
          <motion.span
            layoutId={`p-${l}`}
            key={l}
            className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold text-primary-foreground ${l === "actual" || l === "nuevo" ? "bg-pointer" : "bg-pointer-alt"}`}
          >
            {l}↓
          </motion.span>
        ))}
      </div>
      <button
        onClick={onClick}
        disabled={!onClick}
        className={`flex overflow-hidden rounded-lg border-2 font-mono shadow-sm transition-colors ${
          mark === "ok"
            ? "border-success bg-accent"
            : mark === "bad"
              ? "border-destructive bg-card"
              : focus
                ? "border-foreground bg-highlight"
                : "border-foreground/70 bg-card"
        } ${onClick ? "cursor-pointer hover:bg-accent" : ""}`}
      >
        <span className="px-3 py-2 text-lg font-bold">{n.val}</span>
        {terminal ? (
          <span className="flex items-center border-l-2 border-inherit px-2.5 py-1.5 text-muted-foreground self-center">
            <svg width="14" height="20" viewBox="0 0 14 20" className="shrink-0">
              <path
                d="M2.5 17.5 L11.5 2.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        ) : (
          <span className="border-l-2 border-inherit px-2 py-2 text-xs text-muted-foreground self-center">
            sig
          </span>
        )}
      </button>
    </motion.div>
  );
}

export function Board({
  snap,
  onNodeClick,
  marks = {},
}: {
  snap: Snapshot;
  onNodeClick?: ((id: number) => void) | undefined;
  marks?: Record<number, "ok" | "bad">;
}) {
  const labelsFor = (id: number) =>
    Object.entries(snap.pointers)
      .filter(([, v]) => v === id)
      .map(([k]) => k);
  const nullLabels = Object.entries(snap.pointers)
    .filter(([, v]) => v === null)
    .map(([k]) => k);
  return (
    <LayoutGroup>
      <div className="min-h-24">
        <AnimatePresence>
          {snap.floating && (
            <div className="flex">
              <Box
                key={snap.floating.id}
                n={snap.floating}
                focus
                labels={labelsFor(snap.floating.id)}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-end gap-y-6 overflow-x-auto px-4 pb-2">
        <AnimatePresence mode="popLayout">
          {snap.nodes.map((n, idx) => (
            <motion.div layout key={n.id} className="flex items-end">
              <Box
                n={n}
                focus={snap.focus === n.id}
                labels={labelsFor(n.id)}
                mark={marks[n.id]}
                terminal={idx === snap.nodes.length - 1}
                onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}
              />
              <div className="pb-3">
                <Arrow />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <motion.div layout className="flex flex-col items-center">
          <div className="flex h-9 gap-1 items-start">
            {nullLabels.map((l) => (
              <span
                key={l}
                className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
              >
                {l}↓
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-1 pr-1">
            <span className="rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
              null
            </span>
          </div>
        </motion.div>
      </div>
    </LayoutGroup>
  );
}

export function ArrayBoard({ snap }: { snap: Snapshot }) {
  const slots = snap.slots ?? snap.nodes;
  return (
    <div className="flex flex-wrap items-end gap-3 overflow-x-auto px-2 py-4">
      {slots.map((node, index) => (
        <motion.div
          layout
          key={node?.id ?? `empty-${index}`}
          className="flex flex-col items-center gap-2"
        >
          <div
            className={`flex h-12 min-w-12 items-center justify-center rounded-lg border-2 px-3 font-mono text-lg font-bold shadow-sm ${
              node && snap.focus === node.id
                ? "border-foreground bg-highlight"
                : "border-foreground/70 bg-card"
            }`}
          >
            {node ? node.val : "·"}
          </div>
          <span className="font-mono text-xs text-muted-foreground">[{index}]</span>
        </motion.div>
      ))}
    </div>
  );
}

export function CodePanel({ code, line }: { code: string[]; line: number }) {
  return (
    <pre
      style={{ fontVariantLigatures: "none" }}
      className="overflow-x-auto rounded-xl bg-code p-4 font-mono text-[13px] leading-6 text-code-foreground"
    >
      {code.map((c, i) => (
        <div
          key={i}
          className={`relative rounded px-2 transition-colors duration-300 ${i === line ? "bg-highlight text-foreground" : ""}`}
        >
          <span className="mr-3 inline-block w-4 text-right opacity-40">{i + 1}</span>
          {c}
        </div>
      ))}
    </pre>
  );
}
