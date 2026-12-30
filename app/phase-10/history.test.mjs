import { expect, test } from "bun:test";
import { matchupStats, readTable, updateTable, writeTable } from "./history.ts";
import { newGame, saveRound, undoRound } from "./model.ts";

function completedGame(names, winner) {
	let game = newGame(names, 0);
	for (let i = 0; i < 10; i++) {
		const draft = names.map((_, seat) => (winner === null || seat === winner ? { points: 0, completed: true } : i < 8 ? { points: 5, completed: true } : { points: 50, completed: false }));
		game = saveRound({ ...game, draft });
	}
	return game;
}

function storage() {
	const data = new Map();
	return {
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => data.set(key, value),
	};
}

test("a legacy final game counts once across reload, undo, replay, and replacement", () => {
	const saved = storage();
	const game = completedGame(["A", "B"], 0);
	saved.setItem("phase-10-game-v1", JSON.stringify(game));
	let table = readTable(saved);
	expect(matchupStats(table)[0].games).toBe(1);

	table = updateTable(table, undoRound(table.game));
	expect(matchupStats(table)).toEqual([]);
	table = updateTable(table, saveRound(table.game));
	writeTable(saved, table);
	table = readTable(saved);
	expect(matchupStats(table)[0].games).toBe(1);

	table = updateTable(table, null);
	writeTable(saved, table);
	table = readTable(saved);
	expect(table.game).toBeNull();
	expect(matchupStats(table)[0].games).toBe(1);
	expect(table.history[0]).toEqual({
		names: ["A", "B"],
		winner: 0,
		players: [
			{ points: 0, phases: 10 },
			{ points: 140, phases: 8 },
		],
	});
});

test("stats follow names across seat changes and exclude unfinished, unresolved, and multiplayer games", () => {
	let table = readTable(storage());
	for (const winner of [0, 0, 1]) {
		table = updateTable(updateTable(table, completedGame(["A", "B"], winner)), null);
	}
	table = updateTable(updateTable(table, completedGame(["A", "B", "C"], 1)), null);
	table = updateTable(updateTable(table, newGame(["A", "B"], 0)), null);
	const tie = completedGame(["B", "A"], null);
	table = updateTable(table, tie);
	expect(matchupStats(table)[0].games).toBe(3);
	table = updateTable(table, { ...tie, tieWinner: 0 });

	expect(matchupStats(table)).toHaveLength(1);
	expect(matchupStats(table)[0]).toMatchObject({
		games: 4,
		players: [
			{
				name: "A",
				wins: 2,
				losses: 2,
				streak: 0,
				bestStreak: 2,
				winRate: 0.5,
				averagePoints: 35,
				averagePhases: 9.5,
			},
			{
				name: "B",
				wins: 2,
				losses: 2,
				streak: 2,
				bestStreak: 2,
				winRate: 0.5,
				averagePoints: 70,
				averagePhases: 9,
			},
		],
	});
});

test("old seat results keep their names and scores through opponent changes and reloads", () => {
	const saved = storage();
	saved.setItem(
		"phase-10-table-v1",
		JSON.stringify({
			names: ["A", "B"],
			game: newGame(["A", "B"], 1),
			history: [
				{
					winner: 1,
					players: [
						{ points: 90, phases: 7 },
						{ points: 20, phases: 10 },
					],
				},
			],
		}),
	);
	let table = readTable(saved);
	expect(table.game).toEqual(newGame(["A", "B"], 1));
	expect(matchupStats(table)).toHaveLength(1);
	table = updateTable(table, null);
	table = updateTable(table, newGame(["A", "C"], 0));
	expect(matchupStats(table)).toHaveLength(1);
	table = updateTable(updateTable(table, completedGame(["A", "C"], 0)), null);
	table = updateTable(table, completedGame(["b", "A"], 0));
	for (let i = 0; i < 2; i++) {
		writeTable(saved, table);
		table = readTable(saved);
		expect(matchupStats(table)).toMatchObject([
			{
				games: 2,
				players: [
					{ name: "A", wins: 0, averagePoints: 115, averagePhases: 7.5 },
					{
						name: "B",
						wins: 2,
						streak: 2,
						averagePoints: 10,
						averagePhases: 10,
					},
				],
			},
			{
				games: 1,
				players: [
					{ name: "A", wins: 1 },
					{ name: "C", wins: 0 },
				],
			},
		]);
		table = updateTable(table, null);
	}
});
