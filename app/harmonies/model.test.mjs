import { expect, test } from "bun:test";
import {
  animalTotal,
  freshGame,
  landscapeTotal,
  restore,
  score,
  setSlot,
  suns,
  total,
} from "./model.ts";

test("Pauline’s example from the rulebook", () => {
  const player = {
    scores: {
      Trees: [1, 1],
      Mountains: [3, 0, 1],
      Fields: [2],
      Buildings: [2],
      Water: [7],
      "Animal cards": [5, 10, 4, 12, 16, 16],
    },
  };
  expect(landscapeTotal(player, false)).toBe(53);
  expect(animalTotal(player)).toBe(63);
  expect(total(player, false)).toBe(116);
  player.scores["Nature’s Spirit"] = [14];
  expect(animalTotal(player)).toBe(77);
  expect(total(player, false)).toBe(130);
  expect(suns(130, false, 1)).toBe(7);
});
test("water depends on the board side", () => {
  expect(
    Array.from({ length: 9 }, (_, n) => score("Water", [n], false)),
  ).toEqual([0, 0, 2, 5, 8, 11, 15, 19, 23]);
  expect(score("Water", [], true)).toBe(5);
  expect(score("Water", [4], true)).toBe(20);
});
test("solo thresholds and bonuses", () => {
  expect(
    [39, 40, 70, 90, 110, 130, 140, 150, 160, 180].map((n) => suns(n, true, 0)),
  ).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 8]);
  expect(suns(160, false, 2)).toBe(11);
});
test("saved sheets preserve counts and reject invalid scores", () => {
  const g = freshGame();
  g.players[0].scores.Trees = [0, 2, 1];
  expect(restore(JSON.stringify(g))).toEqual(g);
  g.players[0].scores.Trees = [-1];
  expect(restore(JSON.stringify(g))).toEqual(freshGame());
  expect(restore("{")).toEqual(freshGame());
});
test("animal slots keep blanks in place and survive a reload", () => {
  const values = setSlot(setSlot(undefined, 2, 9), 0, 0);
  expect(values).toEqual([0, null, 9]);
  expect(score("Animal cards", values, false)).toBe(9);
  expect(setSlot(values, 2, null)).toEqual([0]);
  expect(setSlot([4], 0, null)).toBeUndefined();
  const g = freshGame();
  g.players[0].scores["Animal cards"] = values;
  expect(restore(JSON.stringify(g))).toEqual(g);
});
