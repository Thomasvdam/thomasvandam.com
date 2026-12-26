"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRight, Delete, Minus, Pencil, Plus, Trophy } from "lucide-react";
import { SortableList } from "@/components/ui/sortable-list";
import { moveItem } from "@/lib/move-item";
import { cn } from "@/lib/utils";
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  SANCTUARIES,
  STEPS,
  breakTie,
  finish,
  isComplete,
  leaders,
  newGame,
  nextEmpty,
  parseGame,
  regionOf,
  setFame,
  standings,
  stepLabel,
  totals,
  winners,
  type Cell,
  type Game,
  type Order,
} from "./model";
import { CardBack, Landscape, Logo, SanctuaryGate } from "./artwork";
import styles from "./scorekeeper.module.css";

const STORAGE_KEY = "faraway-v1";
const FIRST_CELL: Cell = { player: 0, step: 0 };
const ALL_STEPS = Array.from({ length: STEPS }, (_, step) => step);
const ORDERS: [Order, string][] = [
  ["region", "By region"],
  ["player", "By player"],
];
const cardId = ({ player, step }: Cell) => `card-${player}-${step}`;
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

function restore(): { game: Game | null; notice: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { game: raw ? parseGame(raw) : null, notice: "" };
  } catch {
    return { game: null, notice: "Couldn’t load the saved game." };
  }
}

export function Scorekeeper() {
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  return hydrated ? (
    <Counter />
  ) : (
    <div className={styles.shell}>
      <p>Loading…</p>
    </div>
  );
}

function CardFace({ step, fame }: { step: number; fame: number | null }) {
  if (fame === null)
    return step === SANCTUARIES ? (
      <SanctuaryGate className={styles.gate} />
    ) : (
      <CardBack className={styles.back} />
    );
  return (
    <span
      className={cn(styles.face, step === SANCTUARIES && styles.sanctuary)}
      style={{ "--step": step } as React.CSSProperties}
    >
      <b>{fame}</b>
    </span>
  );
}

function Counter() {
  const [initial] = useState(restore);
  const [game, setGame] = useState(initial.game);
  const [setup, setSetup] = useState(!initial.game);
  const [names, setNames] = useState(initial.game?.names ?? ["", "", ""]);
  const [notice, setNotice] = useState(initial.notice);
  const [cell, setCell] = useState<Cell>(
    () => (initial.game && nextEmpty(initial.game)) ?? FIRST_CELL,
  );
  // The first digit after selecting a card replaces its fame.
  const [replace, setReplace] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);

  function save(next: Game) {
    setGame(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("");
    } catch {
      setNotice("Couldn’t save. Scores will be lost if you close this tab.");
    }
  }

  function select(next: Cell) {
    flushSync(() => {
      setCell(next);
      setReplace(true);
    });
    const card = document.getElementById(cardId(next));
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest" });
  }

  function begin(next: Game) {
    flushSync(() => {
      save(next);
      setSetup(false);
    });
    window.scrollTo(0, 0);
    select(nextEmpty(next) ?? FIRST_CELL);
  }

  if (setup || !game)
    return (
      <div className={styles.shell}>
        <div className={styles.container}>
          <header className={styles.header}>
            <Link href="/boardgame-tools">← All tools</Link>
          </header>
          <h1 className={styles.title}>
            <Landscape />
            <Logo />
          </h1>
          <form
            className={styles.setup}
            onSubmit={(event) => {
              event.preventDefault();
              begin(newGame(names, game?.order));
            }}
          >
            <div className={styles.setupHeading}>
              <h2>Players</h2>
              <button
                type="button"
                aria-label="Fewer players"
                disabled={names.length === MIN_PLAYERS}
                onClick={() => setNames(names.slice(0, -1))}
              >
                <Minus size={18} />
              </button>
              <output aria-label="Number of players">{names.length}</output>
              <button
                type="button"
                aria-label="More players"
                disabled={names.length === MAX_PLAYERS}
                onClick={() => setNames([...names, ""])}
              >
                <Plus size={18} />
              </button>
            </div>
            <div className={styles.setupBody}>
              <SortableList
                count={names.length}
                itemLabel={(i) => names[i].trim() || `Player ${i + 1}`}
                onMove={(from, to) => setNames(moveItem(names, from, to))}
              >
                {(i) => (
                  <input
                    aria-label={`Player ${i + 1} name`}
                    value={names[i]}
                    maxLength={24}
                    autoComplete="off"
                    placeholder={`Player ${i + 1}`}
                    onChange={(event) =>
                      setNames(
                        names.map((value, j) =>
                          j === i ? event.target.value : value,
                        ),
                      )
                    }
                  />
                )}
              </SortableList>
              {game && <p className={styles.hint}>This resets the scores.</p>}
              <button className={styles.primary} type="submit">
                Start scoring
                <ArrowRight size={20} />
              </button>
              {game && (
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => setSetup(false)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          {notice && (
            <p className={styles.notice} role="alert">
              {notice}
            </p>
          )}
        </div>
      </div>
    );

  const current = game;
  const { finished } = current;
  const scores = totals(current);
  const complete = isComplete(current);
  const winning = winners(current);
  const tied = finished ? leaders(current) : [];
  const fame = current.scores[cell.player][cell.step];

  function type(digit: number) {
    const next = replace ? digit : (fame ?? 0) * 10 + digit;
    save(setFame(current, cell, next));
    setReplace(false);
  }

  function erase() {
    if (fame === null) return;
    save(
      setFame(
        current,
        cell,
        replace || fame < 10 ? null : Math.floor(fame / 10),
      ),
    );
    setReplace(false);
  }

  function advance() {
    if (!complete) {
      select(nextEmpty(current, cell) ?? cell);
      return;
    }
    flushSync(() => save(finish(current)));
    window.scrollTo(0, 0);
    heading.current?.focus();
  }

  function handleKey(event: React.KeyboardEvent) {
    if (finished || event.metaKey || event.ctrlKey || event.altKey) return;
    const onCard = (event.target as HTMLElement).id.startsWith("card-");
    const { player, step } = cell;
    if (/^\d$/.test(event.key)) type(Number(event.key));
    else if (event.key === "Backspace" || event.key === "Delete") erase();
    else if (event.key === "Enter" && onCard) advance();
    else if (event.key === "ArrowLeft" && onCard)
      select({ player, step: Math.min(STEPS - 1, step + 1) });
    else if (event.key === "ArrowRight" && onCard)
      select({ player, step: Math.max(0, step - 1) });
    else if (event.key === "ArrowUp" && onCard)
      select({ player: Math.max(0, player - 1), step });
    else if (event.key === "ArrowDown" && onCard)
      select({ player: Math.min(current.names.length - 1, player + 1), step });
    else return;
    event.preventDefault();
  }

  return (
    <div className={styles.shell}>
      <div className={styles.container} onKeyDown={handleKey}>
        <header className={styles.header}>
          <Link href="/boardgame-tools">← All tools</Link>
          <button
            type="button"
            onClick={() => {
              setNames(current.names);
              setSetup(true);
            }}
          >
            New game
          </button>
        </header>
        <h1
          ref={heading}
          tabIndex={-1}
          className={finished ? styles.result : styles.srOnly}
        >
          {!finished ? (
            "Faraway scores"
          ) : winning.length > 1 ? (
            `Tied on ${scores[winning[0]]}`
          ) : (
            <>
              <Trophy size={34} aria-hidden="true" />
              {current.names[winning[0]]} wins
            </>
          )}
        </h1>
        {tied.length > 1 && (
          <fieldset className={styles.tiebreak}>
            <legend>Lowest exploration duration</legend>
            {tied.map((player) => (
              <button
                key={player}
                type="button"
                aria-pressed={current.tiebreak === player}
                onClick={() => save(breakTie(current, player))}
              >
                {current.names[player]}
              </button>
            ))}
          </fieldset>
        )}
        <div className={styles.steps} aria-hidden="true">
          {ALL_STEPS.map((step) => (
            <span
              key={step}
              className={cn(
                !finished && step === cell.step && styles.currentStep,
              )}
            >
              {step === SANCTUARIES ? (
                <SanctuaryGate className={styles.stepGate} />
              ) : (
                regionOf(step)
              )}
            </span>
          ))}
        </div>
        <ol className={styles.players}>
          {(finished ? standings(current) : current.names.map((_, i) => i)).map(
            (player) => (
              <li
                key={player}
                className={cn(
                  winning.includes(player) && styles.winner,
                  !finished && player === cell.player && styles.currentPlayer,
                )}
              >
                <div className={styles.playerHeading}>
                  <h2>{current.names[player]}</h2>
                  <span className={styles.total}>
                    <span className={styles.srOnly}>Total </span>
                    {scores[player]}
                  </span>
                </div>
                <div className={styles.tableau}>
                  {ALL_STEPS.map((step) => {
                    const value = current.scores[player][step];
                    const active =
                      !finished && player === cell.player && step === cell.step;
                    const label = `${current.names[player]}, ${stepLabel(step)}: ${value ?? "no score"}`;
                    return finished ? (
                      <span
                        key={step}
                        role="img"
                        aria-label={label}
                        className={styles.card}
                      >
                        <CardFace step={step} fame={value} />
                      </span>
                    ) : (
                      <button
                        key={step}
                        id={cardId({ player, step })}
                        type="button"
                        aria-label={label}
                        aria-current={active || undefined}
                        tabIndex={active ? 0 : -1}
                        className={cn(styles.card, active && styles.active)}
                        onClick={() => select({ player, step })}
                      >
                        <CardFace step={step} fame={value} />
                      </button>
                    );
                  })}
                </div>
              </li>
            ),
          )}
        </ol>
        {finished ? (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => begin(newGame(current.names, current.order))}
            >
              Play again
              <ArrowRight size={20} />
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={() => {
                flushSync(() =>
                  save({ ...current, finished: false, tiebreak: null }),
                );
                select(cell);
              }}
            >
              <Pencil size={15} aria-hidden="true" />
              Edit scores
            </button>
          </div>
        ) : (
          <section
            className={styles.dock}
            aria-label="Fame entry"
            // Keep focus on the card, so the keyboard and keypad mix.
            onPointerDown={(event) => event.preventDefault()}
          >
            <div className={styles.dockHeading}>
              <p aria-live="polite">
                <strong>{current.names[cell.player]}</strong>
                <span>{stepLabel(cell.step)}</span>
              </p>
              <div
                className={styles.order}
                role="group"
                aria-label="Scoring order"
              >
                {ORDERS.map(([order, label]) => (
                  <button
                    key={order}
                    type="button"
                    aria-pressed={current.order === order}
                    onClick={() => save({ ...current, order })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.keypad}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button key={digit} type="button" onClick={() => type(digit)}>
                  {digit}
                </button>
              ))}
              <button
                type="button"
                aria-label="Erase"
                disabled={fame === null}
                onClick={erase}
              >
                <Delete size={22} />
              </button>
              <button type="button" onClick={() => type(0)}>
                0
              </button>
              <button type="button" className={styles.next} onClick={advance}>
                {complete ? "Finish" : "Next"}
              </button>
            </div>
          </section>
        )}
        {notice && (
          <p className={styles.notice} role="alert">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
