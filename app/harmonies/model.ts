export const landscapes = [
  "Trees",
  "Mountains",
  "Fields",
  "Buildings",
  "Water",
] as const;
export type Landscape = (typeof landscapes)[number];
export type Category = Landscape | "Animal cards" | "Nature’s Spirit";
/** A null is an animal slot left blank between filled ones. */
export type Values = (number | null)[];
export type Player = {
  name: string;
  scores: Partial<Record<Category, Values>>;
  cubes?: number;
  otherWater?: Values;
};
export type Game = { players: Player[]; islands: boolean; spirit: number };

export function freshGame(): Game {
  return {
    players: Array.from({ length: 2 }, () => ({ name: "", scores: {} })),
    islands: false,
    spirit: 2,
  };
}

export function score(category: Category, values: Values, islands: boolean) {
  const [a, b, c] = [0, 1, 2].map((i) => values[i] ?? 0);
  switch (category) {
    case "Trees":
    case "Mountains":
      return a + 3 * b + 7 * c;
    case "Fields":
    case "Buildings":
      return 5 * a;
    case "Water":
      return islands
        ? 5 * Math.max(1, a)
        : ([0, 0, 2, 5, 8, 11, 15][a] ?? 15 + 4 * (a - 6));
    default:
      return values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  }
}

export function landscapeTotal(player: Player, islands: boolean) {
  return landscapes.reduce(
    (sum, key) => sum + score(key, player.scores[key] ?? [], islands),
    0,
  );
}

/** Nature’s Spirit counts as an animal card, as on the printed score pad. */
export function animalTotal(player: Player) {
  return (["Animal cards", "Nature’s Spirit"] as const).reduce(
    (sum, key) => sum + score(key, player.scores[key] ?? [], false),
    0,
  );
}

export function total(player: Player, islands: boolean) {
  return landscapeTotal(player, islands) + animalTotal(player);
}

/** Stores one slot, dropping trailing blanks; undefined when all are blank. */
export function setSlot(
  values: Values = [],
  index: number,
  value: number | null,
): Values | undefined {
  const next = Array.from(
    { length: Math.max(values.length, index + 1) },
    (_, i) => (i === index ? value : (values[i] ?? null)),
  );
  while (next.length && next[next.length - 1] === null) next.pop();
  return next.length ? next : undefined;
}

export function suns(points: number, islands: boolean, spirit: number) {
  return (
    [40, 70, 90, 110, 130, 140, 150, 160].filter((t) => points >= t).length +
    Number(!islands) +
    spirit
  );
}

export function restore(raw: string | null): Game {
  if (raw)
    try {
      const g = JSON.parse(raw);
      const valid = (n: unknown) =>
        typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 999;
      if (
        Array.isArray(g.players) &&
        g.players.length >= 1 &&
        g.players.length <= 4 &&
        typeof g.islands === "boolean" &&
        [0, 1, 2].includes(g.spirit) &&
        g.players.every(
          (p: Player) =>
            typeof p.name === "string" &&
            (p.cubes === undefined || valid(p.cubes)) &&
            (p.otherWater === undefined ||
              (Array.isArray(p.otherWater) && p.otherWater.every(valid))) &&
            p.scores &&
            typeof p.scores === "object" &&
            !Array.isArray(p.scores) &&
            Object.values(p.scores).every(
              (v) => Array.isArray(v) && v.every((n) => n === null || valid(n)),
            ),
        )
      )
        return g;
    } catch {
      /* Ignore corrupted saves. */
    }
  return freshGame();
}
