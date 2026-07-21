"use client";

type Anchor = { href: string; label: string };

const SCROLL_DURATION_MS = 1100;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Płynne przewijanie do pozycji `destination` w czasie `duration`.
 * Timer zamiast requestAnimationFrame — działa też, gdy rAF jest
 * throttlowany (np. karta w tle). Zdefiniowane poza komponentem,
 * aby nie łamać reguł czystości renderu.
 */
function smoothScrollTo(destination: number, duration: number): void {
  const start = window.scrollY;
  const distance = destination - start;
  const startTime = Date.now();
  const timer = setInterval(() => {
    const elapsed = Math.min((Date.now() - startTime) / duration, 1);
    window.scrollTo(0, start + distance * easeInOutCubic(elapsed));
    if (elapsed >= 1) clearInterval(timer);
  }, 16);
}

/**
 * Pasek kotwic z wolniejszym, kontrolowanym przewijaniem. Wolniejszy scroll
 * daje zdjęciom czas na doczytanie, a animacjom sekcji czas na wyzwolenie —
 * eliminuje „pustkę” przy skoku do odległej sekcji. Respektuje
 * prefers-reduced-motion (skacze natychmiast).
 */
export function MenuAnchorNav({ anchors }: { anchors: Anchor[] }) {
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.querySelector(href);
    if (!(target instanceof HTMLElement)) return;

    event.preventDefault();
    history.replaceState(null, "", href);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 96 px marginesu na navbar + pasek kotwic
    const destination = target.getBoundingClientRect().top + window.scrollY - 112;

    if (reduce) {
      window.scrollTo(0, destination);
      return;
    }
    smoothScrollTo(destination, SCROLL_DURATION_MS);
  };

  return (
    <nav
      aria-label="Szybka nawigacja po menu pizz"
      className="sticky top-16 z-30 -mx-4 mb-10 border-y border-linia/60 bg-tlo/90 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6"
    >
      <ul className="flex flex-wrap justify-center gap-2">
        {anchors.map((anchor) => (
          <li key={anchor.href}>
            <a
              href={anchor.href}
              onClick={(event) => handleClick(event, anchor.href)}
              className="inline-block rounded-full border border-linia bg-karta px-4 py-1.5 text-sm font-bold text-tekst-slaby transition-colors hover:border-brzeg hover:text-tekst"
            >
              {anchor.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
