"use client";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  ChevronRight,
  Crown,
  Flower2,
  House,
  Minus,
  MountainSnow,
  Plus,
  RotateCcw,
  Sparkles,
  Trees,
  Users,
  Waves,
  X,
} from "lucide-react";
import {
  animalTotal,
  freshGame,
  landscapes,
  landscapeTotal,
  restore,
  score,
  setSlot,
  suns,
  type Game,
  type Landscape,
  type Player,
  type Values,
} from "./model";
import s from "./sheet.module.css";

const key = "harmonies-v1";
const art = {
  Trees: [Trees, "#618b40", "#b3c95a"],
  Mountains: [MountainSnow, "#687d86", "#b3bec0"],
  Fields: [Flower2, "#c98416", "#f5d758"],
  Buildings: [House, "#b8443a", "#f0857a"],
  Water: [Waves, "#1f7f93", "#62c5c6"],
} as const;
function Token({ category }: { category: Landscape }) {
  const [Icon, color] = art[category];
  return (
    <span className={s.token} style={{ backgroundColor: color }}>
      <Icon size={21} />
    </span>
  );
}
const hints = {
  Trees: "Count green tops by height, including the brown tokens underneath.",
  Mountains:
    "Count only mountains touching another mountain. Isolated mountains score zero.",
  Fields: "Count each connected group of two or more yellow tokens once.",
  Buildings:
    "Count red tokens stacked on brown, gray or red with at least three different colors on top of neighboring spaces.",
};
/** Seven animals plus Nature’s Spirit match the eight slots on the pad. */
const MIN_ANIMALS = 7;
const landscapeName = (category: Landscape, islands: boolean) =>
  category === "Water" ? (islands ? "Islands" : "River") : category;
type Editor = { index: number; category: Landscape };
type Panel = Editor | "Players" | "New game";

const subscribe = () => () => {};
export function Sheet() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return hydrated ? <Tracker /> : null;
}

function Tracker() {
  const [game, setGame] = useState(() => {
    try {
      return restore(localStorage.getItem(key));
    } catch {
      return freshGame();
    }
  });
  const [panel, setPanel] = useState<Panel | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(game));
    } catch {
      /* Storage unavailable. Continue in memory. */
    }
  }, [game]);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  const { players, islands, spirit } = game;
  const name = (i: number) => players[i].name.trim() || `Player ${i + 1}`;
  const totals = players.map(
    (p) => landscapeTotal(p, islands) + animalTotal(p),
  );
  const top = Math.max(...totals);
  const leaders = players.filter((_, i) => totals[i] === top);
  const started = players.some((p) =>
    Object.values(p.scores).some((values) => values !== undefined),
  );
  const tie = started && leaders.length > 1;
  const resolved = leaders.every((p) => p.cubes !== undefined);
  const best = Math.max(...leaders.map((p) => p.cubes ?? 0));
  const solo = players.length === 1;
  function update(i: number, patch: Partial<Game["players"][number]>) {
    setGame({
      ...game,
      players: players.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    });
  }
  function changeSide(next: boolean) {
    if (next === islands) return;
    setGame({
      ...game,
      islands: next,
      players: players.map((p) => ({
        ...p,
        otherWater: p.scores.Water,
        scores: { ...p.scores, Water: p.otherWater },
      })),
    });
  }
  return (
    <section className={s.sheet} aria-label="Score sheet">
      <div className={s.bar}>
        <button onClick={() => setPanel("Players")}>
          <Users size={17} />
          {players.length} {solo ? "player" : "players"}
        </button>
        <div className={s.switch}>
          {["A · River", "B · Islands"].map((side, i) => (
            <button
              key={side}
              aria-pressed={islands === !!i}
              onClick={() => changeSide(!!i)}
            >
              {side}
            </button>
          ))}
        </div>
        <button onClick={() => setPanel("New game")} aria-label="New game">
          <RotateCcw size={16} />
          <span>New game</span>
        </button>
      </div>
      <div className={s.cards} data-count={players.length}>
        {players.map((player, i) => (
          <ScoreCard
            key={i}
            player={player}
            name={name(i)}
            placeholder={`Player ${i + 1}`}
            islands={islands}
            winner={
              !solo &&
              started &&
              totals[i] === top &&
              (!tie || (resolved && player.cubes === best))
            }
            update={(patch) => update(i, patch)}
            edit={(category) => setPanel({ category, index: i })}
          />
        ))}
      </div>
      {tie && (
        <div className={s.extra}>
          Tied scores · Animal cubes placed
          <div>
            {players.map(
              (p, i) =>
                totals[i] === top && (
                  <label key={i}>
                    {name(i)}{" "}
                    <input
                      type="number"
                      min="0"
                      max="99"
                      inputMode="numeric"
                      value={p.cubes ?? ""}
                      onChange={(e) =>
                        update(i, {
                          cubes:
                            e.target.value === ""
                              ? undefined
                              : Math.min(
                                  99,
                                  Math.max(0, Math.floor(+e.target.value)),
                                ),
                        })
                      }
                    />
                  </label>
                ),
            )}
          </div>
        </div>
      )}
      {solo && (
        <div className={s.extra}>
          <label>
            Nature’s Spirit{" "}
            <select
              value={spirit}
              onChange={(e) => setGame({ ...game, spirit: +e.target.value })}
            >
              <option value={2}>None (+2)</option>
              <option value={1}>Groups (+1)</option>
              <option value={0}>Landscapes (+0)</option>
            </select>
          </label>
          <strong>☀ {suns(top, islands, spirit)} suns</strong>
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setPanel(null)}
        aria-labelledby="panel-title"
      >
        <button
          className={s.close}
          aria-label="Close"
          onClick={() => setPanel(null)}
        >
          <X size={20} />
        </button>
        {panel === "Players" && (
          <Roster
            game={game}
            save={(players) => {
              setGame({ ...game, players });
              setPanel(null);
            }}
          />
        )}
        {panel === "New game" && (
          <>
            <h2 id="panel-title">New game?</h2>
            <p>Clear all scores and keep the players and board side.</p>
            <button
              className={s.primary}
              onClick={() => {
                setGame({
                  ...game,
                  players: players.map(({ name }) => ({ name, scores: {} })),
                });
                setPanel(null);
              }}
            >
              Clear scores
            </button>
          </>
        )}
        {panel && typeof panel === "object" && (
          <Entry
            key={panel.index + panel.category}
            {...panel}
            player={name(panel.index)}
            game={game}
            save={(values, next) => {
              const { index, category } = panel;
              update(index, {
                scores: { ...players[index].scores, [category]: values },
              });
              setPanel(next ? { category: next, index } : null);
            }}
          />
        )}
      </dialog>
    </section>
  );
}

function ScoreCard({
  player,
  name,
  placeholder,
  islands,
  winner,
  update,
  edit,
}: {
  player: Player;
  name: string;
  placeholder: string;
  islands: boolean;
  winner: boolean;
  update: (patch: Partial<Player>) => void;
  edit: (category: Landscape) => void;
}) {
  const animals = player.scores["Animal cards"] ?? [];
  const board = landscapeTotal(player, islands);
  const cards = animalTotal(player);
  const slot = (
    key: "Animal cards" | "Nature’s Spirit",
    index: number,
    label: string,
  ) => (
    <label key={key + index} className={s.slot}>
      {key === "Nature’s Spirit" && <Sparkles size={15} aria-hidden />}
      <input
        aria-label={`${name}, ${label}`}
        // iOS shows its digits-only keypad for this; Safari adds prev/next/done above it.
        inputMode="numeric"
        type="number"
        min={0}
        max={999}
        enterKeyHint={key === "Nature’s Spirit" ? "done" : "next"}
        autoComplete="off"
        value={player.scores[key]?.[index] ?? ""}
        onFocus={(e) => e.target.select()}
        onBeforeInput={(e) => {
          if (/\D/.test(e.data)) e.preventDefault();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const next = e.currentTarget
            .closest("label")
            ?.nextElementSibling?.querySelector("input");
          if (next) next.focus();
          else e.currentTarget.blur();
        }}
        onChange={(e) => {
          const text = e.target.value;
          if (!/^\d{0,3}$/.test(text)) return;
          update({
            scores: {
              ...player.scores,
              [key]: setSlot(
                player.scores[key],
                index,
                text === "" ? null : +text,
              ),
            },
          });
        }}
      />
    </label>
  );
  return (
    <article className={s.card} aria-label={name}>
      <div className={s.name}>
        <input
          aria-label={`${placeholder} name`}
          placeholder={placeholder}
          maxLength={20}
          autoComplete="off"
          value={player.name}
          onChange={(e) => update({ name: e.target.value })}
        />
      </div>
      <div className={s.columns}>
        <h2>Landscapes</h2>
        <h2>Animals</h2>
        <div className={s.column}>
          {landscapes.map((c) => {
            const values = player.scores[c];
            const points = score(c, values ?? [], islands);
            const title = landscapeName(c, islands);
            return (
              <button
                key={c}
                className={s.landscape}
                style={{ "--blob": art[c][2] } as CSSProperties}
                aria-label={`${name}, ${title}, ${points} points`}
                onClick={() => edit(c)}
              >
                <Token category={c} />
                <b>{values || points ? points : "–"}</b>
                <small>{title}</small>
              </button>
            );
          })}
        </div>
        <div className={s.column}>
          {Array.from(
            { length: Math.max(MIN_ANIMALS, animals.length + 1) },
            (_, i) => slot("Animal cards", i, `animal card ${i + 1}`),
          )}
          {slot("Nature’s Spirit", 0, "Nature’s Spirit")}
        </div>
      </div>
      <div className={s.sum}>
        <output aria-label={`${name}, landscapes total`}>{board}</output>
        <span>+</span>
        <output aria-label={`${name}, animals total`}>{cards}</output>
      </div>
      <div className={s.total}>
        <span>=</span>
        <output aria-label={`${name}, total`}>{board + cards}</output>
        {winner && <Crown aria-label="Leader" size={22} />}
      </div>
    </article>
  );
}

function Roster({
  game,
  save,
}: {
  game: Game;
  save: (players: Game["players"]) => void;
}) {
  const [list, setList] = useState(game.players);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(list);
      }}
    >
      <h2 id="panel-title">Players</h2>
      {list.map((p, i) => (
        <div className={s.line} key={i}>
          <input
            aria-label={`Player ${i + 1}`}
            placeholder={`Player ${i + 1}`}
            maxLength={20}
            value={p.name}
            onChange={(e) =>
              setList(
                list.map((v, j) =>
                  j === i ? { ...v, name: e.target.value } : v,
                ),
              )
            }
          />
          <button
            type="button"
            disabled={list.length === 1}
            aria-label={`Remove player ${i + 1}`}
            onClick={() => setList(list.filter((_, j) => j !== i))}
          >
            <Minus />
          </button>
        </div>
      ))}
      {list.length < 4 && (
        <button
          type="button"
          onClick={() => setList([...list, { name: "", scores: {} }])}
        >
          <Plus size={18} />
          Add player
        </button>
      )}
      <button className={s.primary}>Save players</button>
    </form>
  );
}

function Entry({
  index,
  category,
  game,
  player,
  save,
}: Editor & {
  game: Game;
  player: string;
  save: (v: Values, next?: Landscape) => void;
}) {
  const { islands, players } = game;
  const following = landscapes[landscapes.indexOf(category) + 1];
  const water = category === "Water";
  const min = water && islands ? 1 : 0;
  const [values, setValues] = useState(
    players[index].scores[category] ?? [min],
  );
  const labels =
    category === "Trees" || category === "Mountains"
      ? ["Height 1 · 1 pt", "Height 2 · 3 pts", "Height 3 · 7 pts"]
      : water
        ? [islands ? "Islands · 5 pts" : "Longest river"]
        : [category + " · 5 pts"];
  function change(i: number, value: number) {
    const copy = labels.map((_, j) => values[j] ?? 0);
    copy[i] = Math.max(min, Math.min(999, value));
    setValues(copy);
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(values);
      }}
    >
      <small>{player}</small>
      <h2 id="panel-title">
        <Token category={category} />
        {landscapeName(category, islands)}
      </h2>
      <p>
        {water
          ? islands
            ? "Count land regions separated by water, including empty spaces. Start with one island."
            : "Count blue tokens along the shortest path between the two ends of your longest river."
          : hints[category]}
      </p>
      {labels.map((label, i) => {
        const v = values[i] ?? 0;
        return (
          <div key={i} className={s.line}>
            <span>{label}</span>
            <button
              type="button"
              aria-label={"Decrease " + label}
              disabled={v <= min}
              onClick={() => change(i, v - 1)}
            >
              <Minus size={18} />
            </button>
            <input
              aria-label={label}
              inputMode="numeric"
              value={v || ""}
              placeholder="0"
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                if (/^\d{0,3}$/.test(e.target.value))
                  change(i, +e.target.value);
              }}
            />
            <button
              type="button"
              aria-label={"Increase " + label}
              onClick={() => change(i, v + 1)}
            >
              <Plus size={18} />
            </button>
          </div>
        );
      })}
      <button className={s.primary}>
        Save · {score(category, values, islands)} pts
      </button>
      {following && (
        <button
          type="button"
          className={s.next}
          onClick={() => save(values, following)}
        >
          Save & next: {landscapeName(following, islands)}
          <ChevronRight size={17} />
        </button>
      )}
    </form>
  );
}
