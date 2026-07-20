import { Hero } from "@/components/home/Hero";

export default function HomePage() {
  return (
    <>
      <Hero />
      {/* Sekcje oferty — wypełniane w kolejnych etapach */}
      <section id="menu" aria-label="Menu pizz" />
      <section id="dodatki" aria-label="Dodatki i sosy" />
      <section id="pierogi" aria-label="Pierogi z pieca" />
      <section id="przystawki" aria-label="Przystawki" />
      <section id="napoje" aria-label="Napoje" />
      <section id="zamow-online" aria-label="Zamów online" />
      <section id="kontakt" aria-label="Kontakt" />
    </>
  );
}
