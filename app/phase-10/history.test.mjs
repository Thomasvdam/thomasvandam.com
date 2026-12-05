import { expect, test } from "bun:test";
import { playerStats, readTable, updateTable, writeTable } from "./history.ts";
import { newGame, saveRound, undoRound } from "./model.ts";

function completedGame(names, winner) {
	let game = newGame(names, 0);
	for (let i = 0; i < 10; i++) {
		const draft = names.map((_, seat) => winner === null || seat === winner
			? { points: 0, completed: true }
			: { points: 5, completed: i < 8 });
		game = saveRound({ ...game, draft });
	}
	return game;
}

function storage() {
	const data = new Map();
	return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}

test("a legacy final game counts once across reload, undo, replay, and replacement", () => {
	const saved = storage();
	const game = completedGame(["A", "B"], 0);
	saved.setItem("phase-10-game-v1", JSON.stringify(game));
	let table = readTable(saved);
	expect(playerStats(table).games).toBe(1);

	table = updateTable(table, undoRound(table.game));
	expect(playerStats(table).games).toBe(0);
	table = updateTable(table, saveRound(table.game));
	writeTable(saved, table);
	table = readTable(saved);
	expect(playerStats(table).games).toBe(1);

	table = updateTable(table, null);
	writeTable(saved, table);
	table = readTable(saved);
	expect(table.game).toBeNull();
	expect(playerStats(table).games).toBe(1);
	expect(table.history[0]).toEqual({
		winner: 0,
		players: [{ points: 0, phases: 10 }, { points: 50, phases: 8 }],
	});
});

test("stats follow seats and exclude unfinished, unresolved, and multiplayer games", () => {
	let table = readTable(storage());
	for (const winner of [0, 0, 1]) {
		table = updateTable(updateTable(table, completedGame(["A", "B"], winner)), null);
	}
	table = updateTable(updateTable(table, completedGame(["A", "B", "C"], 1)), null);
	table = updateTable(updateTable(table, newGame(["A", "B"], 0)), null);
	const tie = completedGame(["New A", "New B"], null);
	table = updateTable(table, tie);
	expect(playerStats(table).games).toBe(3);
	table = updateTable(table, { ...tie, tieWinner: 1 });

	expect(playerStats(table)).toEqual({
		games: 4,
		players: [
			{ name: "New A", wins: 2, losses: 2, streak: 0, bestStreak: 2, winRate: 0.5, averagePoints: 12.5, averagePhases: 9.5 },
			{ name: "New B", wins: 2, losses: 2, streak: 2, bestStreak: 2, winRate: 0.5, averagePoints: 25, averagePhases: 9 },
		],
	});
});
