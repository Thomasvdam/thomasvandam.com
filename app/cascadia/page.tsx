import type { Metadata } from "next";
import { Josefin_Sans, Patrick_Hand } from "next/font/google";
import { Scorepad } from "./scorepad";
import styles from "./scorepad.module.css";

const title = Josefin_Sans({ subsets: ["latin"], variable: "--title" });
const hand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--hand",
});
export const metadata: Metadata = {
  title: "Cascadia scorepad — Thomas van Dam",
  description:
    "Score wildlife, habitat corridors and nature tokens for one to four players.",
};

export default function Page() {
  return (
    <main className={`${styles.page} ${title.variable} ${hand.variable}`}>
      <h1>Cascadia</h1>
      <Scorepad />
    </main>
  );
}
