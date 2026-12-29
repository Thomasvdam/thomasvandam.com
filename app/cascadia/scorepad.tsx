"use client";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Animal, Land, Meeple, Pinecone, Seal, Subtotal } from "./art";
import {
  freshGame,
  habitats,
  MAX_PLAYERS,
  restore,
  soloRank,
  tally,
  wildlife,
  winners,
  type Category,
  type Habitat,
} from "./model";
import s from "./scorepad.module.css";

const key = "cascadia-v1";
const subscribe = () => () => {};

export function Scorepad() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return hydrated ? <Pad /> : null;
}

/** Enter and the vertical arrows move along a player's column, as on paper. */
function moveInColumn(event: KeyboardEvent<HTMLInputElement>) {
  const step = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step || event.nativeEvent.isComposing) return;
  event.preventDefault();
  const boxes = [
    ...event.currentTarget
      .closest("table")!
      .querySelectorAll<HTMLInputElement>("input"),
  ].sort((a, b) => Number(a.dataset.column) - Number(b.dataset.column));
  const next = boxes[boxes.indexOf(event.currentTarget) + step];
  if (next) next.focus();
  else if (event.key === "Enter") event.currentTarget.blur();
}

function Pad() {
  const [game, setGame] = useState(() => {
    try {
      return restore(localStorage.getItem(key));
    } catch {
      return freshGame();
    }
  });
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(game));
    } catch {
      /* Storage unavailable. Continue in memory. */
    }
  }, [game]);

  const { count } = game;
  const players = game.players.slice(0, count);
  const { bonus, columns } = tally(game);
  const won = winners(game);
  const solo = count === 1;
  const name = (i: number) => players[i].name.trim() || `Player ${i + 1}`;
  const rank = solo && won.length ? soloRank(columns[0].total) : undefined;

  function update(i: number, patch: Partial<(typeof players)[number]>) {
    setGame((g) => ({
      ...g,
      players: g.players.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    }));
  }
  function write(i: number, category: Category, text: string) {
    if (!/^\d{0,3}$/.test(text)) return;
    const scores = { ...players[i].scores };
    if (text) scores[category] = Number(text);
    else delete scores[category];
    update(i, { scores });
  }

  function row(category: Category, icon: ReactNode, habitat?: Habitat) {
    return (
      <tr key={category} className={habitat && s.habitat}>
        <Heading icon={icon}>{category}</Heading>
        {players.map((player, i) => {
          const extra = habitat && bonus[habitat]?.[i];
          return (
            <td key={i}>
              <input
                aria-label={`${name(i)}, ${category}`}
                data-column={i}
                // iOS shows its digits-only keypad for this; Safari adds prev/next/done above it.
                inputMode="numeric"
                type="number"
                min={0}
                max={999}
                enterKeyHint={
                  category === "Nature tokens" && i === count - 1
                    ? "done"
                    : "next"
                }
                autoComplete="off"
                value={player.scores[category] ?? ""}
                onFocus={(e) => e.target.select()}
                onBeforeInput={(e) => {
                  if (/\D/.test(e.data)) e.preventDefault();
                }}
                onKeyDown={moveInColumn}
                onChange={(e) => write(i, category, e.target.value)}
              />
              {habitat && (
                <output aria-label={`${name(i)}, ${category} bonus`}>
                  {extra === undefined ? "" : extra || "–"}
                </output>
              )}
            </td>
          );
        })}
      </tr>
    );
  }
  function sums(
    label: string,
    icon: ReactNode,
    field: "animals" | "land" | "total",
  ) {
    return (
      <tr className={field === "total" ? s.total : s.subtotal}>
        <Heading icon={icon}>{label}</Heading>
        {columns.map((column, i) => {
          const winner = field === "total" && !solo && won.includes(i);
          return (
            <td key={i} data-winner={winner || undefined}>
              <output aria-label={`${name(i)}, ${label}`}>
                {column[field] || ""}
              </output>
              {winner && <span className={s.hidden}>Winner</span>}
            </td>
          );
        })}
      </tr>
    );
  }

  return (
    <section
      className={s.sheet}
      style={{ "--players": count } as CSSProperties}
      aria-label="Scorepad"
    >
      <div className={s.bar}>
        <div role="group" aria-label="Players">
          <button
            aria-label="Remove player"
            disabled={solo}
            onClick={() => setGame({ ...game, count: count - 1 })}
          >
            <Minus size={18} />
          </button>
          <span aria-live="polite">
            {count} {solo ? "player" : "players"}
          </span>
          <button
            aria-label="Add player"
            disabled={count === MAX_PLAYERS}
            onClick={() => setGame({ ...game, count: count + 1 })}
          >
            <Plus size={18} />
          </button>
        </div>
        <button onClick={() => dialog.current?.showModal()}>
          <RotateCcw size={16} />
          New game
        </button>
      </div>

      <div className={s.frame}>
        <table>
          <thead>
            <tr>
              <Heading icon={<Meeple />}>Player</Heading>
              {players.map((player, i) => (
                <th key={i} scope="col">
                  <input
                    aria-label={`Player ${i + 1} name`}
                    data-column={i}
                    placeholder={`Player ${i + 1}`}
                    maxLength={20}
                    autoComplete="off"
                    enterKeyHint="next"
                    value={player.name}
                    onKeyDown={moveInColumn}
                    onChange={(e) => update(i, { name: e.target.value })}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {wildlife.map((kind) => row(kind, <Animal kind={kind} />))}
            {sums("Wildlife", <Subtotal letter="W" />, "animals")}
          </tbody>
          <tbody>
            {habitats.map((kind) =>
              row(kind, <Land kind={kind} id={`pad-${kind}`} />, kind),
            )}
            {sums("Habitats", <Subtotal letter="H" />, "land")}
          </tbody>
          <tbody>{row("Nature tokens", <Pinecone />)}</tbody>
          <tbody>{sums("Total", <Seal />, "total")}</tbody>
        </table>
      </div>
      <p className={s.rank} role="status">
        {rank}
      </p>

      <dialog
        ref={dialog}
        aria-labelledby="new-game"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <form method="dialog">
          <h2 id="new-game">New game?</h2>
          <p>All scores will be cleared. Names stay.</p>
          <div>
            <button>Cancel</button>
            <button
              className={s.primary}
              onClick={() =>
                setGame({
                  ...game,
                  players: game.players.map((p) => ({ ...p, scores: {} })),
                })
              }
            >
              Clear scores
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}

function Heading({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <th scope="row" className={s.heading}>
      <div>
        {icon}
        <span>{children}</span>
      </div>
    </th>
  );
}
