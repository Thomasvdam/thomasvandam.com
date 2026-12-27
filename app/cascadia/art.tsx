import type { ReactNode } from "react";
import type { Habitat, Wildlife } from "./model";

const HEX = "M32 3 57 17.5v29L32 61 7 46.5v-29Z";

/** Original silhouettes, drawn to read as cut-outs on the game's round tokens. */
const animals: Record<
  Wildlife,
  { token: string; fur: string; body: string; detail: ReactNode }
> = {
  Bear: {
    token: "#4a2c1d",
    fur: "#25160f",
    body: "M10 33c0-8 6-13 14-13 5 0 8 1 12 1 2 0 4-1 5-3 0-2 3-3 4-1 2-1 5-1 6 1 2 1 3 3 4 5l4 3c0 3-2 4-5 4-3 1-5 2-6 5l1 10 3 2v2h-8l-3-11-8 1 1 7 3 1v2h-8l-3-10-4 3 1 5 2 0v2h-8l-1-9c-3-2-4-4-6-7Z",
    detail: <path d="M14 27c5-5 15-5 23-2-8 0-15 0-23 2Z" fill="#6a4630" />,
  },
  Elk: {
    token: "#b9a058",
    fur: "#5b3a22",
    body: "M12 34c1-5 7-6 13-6 6 0 9 0 12-3l3-7c1-2 2-3 4-3l4 1 5 4c0 2-2 3-4 2l-3 0c0 6-2 11-5 14l0 6 1 11h-4l-2-14-10-1-3 5 1 10h-4l-1-11-2 11h-4l1-15c-1-1-2-2-2-4Z",
    detail: (
      <>
        {[
          { stroke: "#fff6e2", width: 4.5 },
          { stroke: "#5b3a22", width: 2 },
        ].map(({ stroke, width }) => (
          <path
            key={stroke}
            d="M42 19c-5-2-11-3-12-11M35 16l-7-1M31 12l4-5M44 18c1-4 8-5 8-12M49 14l6-1M51 10l-4-4"
            fill="none"
            stroke={stroke}
            strokeWidth={width}
            strokeLinecap="round"
          />
        ))}
      </>
    ),
  },
  Salmon: {
    token: "#d93a66",
    fur: "#6f8d8b",
    body: "M6 41l3-1 1-4 1 0c3 1 5 2 8 1 5-5 12-9 20-11 2-2 4-3 6-2l-1 2c5-1 10-1 14 0-1 5-6 9-13 12l-1 4-4-2c-6 2-12 3-19 2l-3 3-1-3c-3 0-5 2-7 4-1-2-2-3-4-5Z",
    detail: (
      <>
        <path d="M20 40c12 1 24-2 36-11-6 9-22 14-36 11Z" fill="#dfe8df" />
        <circle cx="52" cy="28.5" r="1.2" fill="#14282a" />
      </>
    ),
  },
  Hawk: {
    token: "#5db4e0",
    fur: "#4b3423",
    body: "M8 47c3-6 8-10 15-12l5-3c1-9 6-18 18-24l-1 4 3-2-1 4 3-1-2 4 2 0c-4 7-7 12-11 16l-1 4c3 2 5 5 6 9l-3 0-1 2-3 0-5-8c-7 3-13 5-24 7Z",
    detail: (
      <path
        d="M31 31c2-7 6-13 12-18-2 7-5 13-9 19ZM13 45c5-4 10-6 15-7l3 1c-5 2-11 4-18 6Z"
        fill="#d9b68a"
      />
    ),
  },
  Fox: {
    token: "#e8832a",
    fur: "#a63f12",
    body: "M4 43c4-2 6-6 10-9 3-3 7-4 11-4 6 1 11 0 15-3l2-3 0-6 4 4 3-3 2 6 6 4c0 2-2 2-5 2-2 1-4 2-5 5-1 3-2 5-3 6l3 10h-4l-4-9-9-2-4 4 1 7h-4l-2-8-3 8h-4l3-11c-4 3-8 5-13 2Z",
    detail: (
      <path
        d="M4 43c2-1 4-3 5-5 1 2 3 3 4 2-3 3-6 4-9 3ZM45 28c3 0 6 0 11 1-2 2-6 2-8 4-2-1-3-3-3-5Z"
        fill="#fbeeda"
      />
    ),
  },
};

const lands: Record<Habitat, { base: string; detail: ReactNode }> = {
  Mountains: {
    base: "#7088a5",
    detail: (
      <>
        <path
          d="M9 13 25 5l4 8 9-6 5 10 11-1-3 9 6 6-9 4 5 9-10 0-2 10-8-5-7 10-4-11-10 4 2-11-9-3 7-6-5-8 8-1Z"
          fill="#f7fafc"
        />
        <path
          d="m33 29-8-15-2 11ZM33 29l-15 6 9 4ZM33 29l-1 20 7-9ZM33 29l14 11-1-9ZM33 29l11-11-8 1Z"
          fill="#9db9d6"
        />
        <path d="m33 29 2-12-5 5ZM33 29l-7 13 6-3Z" fill="#5b7291" />
      </>
    ),
  },
  Forests: {
    base: "#164726",
    detail: Array.from({ length: 45 }, (_, i) => {
      const row = Math.floor(i / 6);
      const x = 6 + (i % 6) * 10 + (row % 2) * 5;
      const y = 7 + row * 7;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r="4.2" fill="#2c7a3b" />
          <circle cx={x - 1} cy={y - 1} r="1.8" fill="#62a84c" />
        </g>
      );
    }),
  },
  Prairies: {
    base: "#f6c916",
    detail: (
      <path
        d="M12 21l9-2M28 14l11-2M42 23l10-2M17 32l12-2M36 34l13-3M11 42l10-2M27 45l12-3M43 45l9-2M27 55l9-2M27 24l7-1"
        stroke="#dc9b0c"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ),
  },
  Wetlands: {
    base: "#a4d445",
    detail: (
      <>
        <path
          d="M12 18c5-5 10 0 14-3 5-3 9 1 6 5-4 4-9 1-11 6-3 4-10-3-9-8ZM36 29c5-4 9-1 15-3 5 0 5 6 0 7-6 0-5 5-10 5-6 0-9-5-5-9ZM14 38c5-3 9 2 14 3 6 2 5 9-1 9-6-1-15-6-13-12Z"
          fill="#3ca9ae"
        />
        <path
          d="M39 12l4 3M47 20l3 1M10 31l5 1M30 34l2 2M38 47l6 1M31 56l3-1M48 41l3-1"
          stroke="#e4f38c"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </>
    ),
  },
  Rivers: {
    base: "#1487c4",
    detail: (
      <>
        <path
          d="M7 27c10-6 14 4 25-1 8-4 16 3 25-3M7 37c11 5 17-4 27 1 9 4 14-2 23 0"
          fill="none"
          stroke="#7fd4ec"
          strokeWidth="2"
        />
        <path
          d="M5 24V10L36 0c0 9-7 8-10 13-4 2-4 8-10 8-4 0-5 3-11 3ZM59 38v16L30 64c0-9 6-8 10-13 4-1 4-8 10-7 4 0 4-4 9-6Z"
          fill="#d9cda4"
        />
        <path
          d="M5 20V8L32 0c-1 7-6 6-9 11-4 1-4 7-9 7-4 0-5 2-9 2ZM59 43v13L34 64c1-6 5-6 8-10 4-1 4-7 9-6 4 0 4-3 8-5Z"
          fill="#5b7348"
        />
      </>
    ),
  },
};

function Icon({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      {children}
    </svg>
  );
}

export function Animal({
  kind,
  className,
}: {
  kind: Wildlife;
  className?: string;
}) {
  const { token, fur, body, detail } = animals[kind];
  return (
    <Icon className={className}>
      <circle cx="32" cy="32" r="31" fill={token} />
      <circle
        cx="32"
        cy="32"
        r="30"
        fill="none"
        stroke="#fff"
        strokeOpacity=".28"
        strokeWidth="1.5"
      />
      <g transform="translate(32 32) scale(1.14) translate(-32 -32)">
        <path
          d={body}
          fill={fur}
          stroke="#fff6e2"
          strokeWidth="3"
          strokeLinejoin="round"
          paintOrder="stroke"
        />
        {detail}
      </g>
    </Icon>
  );
}

/** `id` names the clip path, so it must be unique on the page. */
export function Land({
  kind,
  id,
  className,
}: {
  kind: Habitat;
  id: string;
  className?: string;
}) {
  const { base, detail } = lands[kind];
  return (
    <Icon className={className}>
      <clipPath id={id}>
        <path d={HEX} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={HEX} fill={base} />
        {detail}
      </g>
      <path d={HEX} fill="none" stroke="#24331f" strokeOpacity=".45" />
    </Icon>
  );
}

export function Pinecone({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle cx="32" cy="32" r="31" fill="#1d5a30" />
      <path
        d="M32 9c8 4 13 14 12 25-1 10-6 17-12 21-6-4-11-11-12-21-1-11 4-21 12-25Z"
        fill="#7a4d2b"
        stroke="#fff6e2"
        strokeWidth="3"
        paintOrder="stroke"
      />
      <path
        d="M25 18l7 5 7-5M22 26l10 7 10-7M21 34l11 8 11-8M23 42l9 7 9-7"
        fill="none"
        stroke="#d5a068"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function Meeple({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path
        d="M32 6a12 12 0 0 1 7 21c8 4 12 13 13 29H12c1-16 5-25 13-29A12 12 0 0 1 32 6Z"
        fill="#5f3714"
      />
    </Icon>
  );
}

export function Subtotal({
  letter,
  className,
}: {
  letter: "W" | "H";
  className?: string;
}) {
  return (
    <Icon className={className}>
      {letter === "W" ? (
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="#75685a"
          strokeWidth="3"
        />
      ) : (
        <path
          d="M18 7h28l15 25-15 25H18L3 32Z"
          fill="none"
          stroke="#75685a"
          strokeWidth="3"
        />
      )}
      <path
        d={
          letter === "W"
            ? "M18 19l6 26 8-19 8 19 6-26"
            : "M23 18v28M41 18v28M23 32h18"
        }
        fill="none"
        stroke="#75685a"
        strokeWidth="6.5"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

export function Seal({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <circle
        cx="32"
        cy="32"
        r="28"
        fill="#1d7f69"
        stroke="#1d7f69"
        strokeWidth="5"
        strokeDasharray="4.4 2.93"
      />
      <circle
        cx="32"
        cy="32"
        r="23"
        fill="none"
        stroke="#d7ece0"
        strokeWidth="1.5"
      />
    </Icon>
  );
}
