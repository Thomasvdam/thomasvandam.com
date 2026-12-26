import type { Metadata } from "next";
import { farawayBody, farawayDisplay } from "./fonts";
import { Scorekeeper } from "./scorekeeper";

export const metadata: Metadata = {
  title: "Faraway scorekeeper — Thomas van Dam",
  description: "Scorekeeper for the card game Faraway.",
};

export default function FarawayPage() {
  return (
    <main className={`${farawayBody.variable} ${farawayDisplay.variable}`}>
      <Scorekeeper />
    </main>
  );
}
