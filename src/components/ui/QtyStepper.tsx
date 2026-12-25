"use client";

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-linia bg-karta"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label={`Zmniejsz: ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid size-11 place-items-center rounded-full text-lg font-bold text-tekst transition-colors duration-200 hover:bg-linia/60 disabled:opacity-30"
      >
        −
      </button>
      <span aria-live="polite" className="min-w-7 text-center font-bold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Zwiększ: ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid size-11 place-items-center rounded-full text-lg font-bold text-tekst transition-colors duration-200 hover:bg-linia/60 disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}
