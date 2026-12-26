import type { Metadata } from "next";
import { quickstopBody, quickstopDisplay } from "./fonts";
import { Scorekeeper } from "./scorekeeper";

export const metadata: Metadata = {
  title: "Quickstop scorekeeper — Thomas van Dam",
  description: "Scorekeeper for the card game Quickstop.",
};

export default function QuickstopPage() {
  return (
    <main className={`${quickstopBody.variable} ${quickstopDisplay.variable}`}>
      <Scorekeeper />
    </main>
  );
}
