"use client";

import { useState, useSyncExternalStore } from "react";
import { matchupStats, readTable } from "../history";
import styles from "../tracker.module.css";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const decimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat(undefined, {
	style: "percent",
	maximumFractionDigits: 1,
});

export function Stats() {
	const [selected, setSelected] = useState<string | null>(null);
	const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
	if (!hydrated) return <p className={styles.loading}>Loading stats…</p>;

	let matchups;
	try {
		matchups = matchupStats(readTable(localStorage));
	} catch {
		return (
			<p role="alert" className={styles.error}>
				Your saved stats couldn’t be loaded.
			</p>
		);
	}

	if (matchups.length === 0) return <p className={styles.hint}>No completed two-player games in this browser yet.</p>;

	const stats = matchups.length === 1 ? matchups[0] : matchups.find((matchup) => matchup.key === selected);
	if (!stats) {
		return (
			<ul className={styles.matchups}>
				{matchups.map(({ key, players, games }) => (
					<li key={key}>
						<button type="button" onClick={() => setSelected(key)}>
							<strong>
								{players[0].name} vs {players[1].name}
							</strong>
							<span>
								{games} {games === 1 ? "game" : "games"} →
							</span>
						</button>
					</li>
				))}
			</ul>
		);
	}

	type Player = (typeof stats.players)[number];
	const metrics = [
		{ label: "Wins", value: (player: Player) => player.wins },
		{ label: "Losses", value: (player: Player) => player.losses },
		{
			label: "Win rate",
			value: (player: Player) => percent.format(player.winRate),
		},
		{ label: "Current win streak", value: (player: Player) => player.streak },
		{
			label: "Longest win streak",
			value: (player: Player) => player.bestStreak,
		},
		{
			label: "Average points",
			value: (player: Player) => decimal.format(player.averagePoints),
		},
		{
			label: "Average phases completed",
			value: (player: Player) => decimal.format(player.averagePhases),
		},
	];

	return (
		<div className={styles.historyScroll}>
			{matchups.length > 1 && (
				<button type="button" className={styles.statsLink} onClick={() => setSelected(null)}>
					← All matchups
				</button>
			)}
			<table className={styles.statsTable}>
				<caption>
					{stats.games} completed {stats.games === 1 ? "game" : "games"}
				</caption>
				<thead>
					<tr>
						<th scope="col">Metric</th>
						{stats.players.map((player, index) => (
							<th scope="col" key={index}>
								{player.name}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{metrics.map((metric) => (
						<tr key={metric.label}>
							<th scope="row">{metric.label}</th>
							{stats.players.map((player, index) => (
								<td key={index}>{metric.value(player)}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
