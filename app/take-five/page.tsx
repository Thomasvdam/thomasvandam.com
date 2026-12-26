import type { Metadata } from "next";
import { experimentBody } from "@/app/experiment-fonts";
import { takeFiveDisplay } from "./fonts";
import { Scorekeeper } from "./scorekeeper";

export const metadata: Metadata = {
  title: "Take Five scorekeeper — Thomas van Dam",
  description: "Scorekeeper for the card game Take Five (6 nimmt!).",
};

export default function TakeFivePage() {
  return (
    <main className={`${experimentBody.variable} ${takeFiveDisplay.variable}`}>
      <Scorekeeper />
    </main>
  );
}
