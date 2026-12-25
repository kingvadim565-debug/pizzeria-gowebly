const DIR = "/images/pizze/";

/** Nazwa pliku zdjęcia bez rozszerzenia, np. „margherita”. */
export function photoSlug(imagePath: string | null): string | null {
  return imagePath?.split("/").pop()?.replace(/\.\w+$/, "") ?? null;
}

/**
 * Okrągły kadr pizzy. Zdjęcia z menu są robione z różnych stron, więc obok
 * leżą ich wersje sprowadzone do równego koła (public/images/krag).
 * Zdjęcie dodane później w panelu pokazujemy bez zmian, przycięte do koła.
 */
export function roundPhoto(imagePath: string | null): string | null {
  return imagePath?.startsWith(DIR)
    ? imagePath.replace(DIR, "/images/krag/")
    : imagePath;
}

/** W zakładce „Sezonowe” i na pizzy z kawałków przedrostek tylko przeszkadza. */
export function shortName(name: string): string {
  return name.replace(/^Sezonowa: /, "");
}
