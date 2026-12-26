export function BullHead({
  className,
  size,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 32 34"
      width={size}
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 0 0 9l1.5 5h7v3l3.5 4v3l-3 3 2 4h2.500l.5 3h4l.5-3H21l2-4-3-3v-3l3.500-4v-3h7L32 9 29 0l-1 8-4.500 1.500 1-6L20 6.500 19 10l-3-1-3 1-1-3.500-4.500-3 1 6L4 8Z" />
    </svg>
  );
}
