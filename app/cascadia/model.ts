export const wildlife = ["Bear", "Elk", "Salmon", "Hawk", "Fox"] as const;
export const habitats = [
  "Mountains",
  "Forests",
  "Prairies",
  "Wetlands",
  "Rivers",
] as const;
export type Wildlife = (typeof wildlife)[number];
export type Habitat = (typeof habitats)[number];
export type Category = Wildlife | Habitat | "Nature tokens";
export const categories: Category[] = [
  ...wildlife,
  ...habitats,
  "Nature tokens",
];

export const MAX_PLAYERS = 4;
export type Player = {
  name: string;
  scores: Partial<Record<Category, number>>;
};
/** The pad always holds four columns; only the first `count` are in play. */
export type Game = { players: Player[]; count: number };

export function freshGame(): Game {
  return {
    players: Array.from({ length: MAX_PLAYERS }, () => ({
      name: "",
      scores: {},
    })),
    count: 2,
  };
}

/**
 * Majority bonus per player for one habitat, given everyone's largest corridor.
 * Null while a corridor is still blank, because the ranking isn't known yet.
 */
export function bonuses(sizes: (number | undefined)[]): number[] | null {
  if (!sizes.every((size) => size !== undefined)) return null;
  if (sizes.length === 1) return [sizes[0] >= 7 ? 2 : 0];

  const largest = Math.max(...sizes);
  if (largest === 0) return sizes.map(() => 0);
  const tied = sizes.filter((size) => size === largest).length;
  if (sizes.length === 2)
    return sizes.map((size) => (size === largest ? (tied === 1 ? 2 : 1) : 0));
  if (tied > 1)
    return sizes.map((size) => (size === largest ? (tied === 2 ? 2 : 1) : 0));

  const second = Math.max(...sizes.filter((size) => size !== largest));
  const alone = sizes.filter((size) => size === second).length === 1;
  return sizes.map((size) =>
    size === largest ? 3 : size === second && second > 0 && alone ? 1 : 0,
  );
}

export function tally({ players, count }: Game) {
  const active = players.slice(0, count);
  const bonus = Object.fromEntries(
    habitats.map((key) => [key, bonuses(active.map((p) => p.scores[key]))]),
  ) as Record<Habitat, number[] | null>;
  const columns = active.map(({ scores }, i) => {
    const animals = wildlife.reduce((sum, key) => sum + (scores[key] ?? 0), 0);
    const land = habitats.reduce(
      (sum, key) => sum + (scores[key] ?? 0) + (bonus[key]?.[i] ?? 0),
      0,
    );
    const nature = scores["Nature tokens"] ?? 0;
    return { animals, land, nature, total: animals + land + nature };
  });
  return { bonus, columns };
}

/** Winning columns once every box is filled; nature tokens break ties. */
export function winners(game: Game): number[] {
  const complete = game.players
    .slice(0, game.count)
    .every((p) => categories.every((key) => p.scores[key] !== undefined));
  if (!complete) return [];
  const { columns } = tally(game);
  const total = Math.max(...columns.map((c) => c.total));
  const nature = Math.max(
    ...columns.filter((c) => c.total === total).map((c) => c.nature),
  );
  return columns.flatMap((c, i) =>
    c.total === total && c.nature === nature ? [i] : [],
  );
}

export function soloRank(total: number) {
  return [
    [110, "Ascended!!"],
    [100, "Elite!"],
    [90, "Excellent!"],
    [80, "Very good!"],
    [70, "You’re getting it!"],
    [60, "A good start!"],
  ].find(([points]) => total >= (points as number))?.[1] as string | undefined;
}

export function restore(raw: string | null): Game {
  if (raw)
    try {
      const g = JSON.parse(raw);
      if (
        Array.isArray(g.players) &&
        g.players.length === MAX_PLAYERS &&
        Number.isInteger(g.count) &&
        g.count >= 1 &&
        g.count <= MAX_PLAYERS &&
        g.players.every(
          (p: Player) =>
            typeof p.name === "string" &&
            p.scores &&
            typeof p.scores === "object" &&
            !Array.isArray(p.scores) &&
            Object.values(p.scores).every(
              (n) => Number.isInteger(n) && n >= 0 && n <= 999,
            ),
        )
      )
        return g;
    } catch {
      /* Ignore corrupted saves. */
    }
  return freshGame();
}
