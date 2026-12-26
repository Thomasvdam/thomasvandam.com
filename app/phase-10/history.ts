import { gameWinner, parseGame, standings, type Game } from "./model";

type PlayerResult = { points: number; phases: number };
type Result = {
	names: PlayerNames;
	winner: 0 | 1;
	players: [PlayerResult, PlayerResult];
};
type PlayerNames = [string, string];

export type SavedTable = {
	game: Game | null;
	names: PlayerNames;
	history: Result[];
};

const STORAGE_KEY = "phase-10-table-v1";
const LEGACY_KEY = "phase-10-game-v1";

function resultFor(game: Game | null): Result | null {
	if (!game || game.names.length !== 2) return null;
	const winner = gameWinner(game);
	if (winner !== 0 && winner !== 1) return null;
	const [first, second] = standings(game);
	return {
		names: [game.names[0], game.names[1]],
		winner,
		players: [
			{ points: first.score, phases: first.completed },
			{ points: second.score, phases: second.completed },
		],
	};
}

export function updateTable(table: SavedTable, game: Game | null): SavedTable {
	const archived = game === null ? resultFor(table.game) : null;
	const names: PlayerNames = game?.names.length === 2 ? [game.names[0], game.names[1]] : table.names;
	return {
		game,
		names,
		history: archived ? [...table.history, archived] : table.history,
	};
}

function validNames(names: unknown): names is PlayerNames {
	return Array.isArray(names) && names.length === 2 && names.every((name) => typeof name === "string" && name.trim());
}

export function readTable(storage: Pick<Storage, "getItem">): SavedTable {
	const raw = storage.getItem(STORAGE_KEY);
	if (raw !== null) {
		const { game, names, history } = JSON.parse(raw) as SavedTable;
		if (!validNames(names) || !Array.isArray(history) || !history.every(validResult)) throw new Error("Invalid saved table.");
		// Older archives only kept the last pair of names for all results.
		return {
			game: game === null ? null : parseGame(JSON.stringify(game)),
			names,
			history: history.map((result) => (result.names === undefined ? { ...result, names } : result)),
		};
	}
	const legacy = storage.getItem(LEGACY_KEY);
	return updateTable({ game: null, names: ["Player 1", "Player 2"], history: [] }, legacy === null ? null : parseGame(legacy));
}

function validResult(result: Result): boolean {
	return Boolean(
		result &&
		(result.names === undefined || validNames(result.names)) &&
		(result.winner === 0 || result.winner === 1) &&
		Array.isArray(result.players) &&
		result.players.length === 2 &&
		result.players.every(
			(player) =>
				player &&
				Number.isSafeInteger(player.points) &&
				player.points >= 0 &&
				Number.isInteger(player.phases) &&
				player.phases >= 0 &&
				player.phases <= 10,
		),
	);
}

export function writeTable(storage: Pick<Storage, "setItem">, table: SavedTable) {
	storage.setItem(STORAGE_KEY, JSON.stringify(table));
}

function nameKey(name: string) {
	return name.trim().toLowerCase();
}

export function matchupStats(table: SavedTable) {
	const current = resultFor(table.game);
	const results = current ? [...table.history, current] : table.history;
	const groups = new Map<string, Result[]>();
	for (const result of results) {
		const key = JSON.stringify(result.names.map(nameKey).sort());
		const group = groups.get(key);
		if (group) group.push(result);
		else groups.set(key, [result]);
	}
	return Array.from(groups, ([key, games]) => ({ key, ...playerStats(games) }));
}

function playerStats(results: Result[]) {
	const names = results[0].names;
	return {
		games: results.length,
		players: names.map((name, seat) => {
			let wins = 0;
			let streak = 0;
			let bestStreak = 0;
			let points = 0;
			let phases = 0;
			for (const result of results) {
				const index = nameKey(result.names[0]) === nameKey(names[0]) ? seat : 1 - seat;
				if (result.winner === index) {
					wins++;
					streak++;
					bestStreak = Math.max(bestStreak, streak);
				} else {
					streak = 0;
				}
				points += result.players[index].points;
				phases += result.players[index].phases;
			}
			return {
				name,
				wins,
				losses: results.length - wins,
				streak,
				bestStreak,
				winRate: wins / results.length,
				averagePoints: points / results.length,
				averagePhases: phases / results.length,
			};
		}),
	};
}
