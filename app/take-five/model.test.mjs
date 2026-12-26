import { describe, expect, test } from "bun:test";
import {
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
} from "./model.ts";

const play = (game, ...rounds) =>
  rounds.reduce((current, draft) => saveRound({ ...current, draft }), game);
const game = () => newGame(["Anne", "Bo", "Chris"]);

describe("take five scoring", () => {
  test("names blank players and enforces 2–10 players", () => {
    expect(newGame([" Anne ", ""]).names).toEqual(["Anne", "Player 2"]);
    expect(newGame(Array(10).fill("")).names).toHaveLength(10);
    for (const count of [1, 11])
      expect(() => newGame(Array(count).fill(""))).toThrow();
  });
  test("adds up rounds, with or without a zero, and clears the draft", () => {
    const current = play(game(), [1, 3, 7], [4, 0, 2]);
    expect(totals(current)).toEqual([5, 3, 9]);
    expect(current.draft).toEqual([null, null, null]);
  });
  test("needs every score and no more points than the deck holds", () => {
    expect(() => play(game(), [0, null, 3])).toThrow("Bo");
    expect(() => play(game(), [100, 71, 1])).toThrow("171");
    expect(totals(play(game(), [100, 71, 0]))).toEqual([100, 71, 0]);
  });
  test("ends at exactly 66 and the lowest total wins", () => {
    const before = play(game(), [10, 65, 5]);
    expect(isFinished(before)).toBe(false);
    expect(winners(before)).toEqual([]);
    const after = play(before, [6, 1, 2]);
    expect(isFinished(after)).toBe(true);
    expect(winners(after)).toEqual([2]);
    expect(() => play(after, [0, 1, 1])).toThrow();
  });
  test("shares the win on a tie", () => {
    expect(winners(play(game(), [5, 66, 5]))).toEqual([0, 2]);
  });
  test("undo reopens the last round, including a final one", () => {
    const undone = undoRound(play(game(), [1, 66, 5]));
    expect(isFinished(undone)).toBe(false);
    expect(undone.draft).toEqual([1, 66, 5]);
    expect(undoRound(undone)).toBe(undone);
  });
  test("ignores out-of-range draft points", () => {
    for (const value of [-1, 1.5, 172, NaN])
      expect(setDraft(game(), 0, value).draft[0]).toBe(null);
  });
  test("round-trips saves and rejects malformed ones", () => {
    const current = setDraft(play(game(), [1, 3, 7]), 1, 2);
    expect(parseGame(JSON.stringify(current))).toEqual(current);
    for (const patch of [
      { version: 2 },
      { names: ["Anne"] },
      { rounds: [[0, 1]] },
      { rounds: [[100, 100, 0]] },
      { rounds: [[0, "1", 2]] },
      { draft: [null] },
    ])
      expect(() =>
        parseGame(JSON.stringify({ ...current, ...patch })),
      ).toThrow();
  });
  test("adds quick amounts to the draft within the allowed range", () => {
    const five = addPoints(game(), 0, 5);
    expect(five.draft[0]).toBe(5);
    expect(addPoints(five, 0, 5).draft[0]).toBe(10);
    expect(addPoints(five, 0, -9).draft[0]).toBe(0);
    expect(addPoints(setDraft(five, 0, 170), 0, 5).draft[0]).toBe(171);
  });
  test("ranks players from lowest to highest total", () => {
    expect(standings(play(game(), [9, 0, 4]))).toEqual([1, 2, 0]);
  });
});
