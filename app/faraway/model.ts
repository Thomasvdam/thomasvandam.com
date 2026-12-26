// Rules: https://mys109hqj.github.io/2024/02/07/240207faraway/Faraway-rules-EN.pdf
/** Which score follows: the same region of the next player, or a player's own next one. */
export type Order = "region" | "player";
export type Cell = { player: number; step: number };
export type Game = {
  version: 1;
  names: string[];
  /** Fame per player, in scoring order. Null until it is entered. */
  scores: (number | null)[][];
  order: Order;
  finished: boolean;
  /** The tied player with the lowest exploration duration. */
  tiebreak: number | null;
};

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const REGIONS = 8;
/** Regions are scored from the last one played to the first, then the sanctuaries. */
export const STEPS = REGIONS + 1;
export const SANCTUARIES = REGIONS;
export const MAX_FAME = 99;

/** The round in which the region of this step was played. */
export const regionOf = (step: number) => REGIONS - step;

export const stepLabel = (step: number) =>
  step === SANCTUARIES ? "Sanctuaries" : `Region ${regionOf(step)}`;

const isFame = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= MAX_FAME;

export function newGame(names: string[], order: Order = "region"): Game {
  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS)
    throw new Error("Faraway is for 2–6 players.");
  return {
    version: 1,
    names: names.map((name, i) => name.trim() || `Player ${i + 1}`),
    scores: names.map(() => Array(STEPS).fill(null)),
    order,
    finished: false,
    tiebreak: null,
  };
}

export function setFame(
  game: Game,
  { player, step }: Cell,
  fame: number | null,
): Game {
  if (fame !== null && !isFame(fame)) return game;
  return {
    ...game,
    finished: false,
    tiebreak: null,
    scores: game.scores.map((row, i) =>
      i === player ? row.map((value, j) => (j === step ? fame : value)) : row,
    ),
  };
}

export function totals(game: Game): number[] {
  return game.scores.map((row) =>
    row.reduce<number>((sum, fame) => sum + (fame ?? 0), 0),
  );
}

export function isComplete(game: Game): boolean {
  return game.scores.every((row) => row.every((fame) => fame !== null));
}

/** The first empty cell after `from` in the game's order, wrapping around. */
export function nextEmpty(game: Game, from?: Cell): Cell | null {
  const players = game.names.length;
  const count = players * STEPS;
  const byRegion = game.order === "region";
  const start = !from
    ? 0
    : 1 +
      (byRegion
        ? from.step * players + from.player
        : from.player * STEPS + from.step);
  for (let i = 0; i < count; i++) {
    const index = (start + i) % count;
    const cell = byRegion
      ? { player: index % players, step: Math.floor(index / players) }
      : { player: Math.floor(index / STEPS), step: index % STEPS };
    if (game.scores[cell.player][cell.step] === null) return cell;
  }
  return null;
}

export function finish(game: Game): Game {
  if (!isComplete(game)) throw new Error("Some scores are missing.");
  return { ...game, finished: true };
}

/** Players sharing the highest total, before any tiebreak. */
export function leaders(game: Game): number[] {
  const scores = totals(game);
  const highest = Math.max(...scores);
  return scores.flatMap((score, player) => (score === highest ? [player] : []));
}

export function breakTie(game: Game, player: number): Game {
  return leaders(game).includes(player) ? { ...game, tiebreak: player } : game;
}

/** The winner, or every tied leader while the tie is unbroken. */
export function winners(game: Game): number[] {
  if (!game.finished) return [];
  return game.tiebreak === null ? leaders(game) : [game.tiebreak];
}

/** Player indexes from most to least fame, with the tiebreak winner first. */
export function standings(game: Game): number[] {
  const scores = totals(game);
  return scores
    .map((_, i) => i)
    .sort(
      (a, b) =>
        scores[b] - scores[a] ||
        Number(b === game.tiebreak) - Number(a === game.tiebreak),
    );
}

export function parseGame(raw: string): Game {
  const data = JSON.parse(raw);
  const players = data?.names?.length;
  if (
    data?.version !== 1 ||
    !Array.isArray(data.names) ||
    players < MIN_PLAYERS ||
    players > MAX_PLAYERS ||
    !data.names.every(
      (name: unknown) =>
        typeof name === "string" && name.trim().length > 0 && name.length <= 24,
    ) ||
    !Array.isArray(data.scores) ||
    data.scores.length !== players ||
    !data.scores.every(
      (row: unknown) =>
        Array.isArray(row) &&
        row.length === STEPS &&
        row.every((fame) => fame === null || isFame(fame)),
    ) ||
    (data.order !== "region" && data.order !== "player") ||
    typeof data.finished !== "boolean"
  )
    throw new Error("Invalid save");
  const game: Game = {
    version: 1,
    names: data.names,
    scores: data.scores,
    order: data.order,
    finished: data.finished,
    tiebreak: data.tiebreak,
  };
  if (
    (game.finished && !isComplete(game)) ||
    (game.tiebreak !== null &&
      !(game.finished && leaders(game).includes(game.tiebreak)))
  )
    throw new Error("Invalid save");
  return game;
}
