"use client";

import { useSyncExternalStore } from "react";
import { playerStats, readTable } from "../history";
import styles from "../tracker.module.css";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const decimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

export function Stats() {
	const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
	if (!hydrated) return <p className={styles.loading}>Loading stats…</p>;

	let stats;
	try {
		stats = playerStats(readTable(localStorage));
	} catch {
		return <p role="alert" className={styles.error}>Your saved stats couldn’t be loaded.</p>;
	}

	if (stats.games === 0) return <p className={styles.hint}>No completed two-player games in this browser yet.</p>;

	const metrics = [
		{ label: "Wins", value: (player: typeof stats.players[number]) => player.wins },
		{ label: "Losses", value: (player: typeof stats.players[number]) => player.losses },
		{ label: "Win rate", value: (player: typeof stats.players[number]) => percent.format(player.winRate) },
		{ label: "Current win streak", value: (player: typeof stats.players[number]) => player.streak },
		{ label: "Longest win streak", value: (player: typeof stats.players[number]) => player.bestStreak },
		{ label: "Average points", value: (player: typeof stats.players[number]) => decimal.format(player.averagePoints) },
		{ label: "Average phases completed", value: (player: typeof stats.players[number]) => decimal.format(player.averagePhases) },
	];

	return (
		<div className={styles.historyScroll}>
			<table className={styles.statsTable}>
				<caption>{stats.games} completed {stats.games === 1 ? "game" : "games"}</caption>
				<thead><tr><th scope="col">Metric</th>{stats.players.map((player, index) => <th scope="col" key={index}>{player.name}</th>)}</tr></thead>
				<tbody>{metrics.map(metric => <tr key={metric.label}><th scope="row">{metric.label}</th>{stats.players.map((player, index) => <td key={index}>{metric.value(player)}</td>)}</tr>)}</tbody>
			</table>
		</div>
	);
}
