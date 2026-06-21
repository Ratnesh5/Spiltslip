"use client";

type PersonPillProps = {
  label: string;
  active: boolean;
  onToggle: () => void;
  tone?: "default" | "owed" | "owes";
};

export default function PersonPill({ label, active, onToggle, tone = "default" }: PersonPillProps) {
  const toneClasses =
    tone === "owed"
      ? active
        ? "bg-owed text-paper border-owed"
        : "bg-transparent text-ink-soft border-rule"
      : tone === "owes"
      ? active
        ? "bg-owes text-paper border-owes"
        : "bg-transparent text-ink-soft border-rule"
      : active
      ? "bg-ink text-paper border-ink"
      : "bg-transparent text-ink-soft border-rule";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors duration-150 ${toneClasses} hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {label}
    </button>
  );
}