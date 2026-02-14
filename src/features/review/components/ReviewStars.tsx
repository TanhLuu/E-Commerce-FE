import { useMemo } from "react";

type Size = "sm" | "md" | "lg";

const sizeClass: Record<Size, string> = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

function clampRating(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(5, value));
}

function StarIcon({ filled, size }: { filled: boolean; size: Size }) {
  return (
    <svg
      className={`${sizeClass[size]} ${filled ? "text-yellow-500" : "text-gray-300"}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.174c.969 0 1.371 1.24.588 1.81l-3.377 2.454a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.377-2.454a1 1 0 00-1.176 0l-3.377 2.454c-.784.57-1.838-.196-1.539-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.06 9.394c-.783-.57-.38-1.81.588-1.81h4.174a1 1 0 00.95-.69l1.277-3.967z" />
    </svg>
  );
}

export function ReviewStarsDisplay({
  rating,
  size = "sm",
  className = "",
}: {
  rating: number;
  size?: Size;
  className?: string;
}) {
  const safe = useMemo(() => clampRating(rating), [rating]);
  const full = Math.floor(safe);

  return (
    <div className={`flex items-center gap-0.5 ${className}`} aria-label={`${full}/5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon key={i} filled={i < full} size={size} />
      ))}
    </div>
  );
}

export function ReviewStarsInput({
  value,
  onChange,
  size = "lg",
  disabled = false,
}: {
  value: number;
  onChange: (v: number) => void;
  size?: Size;
  disabled?: boolean;
}) {
  const safe = clampRating(value);

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => {
        const v = i + 1;
        const active = v <= safe;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            disabled={disabled}
            className="p-1 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={`Chọn ${v} sao`}
            title={`${v} sao`}
          >
            <StarIcon filled={active} size={size} />
          </button>
        );
      })}
    </div>
  );
}

