import type { Metadata } from "next";
import { experimentBody, experimentDisplay } from "@/app/experiment-fonts";
import { Scorekeeper } from "./scorekeeper";

export const metadata: Metadata = {
  title: "Quickstop scorekeeper — Thomas van Dam",
  description: "Scorekeeper for the card game Quickstop.",
};

export default function QuickstopPage() {
  return (
    <main
      className={`${experimentBody.variable} ${experimentDisplay.variable}`}
    >
      <Scorekeeper />
    </main>
  );
}
