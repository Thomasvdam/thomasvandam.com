"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trophy, Undo2, Zap } from "lucide-react";
import { SortableList } from "@/components/ui/sortable-list";
import { moveItem } from "@/lib/move-item";
import { cn } from "@/lib/utils";
import {
  MAX_PLAYERS,
  MAX_ROUND_POINTS,
  MIN_PLAYERS,
  TARGET,
  addPoints,
  isFinished,
  newGame,
  parseGame,
  saveRound,
  setDraft,
  standings,
  totals,
  undoRound,
  winners,
  type Game,
} from "./model";
import { Gunslinger, LetterCard } from "./artwork";
import styles from "./scorekeeper.module.css";

const STORAGE_KEY = "quickstop-v1";
const progress = (total: number) => `${Math.min(100, (total / TARGET) * 100)}%`;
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

function Counter() {
  const [initial] = useState(restore);
  const [game, setGame] = useState(initial.game);
  const [setup, setSetup] = useState(!initial.game);
  const [names, setNames] = useState(initial.game?.names ?? ["", "", ""]);
  const [notice, setNotice] = useState(initial.notice);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const scores = game ? totals(game) : [];
  const finished = game ? isFinished(game) : false;
  const winning = game ? winners(game) : [];
  const order = game
    ? finished
      ? standings(game)
      : game.names.map((_, i) => i)
    : [];

  function save(next: Game) {
    setGame(next);
    setError("");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("");
    } catch {
      setNotice("Couldn’t save. Scores will be lost if you close this tab.");
    }
  }

  function focusHeading() {
    requestAnimationFrame(() => {
      heading.current?.focus();
    });
  }

  function start(event: React.FormEvent) {
    event.preventDefault();
    save(newGame(names));
    setAnnouncement("");
    setSetup(false);
    focusHeading();
  }

  function finishRound(event: React.FormEvent) {
    event.preventDefault();
    if (!game) return;
    try {
      save(saveRound(game));
      setAnnouncement(`Round ${game.rounds.length + 1} saved.`);
      focusHeading();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  return (
    <div className={cn(styles.shell, setup && styles.cover)}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/boardgame-tools">← All tools</Link>
          {!setup && (
            <button
              type="button"
              onClick={() => {
                setNames(game!.names);
                setSetup(true);
              }}
            >
              New game
            </button>
          )}
        </header>
        {setup ? (
          <section className={styles.setup}>
            <Gunslinger className={styles.gunslinger} />
            <h1 className={styles.title}>
              Quick <span>stop</span>
            </h1>
            <form className={styles.panel} onSubmit={start}>
              <h2>Players</h2>
              <div className={styles.stepperRow}>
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
              <SortableList
                count={names.length}
                itemLabel={(i) => names[i].trim() || `Player ${i + 1}`}
                onMove={(from, to) => setNames(moveItem(names, from, to))}
              >
                {(i) => (
                  <>
                    <LetterCard name={names[i].trim() || `Player ${i + 1}`} />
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
                  </>
                )}
              </SortableList>
              {game && <p className={styles.hint}>This resets the scores.</p>}
              <button className={styles.primary} type="submit">
                Start game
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
            </form>
          </section>
        ) : (
          game && (
            <>
              <h1 ref={heading} tabIndex={-1} className={styles.roundTitle}>
                {finished ? (
                  <>
                    <Trophy size={36} aria-hidden="true" />
                    {winning.map((i) => game.names[i]).join(" & ")}{" "}
                    {winning.length > 1 ? "win" : "wins"}
                  </>
                ) : (
                  `Round ${game.rounds.length + 1}`
                )}
              </h1>
              <form className={styles.panel} onSubmit={finishRound}>
                {!finished && (
                  <p className={styles.columnLabel}>
                    <Zap size={14} fill="currentColor" aria-hidden="true" />
                    Bolts left in hand
                  </p>
                )}
                <ul className={styles.players}>
                  {order.map((i) => {
                    const name = game.names[i];
                    const points = game.draft[i];
                    return (
                      <li
                        key={i}
                        className={cn(winning.includes(i) && styles.winner)}
                      >
                        <LetterCard
                          name={name}
                          out={!finished && points === 0}
                          winner={winning.includes(i)}
                        />
                        <div className={styles.playerInfo}>
                          <span className={styles.playerName}>{name}</span>
                          {!!points && (
                            <span className={styles.nextTotal}>
                              <ArrowRight size={14} aria-hidden="true" />
                              <span className={styles.srOnly}>New total </span>
                              {scores[i] + points}
                            </span>
                          )}
                          <span className={styles.total}>
                            {scores[i]}
                            <small> / {TARGET}</small>
                          </span>
                          <div className={styles.track} aria-hidden="true">
                            <i
                              className={styles.pending}
                              style={{
                                width: progress(scores[i] + (points ?? 0)),
                              }}
                            />
                            <i style={{ width: progress(scores[i]) }} />
                          </div>
                        </div>
                        {!finished && (
                          <div
                            className={styles.entry}
                            role="group"
                            aria-label={`Points for ${name}, player ${i + 1}`}
                          >
                            <button
                              type="button"
                              className={cn(
                                styles.zeroButton,
                                points === 0 && styles.zeroActive,
                              )}
                              aria-pressed={points === 0}
                              onClick={() =>
                                save(setDraft(game, i, points === 0 ? null : 0))
                              }
                            >
                              Out
                            </button>
                            <button
                              type="button"
                              aria-label="Remove one point"
                              disabled={!points}
                              onClick={() => save(addPoints(game, i, -1))}
                            >
                              <Minus size={18} />
                            </button>
                            <input
                              aria-label="Points"
                              inputMode="numeric"
                              autoComplete="off"
                              value={points ?? ""}
                              placeholder="–"
                              onFocus={(event) => event.target.select()}
                              onChange={(event) => {
                                const value = event.target.value;
                                if (/^\d*$/.test(value))
                                  save(
                                    setDraft(
                                      game,
                                      i,
                                      value ? Number(value) : null,
                                    ),
                                  );
                              }}
                            />
                            {[1, 2, 3].map((bolts) => (
                              <button
                                key={bolts}
                                type="button"
                                className={styles.bolts}
                                aria-label={
                                  bolts === 1
                                    ? "Add 1 bolt"
                                    : `Add ${bolts} bolts`
                                }
                                disabled={points === MAX_ROUND_POINTS}
                                onClick={() => save(addPoints(game, i, bolts))}
                              >
                                {Array.from({ length: bolts }, (_, bolt) => (
                                  <Zap
                                    key={bolt}
                                    size={14}
                                    fill="currentColor"
                                    aria-hidden="true"
                                  />
                                ))}
                              </button>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {error && (
                  <p role="alert" className={styles.error}>
                    {error}
                  </p>
                )}
                {finished ? (
                  <button
                    key="again"
                    type="button"
                    className={styles.primary}
                    onClick={() => {
                      save(newGame(game.names));
                      setAnnouncement("");
                      focusHeading();
                    }}
                  >
                    Play again
                    <ArrowRight size={20} />
                  </button>
                ) : (
                  <button key="save" type="submit" className={styles.primary}>
                    Save round
                    <ArrowRight size={20} />
                  </button>
                )}
              </form>
              {game.rounds.length > 0 && (
                <section
                  className={styles.history}
                  aria-labelledby="history-title"
                >
                  <div className={styles.historyHeading}>
                    <h2 id="history-title">Rounds</h2>
                    <button
                      type="button"
                      onClick={() => {
                        save(undoRound(game));
                        setAnnouncement(
                          `Round ${game.rounds.length} reopened.`,
                        );
                        focusHeading();
                      }}
                    >
                      <Undo2 size={16} />
                      Undo last
                    </button>
                  </div>
                  <div className={styles.tableScroll}>
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">
                            <span className={styles.srOnly}>Round</span>
                          </th>
                          {game.names.map((name, i) => (
                            <th key={i} scope="col">
                              {name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {game.rounds.map((round, i) => (
                          <tr key={i}>
                            <th scope="row">{i + 1}</th>
                            {round.map((points, j) => (
                              <td
                                key={j}
                                className={cn(points === 0 && styles.zero)}
                              >
                                {points}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )
        )}
        <p className={styles.srOnly} role="status">
          {announcement}
        </p>
        {notice && (
          <p className={styles.notice} role="alert">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
