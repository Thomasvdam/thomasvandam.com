// Scoring follows the ATM Gaming manual: https://media.s-bol.com/3DLBO272xY0n/original.pdf
export type Game = {
  version: 1;
  names: string[];
  rounds: number[][];
  draft: (number | null)[];
};

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 7;
export const TARGET = 40;
export const MAX_ROUND_POINTS = 99;

const isPoints = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= MAX_ROUND_POINTS;

export function newGame(names: string[]): Game {
  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS)
    throw new Error("Quickstop is for 2–7 players.");
  return {
    version: 1,
    names: names.map((name, i) => name.trim() || `Player ${i + 1}`),
    rounds: [],
    draft: names.map(() => null),
  };
}

export function totals(game: Game): number[] {
  return game.names.map((_, player) =>
    game.rounds.reduce((sum, round) => sum + round[player], 0),
  );
}

export function isFinished(game: Game): boolean {
  return totals(game).some((total) => total >= TARGET);
}

/** Players with the lowest total. The manual has no tie-break, so ties share the win. */
export function winners(game: Game): number[] {
  if (!isFinished(game)) return [];
  const scores = totals(game);
  const lowest = Math.min(...scores);
  return scores.flatMap((score, player) => (score === lowest ? [player] : []));
}

/** Player indexes from lowest to highest total. */
export function standings(game: Game): number[] {
  const scores = totals(game);
  return scores.map((_, i) => i).sort((a, b) => scores[a] - scores[b]);
}

export function setDraft(
  game: Game,
  player: number,
  points: number | null,
): Game {
  if (points !== null && !isPoints(points)) return game;
  return {
    ...game,
    draft: game.draft.map((value, i) => (i === player ? points : value)),
  };
}

/** Adds to a player's draft, stopping at the most points a round can hold. */
export function addPoints(game: Game, player: number, amount: number): Game {
  const points = Math.min(
    MAX_ROUND_POINTS,
    Math.max(0, (game.draft[player] ?? 0) + amount),
  );
  return setDraft(game, player, points);
}

export function saveRound(game: Game): Game {
  if (isFinished(game)) throw new Error("This game is finished.");
  const missing = game.draft.indexOf(null);
  if (missing !== -1)
    throw new Error(`Enter the points for ${game.names[missing]}.`);
  if (!game.draft.includes(0))
    throw new Error("Someone must be out of cards, with 0 points.");
  return {
    ...game,
    rounds: [...game.rounds, game.draft as number[]],
    draft: game.names.map(() => null),
  };
}

/** Reopens the last round so its points can be corrected. */
export function undoRound(game: Game): Game {
  const last = game.rounds.at(-1);
  return last
    ? { ...game, rounds: game.rounds.slice(0, -1), draft: last }
    : game;
}

export function parseGame(raw: string): Game {
  const data = JSON.parse(raw);
  const players = data?.names?.length;
  const validRow = (row: unknown, valid: (value: unknown) => boolean) =>
    Array.isArray(row) && row.length === players && row.every(valid);
  if (
    data?.version !== 1 ||
    !Array.isArray(data.names) ||
    players < MIN_PLAYERS ||
    players > MAX_PLAYERS ||
    !data.names.every(
      (name: unknown) =>
        typeof name === "string" && name.trim().length > 0 && name.length <= 24,
    ) ||
    !Array.isArray(data.rounds) ||
    !data.rounds.every(
      (round: unknown) =>
        validRow(round, isPoints) && (round as number[]).includes(0),
    ) ||
    !validRow(data.draft, (value) => value === null || isPoints(value))
  )
    throw new Error("Invalid save");
  return {
    version: 1,
    names: data.names,
    rounds: data.rounds,
    draft: data.draft,
  };
}
