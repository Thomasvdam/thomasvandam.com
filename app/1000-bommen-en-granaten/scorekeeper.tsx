"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Skull, Trophy, Undo2 } from "lucide-react";
import { SortableList } from "@/components/ui/sortable-list";
import { moveItem } from "@/lib/move-item";
import { cn } from "@/lib/utils";
import { addTurn, nextPlayer, parseGame, progress, totals, winners, type Game } from "./model";
import { PointsWheel } from "./points-wheel";
import styles from "./scorekeeper.module.css";

const STORAGE_KEY = "1000-bommen-en-granaten-v1";
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const format = (points: number) => points.toLocaleString("en-GB");
const signed = (points: number) => `${points > 0 ? "+" : ""}${format(points)}`;

function restore(): { game: Game | null; notice: string } {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return { game: raw ? parseGame(raw) : null, notice: "" };
	} catch { return { game: null, notice: "Couldn’t load the saved game." }; }
}

export function Scorekeeper() {
	const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
	return hydrated ? <Counter /> : <div className={styles.shell}><p>Loading…</p></div>;
}

function Counter() {
	const [initial] = useState(restore);
	const [game, setGame] = useState<Game | null>(initial.game);
	const [setup, setSetup] = useState(!initial.game);
	const [names, setNames] = useState(initial.game?.names ?? ["", "", ""]);
	const [count, setCount] = useState(initial.game?.names.length ?? 3);
	const [player, setPlayer] = useState(initial.game ? nextPlayer(initial.game) : 0);
	const [points, setPoints] = useState(100);
	const [skull, setSkull] = useState(false);
	const [notice, setNotice] = useState(initial.notice);
	const [error, setError] = useState("");
	const [announcement, setAnnouncement] = useState("");
	const heading = useRef<HTMLHeadingElement>(null);
	const scores = game ? totals(game) : [];
	const state = game ? progress(game) : null;
	const finished = state?.phase === "finished";
	const winning = game ? winners(game) : [];

	function save(next: Game) {
		setGame(next);
		try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setNotice(""); }
		catch { setNotice("Couldn’t save. Scores will be lost if you close this tab."); }
	}

	function start(playerNames: string[]) {
		save({ version: 1, names: playerNames, turns: [] });
		setPlayer(0); setPoints(100); setSkull(false); setError(""); setAnnouncement(""); setSetup(false);
		requestAnimationFrame(() => heading.current?.focus());
	}

	function winnerText(current: Game) {
		const players = winners(current);
		return `${players.map(i => current.names[i]).join(" & ")} ${players.length > 1 ? "win" : "wins"}`;
	}

	function recordTurn(event: React.FormEvent) {
		event.preventDefault();
		if (!game) return;
		try {
			const next = addTurn(game, player, points, skull ? "skull-island" : undefined);
			const { phase } = progress(next);
			save(next);
			const outcome = phase === "finished" ? ` ${winnerText(next)}.` : phase === state?.phase ? "" : phase === "final" ? " Final round." : " Nobody has 6,000 points. The game continues.";
			setAnnouncement((skull ? `${game.names[player]} visited Skull Island. ${format(points)} deducted from every other player.` : `${signed(points)} for ${game.names[player]}. Total ${format(scores[player] + points)}.`) + outcome);
			setPlayer(nextPlayer(next));
			setPoints(100); setSkull(false); setError("");
			if (phase === "finished") requestAnimationFrame(() => heading.current?.focus());
		} catch (cause) { setError((cause as Error).message); }
	}

	return <div className={styles.shell}><div className={styles.container}>
		<header className={styles.header}>
			<Link href="/boardgame-tools">← All tools</Link>
			{!setup ? <button onClick={() => { setNames(game!.names); setCount(game!.names.length); setSetup(true); }}>New game</button> : null}
		</header>
		{setup ? <section className={styles.setup} aria-labelledby="setup-title">
			<div className={styles.intro}><h1 id="setup-title"><span className={styles.thousand}>1000</span> bommen<br /><em>&amp; granaten!</em></h1></div>
			<form className={styles.panel} onSubmit={event => {
				event.preventDefault();
				start(Array.from({ length: count }, (_, i) => names[i]?.trim() || `Player ${i + 1}`));
			}}>
				<h2>Who’s playing?</h2>
				<div className={styles.countRow}><span id="player-count">Players</span><div className={styles.stepper}><button type="button" aria-label="Fewer players" disabled={count === 2} onClick={() => setCount(count - 1)}><Minus size={18} /></button><output aria-labelledby="player-count" aria-live="polite">{count}</output><button type="button" aria-label="More players" disabled={count === 8} onClick={() => setCount(count + 1)}><Plus size={18} /></button></div></div>
				<SortableList count={count} itemLabel={i => names[i]?.trim() || `Player ${i + 1}`} onMove={(from, to) => setNames(moveItem(Array.from({ length: Math.max(count, names.length) }, (_, i) => names[i] ?? ""), from, to))}>{i => <label className={styles.nameField}><span aria-hidden="true">{i + 1}</span><input aria-label={`Player ${i + 1} name`} value={names[i] ?? ""} maxLength={24} autoComplete="off" placeholder={`Player ${i + 1}`} onChange={event => setNames(previous => { const next = [...previous]; next[i] = event.target.value; return next; })} /></label>}</SortableList>
				{game && <p className={styles.hint}>This resets the scores.</p>}
				<button className={styles.primary} type="submit">{game ? "Start new game" : "Start game"}<ArrowRight size={20} /></button>
				{game && <button type="button" className={styles.cancel} onClick={() => setSetup(false)}>Cancel</button>}
			</form>
		</section> : game && <>
			<div className={styles.tableHeading}><h1 ref={heading} tabIndex={-1}>1000 bommen<br /><span>&amp; granaten!</span></h1></div>
			<div className={styles.players}>{game.names.map((name, i) => <button key={i} className={cn(styles.player, (finished ? winning.includes(i) : i === player) && styles.selected, state?.phase === "final" && !state.pending.includes(i) && styles.played)} disabled={!state?.pending.includes(i)} aria-pressed={!finished && i === player} aria-label={`Enter points for ${name}, player ${i + 1}`} onClick={() => { setPlayer(i); setPoints(100); setSkull(false); setError(""); }}><span className={styles.playerName}>{name}</span><span className={styles.total}>{format(scores[i])}</span></button>)}</div>
			<div className={styles.logGrid}>
				{finished ? <section className={styles.panel} aria-labelledby="winner-title">
					<Trophy size={40} aria-hidden="true" className={styles.trophy} />
					<h2 id="winner-title" className={styles.winnerTitle}>{winnerText(game)}</h2>
					<button type="button" className={styles.primary} onClick={() => start(game.names)}>Play again<ArrowRight size={20} /></button>
				</section> : <form className={styles.panel} onSubmit={recordTurn}>
					<h2>{state?.phase === "final" ? "Final round" : "Record points"}</h2>
					<label className={styles.field}>Player<select value={player} onChange={event => { setPlayer(Number(event.target.value)); setPoints(100); setSkull(false); setError(""); }}>{game.names.map((name, i) => <option key={i} value={i} disabled={!state?.pending.includes(i)}>{game.names.indexOf(name) !== game.names.lastIndexOf(name) ? `${name} (${i + 1})` : name}</option>)}</select></label>
					<button type="button" className={cn(styles.islandButton, skull && styles.islandActive)} aria-pressed={skull} onClick={() => { setSkull(!skull); setPoints(skull ? 100 : 400); setError(""); }}><Skull size={19} /> Skull Island</button>
					<PointsWheel key={`${player}-${skull}`} value={points} skull={skull} onChange={value => { setPoints(value); setError(""); }} />
					{error && <p id="score-error" role="alert" className={styles.error}>{error}</p>}
					<button type="submit" className={styles.primary}>{skull ? "Apply Skull Island" : "Add points"}{skull ? <Skull size={20} /> : <Plus size={20} />}</button>
				</form>}
				<section className={styles.history} aria-labelledby="history-title"><div className={styles.historyHeading}><h2 id="history-title">Turn history</h2><button disabled={!game.turns.length} onClick={() => {
					const last = game.turns.at(-1)!;
					save({ ...game, turns: game.turns.slice(0, -1) }); setPlayer(last.player); setPoints(100); setSkull(false); setError(""); setAnnouncement(last.kind === "skull-island" ? `Undid Skull Island for ${game.names[last.player]}, restoring all other scores.` : `Undid ${signed(last.points)} for ${game.names[last.player]}.`);
				}}><Undo2 size={16} /> Undo last</button></div>
				{game.turns.length ? <ol className={styles.entries}>{game.turns.map((turn, i) => <li key={i}><span className={styles.turnNumber}>{String(i + 1).padStart(2, "0")}</span><span>{game.names[turn.player]}{turn.kind === "skull-island" && <small>Skull Island</small>}</span><strong>{turn.kind === "skull-island" ? `−${format(turn.points)} each` : signed(turn.points)}</strong></li>).reverse()}</ol> : null}</section>
			</div>
		</>}
		<p className={styles.srOnly} role="status">{announcement}</p>
		{notice && <p className={styles.notice} role="alert">{notice}</p>}
	</div></div>;
}
