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

describe("quickstop scoring", () => {
  test("names blank players and enforces 2–7 players", () => {
    expect(newGame([" Anne ", ""]).names).toEqual(["Anne", "Player 2"]);
    for (const count of [1, 8])
      expect(() => newGame(Array(count).fill(""))).toThrow();
  });
  test("adds up rounds and clears the draft", () => {
    const current = play(game(), [0, 3, 7], [4, 0, 2]);
    expect(totals(current)).toEqual([4, 3, 9]);
    expect(current.draft).toEqual([null, null, null]);
  });
  test("needs every score and a player who went out", () => {
    expect(() => play(game(), [0, null, 3])).toThrow("Bo");
    expect(() => play(game(), [1, 2, 3])).toThrow("0 points");
  });
  test("ends at exactly 40 and the lowest total wins", () => {
    const before = play(game(), [0, 39, 5]);
    expect(isFinished(before)).toBe(false);
    expect(winners(before)).toEqual([]);
    const after = play(before, [6, 1, 0]);
    expect(isFinished(after)).toBe(true);
    expect(winners(after)).toEqual([2]);
    expect(() => play(after, [0, 1, 1])).toThrow();
  });
  test("shares the win on a tie", () => {
    expect(winners(play(game(), [0, 39, 5], [5, 1, 0]))).toEqual([0, 2]);
  });
  test("undo reopens the last round, including a final one", () => {
    const undone = undoRound(play(game(), [0, 40, 5]));
    expect(isFinished(undone)).toBe(false);
    expect(undone.draft).toEqual([0, 40, 5]);
    expect(undoRound(undone)).toBe(undone);
  });
  test("ignores out-of-range draft points", () => {
    for (const value of [-1, 1.5, 100, NaN])
      expect(setDraft(game(), 0, value).draft[0]).toBe(null);
    expect(setDraft(game(), 1, 12).draft).toEqual([null, 12, null]);
  });
  test("round-trips saves and rejects malformed ones", () => {
    const current = setDraft(play(game(), [0, 3, 7]), 1, 2);
    expect(parseGame(JSON.stringify(current))).toEqual(current);
    for (const patch of [
      { version: 2 },
      { names: ["Anne"] },
      { names: "abc" },
      { rounds: [[0, 1]] },
      { rounds: [[1, 2, 3]] },
      { rounds: [[0, "1", 2]] },
      { draft: [null] },
    ])
      expect(() =>
        parseGame(JSON.stringify({ ...current, ...patch })),
      ).toThrow();
    expect(() => parseGame("null")).toThrow();
  });
  test("adds quick amounts to the draft within the allowed range", () => {
    const five = addPoints(game(), 0, 5);
    expect(five.draft[0]).toBe(5);
    expect(addPoints(five, 0, 5).draft[0]).toBe(10);
    expect(addPoints(five, 0, -9).draft[0]).toBe(0);
    expect(addPoints(setDraft(five, 0, 98), 0, 5).draft[0]).toBe(99);
  });
  test("ranks players from lowest to highest total", () => {
    expect(standings(play(game(), [9, 0, 4]))).toEqual([1, 2, 0]);
  });
});
