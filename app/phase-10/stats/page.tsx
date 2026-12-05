import type { Metadata } from "next";
import Link from "next/link";
import { experimentBody, experimentDisplay } from "@/app/experiment-fonts";
import styles from "../tracker.module.css";
import { Stats } from "./stats";

export const metadata: Metadata = {
	title: "Phase 10 stats — Thomas van Dam",
	description: "Two-player Phase 10 results saved in this browser.",
};

export default function Phase10StatsPage() {
	return (
		<main className={`${experimentBody.variable} ${experimentDisplay.variable} ${styles.shell}`}>
			<div className={styles.container}>
				<header className={styles.statsHeader}>
					<Link className={styles.statsLink} href="/phase-10">← Phase 10 scorekeeper</Link>
					<div className={styles.roundHeader}><h1>Two-player stats</h1></div>
				</header>
				<Stats />
			</div>
		</main>
	);
}
