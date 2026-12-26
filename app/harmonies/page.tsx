import type { Metadata } from "next";
import { Alegreya, Kalam, Nunito } from "next/font/google";
import { Sheet } from "./sheet";
import styles from "./sheet.module.css";

const title = Alegreya({ subsets: ["latin"], variable: "--title" });
const body = Nunito({ subsets: ["latin"], variable: "--body" });
const hand = Kalam({
  subsets: ["latin"],
  weight: "700",
  variable: "--hand",
});
export const metadata: Metadata = {
  title: "Harmonies scorekeeper — Thomas van Dam",
  description:
    "Tally landscapes, animals and Nature’s Spirits for one to four players.",
};

export default function Page() {
  return (
    <main
      className={`${styles.page} ${title.variable} ${body.variable} ${hand.variable}`}
    >
      <header>
        <h1>Harmonies</h1>
        <p>Score tracker</p>
      </header>
      <Sheet />
    </main>
  );
}
