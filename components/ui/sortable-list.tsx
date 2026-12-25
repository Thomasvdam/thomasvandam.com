"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

type Drag = {
  pointerId: number;
  startY: number;
  from: number;
  to: number;
  offset: number;
  tops: number[];
};

/**
 * A vertical list with equally tall rows that are reordered by their grip, or
 * with the arrow keys while a grip is focused. Rows are keyed by position, so
 * the order only changes through `onMove`, once a row is dropped.
 */
export function SortableList({
  count,
  itemLabel,
  onMove,
  children,
  className,
  rowClassName,
}: {
  count: number;
  itemLabel: (index: number) => string;
  onMove: (from: number, to: number) => void;
  children: (index: number) => ReactNode;
  className?: string;
  rowClassName?: string;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  function startDrag(event: React.PointerEvent, index: number) {
    if (drag || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      pointerId: event.pointerId,
      startY: event.pageY,
      from: index,
      to: index,
      offset: 0,
      tops: Array.from(
        list.current!.children,
        (row) => row.getBoundingClientRect().top,
      ),
    });
  }

  function moveDrag(event: React.PointerEvent) {
    if (drag?.pointerId !== event.pointerId) return;
    const { from, tops, startY } = drag;
    const top = Math.max(
      tops[0],
      Math.min(tops[tops.length - 1], tops[from] + event.pageY - startY),
    );
    const distances = tops.map((slot) => Math.abs(slot - top));
    setDrag({
      ...drag,
      offset: top - tops[from],
      to: distances.indexOf(Math.min(...distances)),
    });
  }

  function endDrag(event: React.PointerEvent) {
    if (drag?.pointerId !== event.pointerId) return;
    const { from, to, offset, tops } = drag;
    flushSync(() => {
      setDrag(null);
      if (from !== to && tops.length === count) onMove(from, to);
    });
    // The dropped row now renders in its new slot; let it glide there.
    const remaining = tops[from] + offset - tops[to];
    if (remaining && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      list.current?.children[to]?.animate(
        [
          { transform: `translateY(${remaining}px)` },
          { transform: "translateY(0)" },
        ],
        { duration: 120, easing: "ease-out" },
      );
  }

  function moveWithKeys(event: React.KeyboardEvent, index: number) {
    const step =
      event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!step || drag) return;
    event.preventDefault();
    const to = index + step;
    if (to < 0 || to >= count) return;
    onMove(index, to);
    list.current?.children[to]
      ?.querySelector<HTMLElement>("[data-sort-handle]")
      ?.focus();
  }

  function rowOffset(index: number) {
    if (!drag) return 0;
    const { from, to, offset, tops } = drag;
    if (index === from) return offset;
    if (from < index && index <= to) return tops[index - 1] - tops[index];
    if (to <= index && index < from) return tops[index + 1] - tops[index];
    return 0;
  }

  return (
    <ul ref={list} className={cn("grid gap-2.5", className)}>
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className={cn(
            "relative flex items-center gap-2",
            drag && "select-none",
            drag &&
              drag.from !== index &&
              "transition-transform duration-150 motion-reduce:transition-none",
            drag?.from === index && "z-10 drop-shadow-lg",
            rowClassName,
          )}
          style={
            drag
              ? { transform: `translateY(${rowOffset(index)}px)` }
              : undefined
          }
        >
          <button
            type="button"
            data-sort-handle=""
            aria-label={`Move ${itemLabel(index)}, position ${index + 1} of ${count}`}
            aria-keyshortcuts="ArrowUp ArrowDown"
            className="-ml-2 grid h-11 w-9 shrink-0 select-none place-items-center rounded-md opacity-60 hover:opacity-100"
            // Inline so page-level button styles can't re-enable touch scrolling.
            style={{ touchAction: "none", cursor: drag ? "grabbing" : "grab" }}
            onPointerDown={(event) => startDrag(event, index)}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={(event) => moveWithKeys(event, index)}
          >
            <GripVertical size={20} aria-hidden="true" />
          </button>
          {children(index)}
        </li>
      ))}
    </ul>
  );
}
