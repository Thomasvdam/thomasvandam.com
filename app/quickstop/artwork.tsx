import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./scorekeeper.module.css";

const HAT =
  "M0 34 74 20 78 3Q88 0 95 4 103 0 113 3L117 20 190 34Q190 37 186 37H4Q0 37 0 34Z";

export function Hat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 38" className={className} aria-hidden="true">
      <path d={HAT} fill="currentColor" />
    </svg>
  );
}

/** Flat gunslinger, cropped at the chest by the page's navy half. */
export function Gunslinger({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 190" className={className} aria-hidden="true">
      <path d="M97 34H143V190H97Z" fill="#ff756b" />
      <path
        d="M99 78 60 86Q34 92 22 122L0 190H102ZM141 78 180 86Q206 92 218 122L240 190H138Z"
        fill="#fff"
      />
      <path
        d="M120 50Q110 43 100 47 92 50 88 44 80 46 83 55 89 66 103 63 113 61 120 58 127 61 137 63 151 66 157 55 160 46 152 44 148 50 140 47 130 43 120 50Z"
        fill="#111"
      />
      <path d={HAT} transform="translate(25)" fill="#04204a" />
    </svg>
  );
}

/** A player's initial on one of the game's letter cards. */
export function LetterCard({
  name,
  out,
  winner,
}: {
  name: string;
  out?: boolean;
  winner?: boolean;
}) {
  const initial = /^Player (\d+)$/.exec(name)?.[1] ?? Array.from(name)[0];
  return (
    <span
      className={cn(styles.letterCard, out && styles.letterCardOut)}
      aria-hidden="true"
    >
      {winner && <Hat className={styles.winnerHat} />}
      <b>{initial}</b>
      <i>
        <Zap size={9} fill="currentColor" />
      </i>
    </span>
  );
}
