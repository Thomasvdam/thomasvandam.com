import { expect, test } from "bun:test";
import { moveItem, movedIndex } from "./move-item";

test("moves an item without changing the original", () => {
  const names = ["A", "B", "C", "D"];
  expect(moveItem(names, 0, 2)).toEqual(["B", "C", "A", "D"]);
  expect(moveItem(names, 3, 1)).toEqual(["A", "D", "B", "C"]);
  expect(names).toEqual(["A", "B", "C", "D"]);
});

test("tracks every index through every move", () => {
  const items = [0, 1, 2, 3, 4];
  for (const from of items)
    for (const to of items) {
      const moved = moveItem(items, from, to);
      for (const index of items)
        expect(movedIndex(index, from, to)).toBe(moved.indexOf(index));
    }
});
