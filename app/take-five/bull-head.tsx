export function BullHead({
  className,
  size,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 32 28"
      width={size}
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 1C0 7 2 12 9 12l-5 1c0 4 3 5 6 4l2 8c1 3 7 3 8 0l2-8c3 1 6 0 6-4l-5-1c7 0 9-5 6-11 0 5-3 7-8 7H11C6 8 3 6 3 1Z" />
    </svg>
  );
}
