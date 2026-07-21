export function SectionHeading({
  eyebrow,
  title,
  note,
  badge,
  id,
}: {
  eyebrow?: string;
  title: string;
  note?: string | null;
  badge?: string | null;
  id?: string;
}) {
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      {eyebrow && (
        <p className="mb-2 text-sm font-bold tracking-[0.2em] text-bazylia uppercase">
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className="font-display flex flex-wrap items-center justify-center gap-3 text-4xl font-bold tracking-tight sm:text-5xl"
      >
        {title}
        {badge && (
          <span className="rounded-full bg-ser px-3 py-1 align-middle text-xs font-extrabold tracking-wider text-tekst">
            {badge}
          </span>
        )}
      </h2>
      {note && <p className="mt-4 text-tekst-slaby">{note}</p>}
    </header>
  );
}
