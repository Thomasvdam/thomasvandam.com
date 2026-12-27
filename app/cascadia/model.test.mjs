import { expect, test } from "bun:test";
import {
  bonuses,
  categories,
  freshGame,
  restore,
  soloRank,
  tally,
  winners,
} from "./model.ts";

function game(...columns) {
  const g = freshGame();
  g.count = columns.length;
  columns.forEach((values, i) => {
    g.players[i].scores = Object.fromEntries(
      categories.map((key, j) => [key, values[j]]),
    );
  });
  return g;
}

test("the rulebook's three-player scoring example", () => {
  const g = game(
    [12, 14, 15, 12, 11, 7, 4, 7, 8, 5, 2],
    [20, 18, 11, 9, 13, 5, 3, 7, 7, 6, 1],
    [20, 16, 11, 15, 10, 6, 4, 7, 6, 7, 0],
  );
  const { bonus, columns } = tally(g);
  expect(bonus).toEqual({
    Mountains: [3, 0, 1],
    Forests: [2, 0, 2],
    Prairies: [1, 1, 1],
    Wetlands: [3, 1, 0],
    Rivers: [0, 1, 3],
  });
  expect(columns.map((c) => c.animals)).toEqual([64, 71, 72]);
  expect(columns.map((c) => c.land)).toEqual([40, 31, 37]);
  expect(columns.map((c) => c.total)).toEqual([106, 103, 109]);
  expect(winners(g)).toEqual([2]);
});

test("majority bonuses by player count", () => {
  expect(bonuses([6])).toEqual([0]);
  expect(bonuses([7])).toEqual([2]);
  expect(bonuses([5, 4])).toEqual([2, 0]);
  expect(bonuses([5, 5])).toEqual([1, 1]);
  expect(bonuses([5, 4, 4])).toEqual([3, 0, 0]);
  expect(bonuses([2, 5, 4, 3])).toEqual([0, 3, 1, 0]);
  expect(bonuses([5, 5, 4, 3])).toEqual([2, 2, 0, 0]);
  expect(bonuses([5, 5, 5, 3])).toEqual([1, 1, 1, 0]);
  expect(bonuses([5, 5, 5, 5])).toEqual([1, 1, 1, 1]);
});

test("bonuses wait until every corridor is filled in", () => {
  expect(bonuses([5, undefined])).toBeNull();
  const g = freshGame();
  g.players[0].scores = { Rivers: 5 };
  expect(tally(g).columns[0].total).toBe(5);
  g.players[1].scores = { Rivers: 0 };
  expect(tally(g).columns.map((c) => c.total)).toEqual([7, 0]);
  expect(winners(g)).toEqual([]);
});

test("nature tokens break ties, then victory is shared", () => {
  expect(
    winners(
      game(
        [10, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2],
        [9, 0, 0, 0, 0, 1, 1, 1, 1, 1, 3],
      ),
    ),
  ).toEqual([1]);
  const same = [10, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2];
  expect(winners(game(same, same))).toEqual([0, 1]);
});

test("solo ranks", () => {
  expect([59, 60, 79, 80, 99, 100, 110].map(soloRank)).toEqual([
    undefined,
    "A good start!",
    "You’re getting it!",
    "Very good!",
    "Excellent!",
    "Elite!",
    "Ascended!!",
  ]);
});

test("saved pads round-trip and reject invalid data", () => {
  const g = freshGame();
  g.players[3] = { name: "Hidden", scores: { Bear: 0 } };
  expect(restore(JSON.stringify(g))).toEqual(g);
  g.players[0].scores.Fox = -1;
  expect(restore(JSON.stringify(g))).toEqual(freshGame());
  expect(restore("{")).toEqual(freshGame());
  expect(restore(null)).toEqual(freshGame());
});
