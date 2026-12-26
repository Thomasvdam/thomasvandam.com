const LETTERS = [
  {
    x: 0,
    d: "M0 8 62 0 64 30 50 31 49 22 40 23 43 78 54 77 55 94 14 98 13 82 23 81 19 25 12 26 14 38 2 39Z",
  },
  {
    x: 58,
    d: "M22 4 52 0 72 72 82 71 84 90 50 94 49 77 55 76 53 66 33 68 32 78 39 78 40 95 2 98 0 81 9 80 27 22 19 23ZM40 28 36 52 49 51Z",
  },
  {
    x: 144,
    d: "M0 6 36 2 37 20 30 21 31 38 48 20 42 19 41 3 78 0 79 17 70 18 52 40 72 74 82 73 84 91 52 95 35 60 32 63 33 78 40 77 41 95 3 99 1 82 10 81 7 24 2 25Z",
  },
  {
    x: 230,
    d: "M0 8 60 0 63 32 48 34 46 22 28 24 29 38 42 37 43 54 30 55 31 74 50 72 49 58 64 57 66 90 5 97 4 79 12 78 9 26 1 27Z",
  },
  {
    x: 308,
    y: 4,
    fill: "#d8232f",
    d: "M8-4 64-8 62 20 33 22 32 35 52 33 70 50 68 86 48 108 14 110-3 93-1 70 24 68 26 81 40 80 44 73 44 61 38 55 3 59Z",
  },
  { x: 388, y: -2, d: "M4-4 36-8 28 64 11 66ZM9 77 28 75 30 98 11 100Z" },
];

const LAYERS = [
  { stroke: "#fff8d6", width: 24 },
  { stroke: "#55256f", width: 13 },
  { stroke: "none", width: 0 },
];

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-16 -22 462 196"
      className={className}
      role="img"
      aria-label="Take Five"
    >
      {LAYERS.map(({ stroke, width }) => (
        <g
          key={stroke}
          stroke={stroke}
          strokeWidth={width}
          strokeLinejoin="miter"
          strokeMiterlimit={3}
          fill={stroke === "none" ? "#fff" : stroke}
          fillRule="evenodd"
        >
          <path
            d="M38 124 84 112 80 122 146 110 142 121 212 112 208 122 290 120 286 134 206 137 210 128 140 138 144 128 78 142 82 133 40 150Z"
            fill={stroke === "none" ? "#86c440" : stroke}
          />
          {LETTERS.map(({ x, y = 0, d, fill = "#fff" }) => (
            <path
              key={x}
              d={d}
              transform={`translate(${x} ${y})`}
              fill={stroke === "none" ? fill : stroke}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
