import { describe, expect, test } from "bun:test";
import {
  SANCTUARIES,
  STEPS,
  breakTie,
  finish,
  isComplete,
  newGame,
  nextEmpty,
  parseGame,
  setFame,
  standings,
  stepLabel,
  totals,
  winners,
} from "./model.ts";

const row = (...fame) => [...fame, ...Array(STEPS - fame.length).fill(0)];
const scored = (...rows) => ({
  ...newGame(rows.map(() => "")),
  scores: rows,
});

describe("faraway scoring", () => {
  test("names blank players and enforces 2–6 players", () => {
    expect(newGame([" Anne ", ""]).names).toEqual(["Anne", "Player 2"]);
    expect(newGame(Array(6).fill("")).names).toHaveLength(6);
    for (const count of [1, 7])
      expect(() => newGame(Array(count).fill(""))).toThrow();
  });
  test("scores the last region first and the sanctuaries last", () => {
    expect(stepLabel(0)).toBe("Region 8");
    expect(stepLabel(7)).toBe("Region 1");
    expect(stepLabel(SANCTUARIES)).toBe("Sanctuaries");
  });
  test("adds up entered fame and ignores impossible values", () => {
    let game = setFame(newGame(["", ""]), { player: 1, step: 0 }, 12);
    game = setFame(game, { player: 1, step: SANCTUARIES }, 9);
    expect(totals(game)).toEqual([0, 21]);
    for (const fame of [-1, 100, 1.5])
      expect(setFame(game, { player: 0, step: 0 }, fame)).toBe(game);
  });
  test("walks by region or by player, skips filled cells, and wraps", () => {
    const game = setFame(newGame(["", ""]), { player: 1, step: 0 }, 0);
    expect(nextEmpty(game)).toEqual({ player: 0, step: 0 });
    expect(nextEmpty(game, { player: 0, step: 0 })).toEqual({
      player: 0,
      step: 1,
    });
    expect(nextEmpty(game, { player: 1, step: 8 })).toEqual({
      player: 0,
      step: 0,
    });
    const byPlayer = { ...game, order: "player" };
    expect(nextEmpty(byPlayer, { player: 0, step: 8 })).toEqual({
      player: 1,
      step: 1,
    });
    expect(nextEmpty(scored(row(), row()))).toBeNull();
  });
  test("finishes only when complete, with the most fame winning", () => {
    expect(() => finish(newGame(["", ""]))).toThrow();
    const game = finish(scored(row(5), row(24, 3), row(10)));
    expect(isComplete(game)).toBe(true);
    expect(winners(game)).toEqual([1]);
    expect(standings(game)).toEqual([1, 2, 0]);
  });
  test("breaks ties between leaders only, and a correction reopens it", () => {
    const tied = finish(scored(row(7), row(2), row(3, 4)));
    expect(winners(tied)).toEqual([0, 2]);
    expect(breakTie(tied, 1)).toBe(tied);
    const broken = breakTie(tied, 2);
    expect(winners(broken)).toEqual([2]);
    expect(standings(broken)).toEqual([2, 0, 1]);
    const edited = setFame(broken, { player: 0, step: 0 }, 8);
    expect(edited.finished).toBe(false);
    expect(edited.tiebreak).toBeNull();
  });
  test("restores valid saves and rejects broken ones", () => {
    const game = breakTie(finish(scored(row(7), row(7))), 1);
    expect(parseGame(JSON.stringify(game))).toEqual(game);
    for (const broken of [
      { ...game, scores: [row(7)] },
      { ...game, scores: [row(7), row(100)] },
      { ...game, tiebreak: 5 },
      { ...game, order: "up" },
      { ...newGame(["", ""]), finished: true },
    ])
      expect(() => parseGame(JSON.stringify(broken))).toThrow();
  });
});
